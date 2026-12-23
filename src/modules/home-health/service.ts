import { prisma } from "@/lib/prisma";

export type HealthStatus = "OVERDUE" | "DUE_SOON" | "HEALTHY";

export interface EnrichedHomeAsset {
  id: string;
  name: string;
  dioramaZoneId: string;
  categorySlug: string;
  categoryName: string;
  addressLabel: string;
  lastServicedAt: string;
  intervalDays: number;
  nextDueAt: string;
  daysSinceLast: number;
  daysRemaining: number;
  progressPercent: number;
  status: HealthStatus;
  notes: string | null;
}

export function computeAssetHealth(
  lastServicedAt: Date,
  intervalDays: number,
  now = new Date()
): {
  daysSinceLast: number;
  daysRemaining: number;
  progressPercent: number;
  status: HealthStatus;
} {
  const daysSinceLast = Math.max(
    0,
    Math.floor((now.getTime() - lastServicedAt.getTime()) / 86400_000)
  );
  const daysRemaining = intervalDays - daysSinceLast;
  const progressPercent = Math.min(
    100,
    Math.max(5, Math.round((daysSinceLast / Math.max(1, intervalDays)) * 100))
  );

  let status: HealthStatus = "HEALTHY";
  if (daysRemaining <= 0) status = "OVERDUE";
  else if (daysRemaining <= 14 || progressPercent >= 85) status = "DUE_SOON";

  return { daysSinceLast, daysRemaining, progressPercent, status };
}

export async function syncHomeAssetAfterBookingCompleted(params: {
  userId: string;
  addressId: string;
  categoryId: string;
  serviceName: string;
}) {
  const existing = await prisma.homeAsset.findFirst({
    where: {
      userId: params.userId,
      addressId: params.addressId,
      categoryId: params.categoryId,
    },
    orderBy: { nextDueAt: "asc" },
  });

  const now = new Date();

  if (existing) {
    const nextDueAt = new Date(
      now.getTime() + existing.intervalDays * 86400_000
    );
    await prisma.homeAsset.update({
      where: { id: existing.id },
      data: {
        lastServicedAt: now,
        nextDueAt,
        notes: `Terakhir dirawat lewat RawatRumah (${params.serviceName}).`,
      },
    });
  }
}
