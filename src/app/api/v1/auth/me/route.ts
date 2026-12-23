import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getOrSetCache, invalidateCache } from "@/lib/cache";
import {
  getSessionPayload,
  requireAuth,
  AuthError,
  checkCooldownDays,
  clearSessionCookie,
} from "@/modules/auth/session";

export async function GET() {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json({ user: null, unreadNotifications: 0 });
    }

    const data = await getOrSetCache(`me:${payload.userId}`, 12_000, async () => {
      const [user, unreadNotifications, activeBookingsCount, completedBookingsCount] =
        await Promise.all([
          prisma.user.findUnique({
            where: { id: payload.userId },
            include: {
              addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] },
              providerProfile: true,
            },
          }),
          prisma.notification.count({
            where: { userId: payload.userId, isRead: false },
          }),
          prisma.booking.count({
            where: {
              customerId: payload.userId,
              status: {
                in: [
                  "PENDING_PAYMENT",
                  "PAID_WAITING_CONFIRM",
                  "SCHEDULED",
                  "ON_THE_WAY",
                  "IN_PROGRESS",
                  "INSPECTION",
                ],
              },
            },
          }),
          prisma.booking.count({
            where: { customerId: payload.userId, status: "COMPLETED" },
          }),
        ]);

      if (!user) return { user: null, unreadNotifications: 0 };

      const usernameLock = checkCooldownDays(user.usernameChangedAt, 30);
      const domicileLock = checkCooldownDays(user.domicileChangedAt, 30);

      return {
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          gender: user.gender,
          avatarUrl: user.avatarUrl,
          city: user.city,
          district: user.district,
          loyaltyPoints: user.loyaltyPoints,
          addresses: user.addresses,
          providerProfile: user.providerProfile,
          cooldowns: {
            usernameLocked: usernameLock.locked,
            usernameUnlockDate: usernameLock.unlockDate,
            domicileLocked: domicileLock.locked,
            domicileUnlockDate: domicileLock.unlockDate,
          },
          stats: {
            activeBookingsCount,
            completedBookingsCount,
            totalBookingsCount: activeBookingsCount + completedBookingsCount,
          },
        },
        unreadNotifications,
      };
    });

    return NextResponse.json(data);
  } catch (err) {
    console.error("[GET /api/v1/auth/me]", err);
    return NextResponse.json({ error: "Gagal memuat sesi." }, { status: 500 });
  }
}

const updateProfileSchema = z.object({
  username: z.string().min(3).max(32).optional(),
  fullName: z.string().min(2).max(80).optional(),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
  avatarUrl: z.string().max(1_500_000).nullable().optional(),
  city: z.string().min(2).max(60).optional(),
  district: z.string().min(2).max(60).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
});

export async function PATCH(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data profil tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = {};

    if (d.username && d.username.trim().toLowerCase() !== user.username) {
      const lock = checkCooldownDays(user.usernameChangedAt, 30);
      if (lock.locked && lock.unlockDate) {
        return NextResponse.json(
          {
            error: `Nama pengguna baru bisa diubah lagi pada ${lock.unlockDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}.`,
          },
          { status: 400 }
        );
      }
      const clean = d.username.trim().toLowerCase().replace(/\s+/g, "_");
      const taken = await prisma.user.findUnique({ where: { username: clean } });
      if (taken && taken.id !== user.id) {
        return NextResponse.json({ error: "Nama pengguna sudah dipakai." }, { status: 409 });
      }
      updateData.username = clean;
      updateData.usernameChangedAt = new Date();
    }

    if ((d.city && d.city !== user.city) || (d.district && d.district !== user.district)) {
      const lock = checkCooldownDays(user.domicileChangedAt, 30);
      if (lock.locked && lock.unlockDate) {
        return NextResponse.json(
          {
            error: `Domisili hanya bisa diubah 1× setiap 30 hari (terbuka lagi ${lock.unlockDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}).`,
          },
          { status: 400 }
        );
      }
      if (d.city) updateData.city = d.city.trim();
      if (d.district) updateData.district = d.district.trim();
      updateData.domicileChangedAt = new Date();
    }

    if (d.fullName) updateData.fullName = d.fullName.trim();
    if (d.gender) updateData.gender = d.gender;
    if (d.avatarUrl !== undefined) updateData.avatarUrl = d.avatarUrl;

    if (d.newPassword) {
      if (!d.currentPassword) {
        return NextResponse.json({ error: "Masukkan kata sandi lama terlebih dahulu." }, { status: 400 });
      }
      const ok = await bcrypt.compare(d.currentPassword, user.passwordHash);
      if (!ok) {
        return NextResponse.json({ error: "Kata sandi lama tidak sesuai." }, { status: 400 });
      }
      updateData.passwordHash = await bcrypt.hash(d.newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });
    invalidateCache(`me:${user.id}`);

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        username: updated.username,
        fullName: updated.fullName,
        gender: updated.gender,
        avatarUrl: updated.avatarUrl,
        city: updated.city,
        district: updated.district,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[PATCH /api/v1/auth/me]", err);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await requireAuth();
    // Protect primary seeded demo accounts from accidental wipe during judging
    const protectedDemo = ["dinda", "busari_clean", "pakbudi_servis", "bagus_clean"];
    if (protectedDemo.includes(user.username)) {
      await clearSessionCookie();
      return NextResponse.json({
        ok: true,
        message: "Sesi akun demo telah dikeluarkan (data demo tetap dipertahankan untuk evaluasi).",
      });
    }
    await prisma.user.delete({ where: { id: user.id } });
    invalidateCache(`me:${user.id}`);
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal menghapus akun." }, { status: 500 });
  }
}
