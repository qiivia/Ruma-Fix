import { BookingStatus, EscrowStatus, PaymentMethod } from "@prisma/client";

export const PLATFORM_FEE_FLAT = 5000;
export const STANDARD_COMMISSION_RATE = 0.05; // 5% fair low UMKM commission

export interface PricingQuoteInput {
  basePrice: number;
  promoDiscount: number;
  pointsToRedeem: number;
  availableUserPoints: number;
  providerCommissionWaiverRemaining: number;
}

export interface PricingQuoteResult {
  basePrice: number;
  platformFee: number;
  discountAmount: number;
  pointsRedeemed: number;
  pointsDiscount: number;
  totalPrice: number;
  commissionRate: number;
  commissionAmount: number;
  providerNetPayout: number;
}

/**
 * Authoritative server-side price & UMKM commission calculation.
 * Never trusts totals supplied by the client.
 */
export function calculateBookingPricing(input: PricingQuoteInput): PricingQuoteResult {
  const basePrice = Math.max(0, Math.round(input.basePrice));
  const platformFee = PLATFORM_FEE_FLAT;
  const promoDiscount = Math.max(0, Math.min(basePrice, Math.round(input.promoDiscount)));

  // 1 point = Rp10, max 50% of remaining price
  const maxRedeemablePoints = Math.min(
    input.availableUserPoints,
    Math.floor((basePrice - promoDiscount) * 0.5 / 10)
  );
  const pointsRedeemed = Math.max(0, Math.min(input.pointsToRedeem, maxRedeemablePoints));
  const pointsDiscount = pointsRedeemed * 10;

  const discountAmount = promoDiscount + pointsDiscount;
  const totalPrice = Math.max(0, basePrice + platformFee - discountAmount);

  // Social Business: 0% commission for provider's first X orders (waiver), 5% thereafter
  const commissionRate =
    input.providerCommissionWaiverRemaining > 0 ? 0 : STANDARD_COMMISSION_RATE;
  const commissionAmount = Math.round(basePrice * commissionRate);
  const providerNetPayout = Math.max(0, basePrice - commissionAmount);

  return {
    basePrice,
    platformFee,
    discountAmount,
    pointsRedeemed,
    pointsDiscount,
    totalPrice,
    commissionRate,
    commissionAmount,
    providerNetPayout,
  };
}

export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING_PAYMENT: [BookingStatus.PAID_WAITING_CONFIRM, BookingStatus.CANCELLED],
  PAID_WAITING_CONFIRM: [BookingStatus.SCHEDULED, BookingStatus.CANCELLED],
  SCHEDULED: [BookingStatus.ON_THE_WAY, BookingStatus.CANCELLED],
  ON_THE_WAY: [BookingStatus.IN_PROGRESS],
  IN_PROGRESS: [BookingStatus.INSPECTION],
  INSPECTION: [BookingStatus.COMPLETED, BookingStatus.DISPUTED],
  COMPLETED: [BookingStatus.DISPUTED],
  CANCELLED: [],
  DISPUTED: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
};

export function validateStatusTransition(params: {
  from: BookingStatus;
  to: BookingStatus;
  hasBeforePhoto: boolean;
  hasAfterPhoto: boolean;
  hasPendingAddon: boolean;
}): { ok: boolean; error?: string } {
  const allowed = ALLOWED_TRANSITIONS[params.from] || [];
  if (!allowed.includes(params.to)) {
    return {
      ok: false,
      error: `Perubahan status dari ${params.from} ke ${params.to} tidak diizinkan.`,
    };
  }

  if (params.to === BookingStatus.INSPECTION) {
    if (params.hasPendingAddon) {
      return {
        ok: false,
        error:
          "Masih ada pengajuan biaya tambahan (Add-On) yang menunggu persetujuan pelanggan.",
      };
    }
    if (!params.hasBeforePhoto || !params.hasAfterPhoto) {
      return {
        ok: false,
        error:
          "Wajib mengunggah minimal 1 foto Sebelum (Before) dan 1 foto Sesudah (After) sebelum masuk tahap Cek Hasil.",
      };
    }
  }

  return { ok: true };
}

/**
 * Location privacy rule (PRD Section 10):
 * Exact street address & pin-point coordinates are masked from the provider
 * until the order is paid/confirmed (or COD booked and awaiting confirmation).
 */
export function isAddressPinUnlocked(status: BookingStatus): boolean {
  return (
    status === BookingStatus.PAID_WAITING_CONFIRM ||
    status === BookingStatus.SCHEDULED ||
    status === BookingStatus.ON_THE_WAY ||
    status === BookingStatus.IN_PROGRESS ||
    status === BookingStatus.INSPECTION
  );
}

export function maskAddressForProvider(
  address: {
    label: string;
    district: string;
    city: string;
    fullAddress: string;
    notes: string | null;
    lat: number;
    lng: number;
  },
  status: BookingStatus
) {
  const unlocked = isAddressPinUnlocked(status);
  if (unlocked) {
    return {
      ...address,
      pinUnlocked: true,
    };
  }
  return {
    label: address.label,
    district: address.district,
    city: address.city,
    fullAddress: `Area ${address.district}, ${address.city} (alamat lengkap dibuka setelah pembayaran terkonfirmasi)`,
    notes: null,
    lat: Math.round(address.lat * 100) / 100,
    lng: Math.round(address.lng * 100) / 100,
    pinUnlocked: false,
  };
}

export function mapBookingStatusToStageIndex(status: BookingStatus): number {
  switch (status) {
    case BookingStatus.PENDING_PAYMENT:
    case BookingStatus.PAID_WAITING_CONFIRM:
      return 1; // Konfirmasi
    case BookingStatus.SCHEDULED:
      return 2; // Dijadwalkan
    case BookingStatus.ON_THE_WAY:
      return 3; // Menuju
    case BookingStatus.IN_PROGRESS:
      return 4; // Dikerjakan
    case BookingStatus.INSPECTION:
      return 5; // Cek hasil
    case BookingStatus.COMPLETED:
      return 6; // Ulasan / Tuntas
    default:
      return 1;
  }
}

export function initialEscrowStatusForMethod(method: PaymentMethod): EscrowStatus {
  return method === PaymentMethod.CASH
    ? EscrowStatus.COD_PENDING
    : EscrowStatus.UNPAID;
}
