import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { generateFinanceCsv } from "@/modules/provider-workshop/service";

export async function GET(req: Request) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
      include: {
        payouts: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });

    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    const bookings = await prisma.booking.findMany({
      where: {
        providerId: provider.id,
        status: { not: "CANCELLED" },
      },
      include: {
        customer: { select: { fullName: true } },
        serviceItem: { select: { name: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const ledger = bookings.map((b) => {
      const gross = b.basePrice + b.approvedAddonsTotal;
      const netIncome = Math.max(0, gross - b.commissionAmount);
      return {
        id: b.id,
        bookingCode: b.bookingCode,
        date: b.createdAt.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        serviceName: b.serviceItem.name,
        customerName: b.customer.fullName,
        paymentMethod: b.paymentMethod,
        status: b.status,
        escrowStatus: b.payment?.escrowStatus || "UNPAID",
        basePrice: b.basePrice,
        addonsTotal: b.approvedAddonsTotal,
        commissionRate: b.commissionRate,
        commissionAmount: b.commissionAmount,
        netIncome,
      };
    });

    const { searchParams } = new URL(req.url);
    if (searchParams.get("export") === "csv") {
      const csv = generateFinanceCsv(ledger);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rekap-keuangan-${provider.workshopName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv"`,
        },
      });
    }

    const totalEarned = ledger
      .filter((r) => r.status === "COMPLETED")
      .reduce((acc, r) => acc + r.netIncome, 0);

    return NextResponse.json({
      balances: {
        escrowBalance: provider.walletEscrowBalance,
        availableBalance: provider.walletAvailableBalance,
        totalEarned,
        commissionWaiverRemaining: provider.commissionWaiverRemaining,
      },
      kycStatus: provider.kycStatus,
      ledger,
      payouts: provider.payouts,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[GET /api/v1/provider/finance]", err);
    return NextResponse.json({ error: "Gagal memuat data keuangan mitra." }, { status: 500 });
  }
}
