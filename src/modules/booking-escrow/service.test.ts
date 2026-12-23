import { describe, it, expect } from "vitest";
import { BookingStatus } from "@prisma/client";
import {
  calculateBookingPricing,
  maskAddressForProvider,
  validateStatusTransition,
} from "./service";

describe("Booking & Escrow Rules", () => {
  it("computes authoritative pricing with 0% commission waiver for new UMKM and 5% standard commission", () => {
    const newUmkm = calculateBookingPricing({
      basePrice: 120000,
      promoDiscount: 10000,
      pointsToRedeem: 200, // Rp2.000
      availableUserPoints: 1250,
      providerCommissionWaiverRemaining: 3,
    });
    expect(newUmkm.totalPrice).toBe(113000);
    expect(newUmkm.commissionRate).toBe(0);
    expect(newUmkm.commissionAmount).toBe(0);
    expect(newUmkm.providerNetPayout).toBe(120000);

    const standard = calculateBookingPricing({
      basePrice: 120000,
      promoDiscount: 10000,
      pointsToRedeem: 0,
      availableUserPoints: 0,
      providerCommissionWaiverRemaining: 0,
    });
    expect(standard.totalPrice).toBe(115000);
    expect(standard.commissionRate).toBe(0.05);
    expect(standard.commissionAmount).toBe(6000);
    expect(standard.providerNetPayout).toBe(114000);
  });

  it("masks exact address coordinates before payment confirmation and unlocks afterward", () => {
    const address = {
      label: "Rumah",
      district: "Waru",
      city: "Sidoarjo",
      fullAddress: "Jl. Tropodo Indah Blok C-12",
      notes: "Pagar krem",
      lat: -7.356812,
      lng: 112.731544,
    };

    const masked = maskAddressForProvider(address, BookingStatus.PENDING_PAYMENT);
    expect(masked.pinUnlocked).toBe(false);
    expect(masked.fullAddress).not.toContain("Tropodo Indah");

    const unlocked = maskAddressForProvider(address, BookingStatus.PAID_WAITING_CONFIRM);
    expect(unlocked.pinUnlocked).toBe(true);
    expect(unlocked.fullAddress).toBe("Jl. Tropodo Indah Blok C-12");
  });

  it("blocks transition to INSPECTION when Before/After photos are missing or an Add-On is pending", () => {
    const missingPhotos = validateStatusTransition({
      from: BookingStatus.IN_PROGRESS,
      to: BookingStatus.INSPECTION,
      hasBeforePhoto: true,
      hasAfterPhoto: false,
      hasPendingAddon: false,
    });
    expect(missingPhotos.ok).toBe(false);

    const pendingAddon = validateStatusTransition({
      from: BookingStatus.IN_PROGRESS,
      to: BookingStatus.INSPECTION,
      hasBeforePhoto: true,
      hasAfterPhoto: true,
      hasPendingAddon: true,
    });
    expect(pendingAddon.ok).toBe(false);

    const valid = validateStatusTransition({
      from: BookingStatus.IN_PROGRESS,
      to: BookingStatus.INSPECTION,
      hasBeforePhoto: true,
      hasAfterPhoto: true,
      hasPendingAddon: false,
    });
    expect(valid.ok).toBe(true);
  });
});
