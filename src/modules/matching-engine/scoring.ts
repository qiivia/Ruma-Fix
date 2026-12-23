import { haversineKm, estimateEtaMinutes } from "@/lib/geo";
import type { SkillPriceStatus } from "@prisma/client";

export interface SkillPriceRange {
  floorWarningPrice: number;
  minFairPrice: number;
  medianPrice: number;
  maxFairPrice: number;
}

export interface MatchingCandidateInput {
  providerId: string;
  workshopName: string;
  tagline: string;
  bio: string;
  district: string;
  city: string;
  baseLat: number;
  baseLng: number;
  serviceRadiusKm: number;
  isOnline: boolean;
  isSlotFull: boolean;
  kycStatus: string;
  verifiedAt: Date | null;
  certifications: string[];
  completedJobsCount: number;
  onTimeRate: number;
  complaintFreeRate: number;
  avgRating: number;
  reviewCount: number;
  responseTimeMin: number;
  warrantyDays: number;
  servicePrice: number;
  serviceItemId: string;
  serviceName: string;
  benchmark: SkillPriceRange;
  availableToday: boolean;
  matchesDesiredSlot: boolean;
}

export interface ScoreBreakdown {
  L: number; // Lokasi (30%)
  R: number; // Rating Bayesian (25%)
  K: number; // Kualitas Eksekusi (20%)
  A: number; // Ketersediaan (15%)
  H: number; // Kewajaran Harga SkillPrice (10%)
  total: number;
  bayesianRating: number;
  fairnessBoostApplied: boolean;
  skillPriceStatus: SkillPriceStatus;
}

export interface RankedProviderResult extends MatchingCandidateInput {
  rank: number;
  distanceKm: number;
  etaMinutes: number;
  breakdown: ScoreBreakdown;
  badge: string;
  reasonSummary: string;
  isNewUmkm: boolean;
}

const BAYESIAN_PRIOR_COUNT = 10;
const BAYESIAN_GLOBAL_MEAN = 4.2;

export function evaluateSkillPriceStatus(
  price: number,
  range: SkillPriceRange
): SkillPriceStatus {
  if (price < range.floorWarningPrice) return "LOW_WARNING";
  if (price > range.maxFairPrice) return "PREMIUM";
  return "FAIR";
}

export function computeBayesianRating(avgRating: number, reviewCount: number): number {
  const effectiveRating = reviewCount > 0 ? avgRating : BAYESIAN_GLOBAL_MEAN;
  const val =
    (BAYESIAN_PRIOR_COUNT * BAYESIAN_GLOBAL_MEAN + reviewCount * effectiveRating) /
    (BAYESIAN_PRIOR_COUNT + reviewCount);
  return Math.round(val * 100) / 100;
}

export function computeLocationScore(distanceKm: number, maxRadiusKm: number): number {
  if (distanceKm <= 2) return 100;
  const span = Math.max(1, maxRadiusKm - 2);
  const raw = 100 * (1 - (distanceKm - 2) / span);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function computeRatingScore(avgRating: number, reviewCount: number): {
  score: number;
  bayesianRating: number;
} {
  const bayesianRating = computeBayesianRating(avgRating, reviewCount);
  const score = Math.max(0, Math.min(100, Math.round((bayesianRating / 5) * 100)));
  return { score, bayesianRating };
}

export function computeQualityScore(input: {
  complaintFreeRate: number;
  onTimeRate: number;
  kycStatus: string;
  certificationsCount: number;
  warrantyDays: number;
}): number {
  const complaint = Math.max(0, Math.min(1, input.complaintFreeRate)) * 100;
  const onTime = Math.max(0, Math.min(1, input.onTimeRate)) * 100;
  const kycCert =
    (input.kycStatus === "VERIFIED" ? 75 : 20) +
    Math.min(25, input.certificationsCount * 12);
  const warranty = input.warrantyDays >= 7 ? 100 : input.warrantyDays > 0 ? 60 : 20;

  return Math.round(
    0.4 * complaint + 0.3 * onTime + 0.2 * Math.min(100, kycCert) + 0.1 * warranty
  );
}

export function computeAvailabilityScore(input: {
  isOnline: boolean;
  isSlotFull: boolean;
  availableToday: boolean;
  matchesDesiredSlot: boolean;
}): number {
  if (input.isSlotFull) return 15;
  let score = input.isOnline ? 40 : 10;
  if (input.matchesDesiredSlot) score += 60;
  else if (input.availableToday) score += 45;
  else score += 20;
  return Math.min(100, score);
}

export function computePriceFairnessScore(
  price: number,
  range: SkillPriceRange
): { score: number; status: SkillPriceStatus } {
  const status = evaluateSkillPriceStatus(price, range);

  if (price >= range.minFairPrice && price <= range.maxFairPrice) {
    // Peak 100 at median, minimum 88 at fair edges
    const halfBand = Math.max(1, (range.maxFairPrice - range.minFairPrice) / 2);
    const deviation = Math.abs(price - range.medianPrice) / halfBand;
    return {
      score: Math.round(100 - Math.min(1, deviation) * 12),
      status,
    };
  }

  if (price < range.floorWarningPrice) {
    // Penalize predatory undercutting to protect UMKM margins
    const ratio = price / Math.max(1, range.floorWarningPrice);
    return {
      score: Math.max(35, Math.round(40 + ratio * 30)),
      status,
    };
  }

  if (price < range.minFairPrice) {
    return { score: 82, status };
  }

  // Above maxFairPrice
  const overRatio = (price - range.maxFairPrice) / Math.max(1, range.medianPrice);
  return {
    score: Math.max(40, Math.round(84 - overRatio * 65)),
    status,
  };
}

export function isEligibleForFairnessBoost(candidate: {
  kycStatus: string;
  completedJobsCount: number;
  verifiedAt: Date | null;
}): boolean {
  if (candidate.kycStatus !== "VERIFIED") return false;
  if (candidate.completedJobsCount >= 5) return false;
  if (!candidate.verifiedAt) return false;
  const daysSinceVerified =
    (Date.now() - candidate.verifiedAt.getTime()) / 86400_000;
  return daysSinceVerified <= 30;
}

export function rankProviders(params: {
  candidates: MatchingCandidateInput[];
  customerLat: number;
  customerLng: number;
  maxPrice?: number;
  minRating?: number;
  onlyOnline?: boolean;
  onlyVerified?: boolean;
  sortBy?: "smart" | "distance" | "price_asc" | "rating";
}): {
  top5: RankedProviderResult[];
  all: RankedProviderResult[];
} {
  const scored: RankedProviderResult[] = [];

  for (const c of params.candidates) {
    const distanceKm = haversineKm(
      params.customerLat,
      params.customerLng,
      c.baseLat,
      c.baseLng
    );

    if (distanceKm > c.serviceRadiusKm + 5) continue; // generous buffer for metro area
    if (params.maxPrice && c.servicePrice > params.maxPrice) continue;
    if (params.minRating && c.avgRating < params.minRating) continue;
    if (params.onlyOnline && !c.isOnline) continue;
    if (params.onlyVerified && c.kycStatus !== "VERIFIED") continue;

    const L = computeLocationScore(distanceKm, c.serviceRadiusKm);
    const { score: R, bayesianRating } = computeRatingScore(
      c.avgRating,
      c.reviewCount
    );
    const K = computeQualityScore({
      complaintFreeRate: c.complaintFreeRate,
      onTimeRate: c.onTimeRate,
      kycStatus: c.kycStatus,
      certificationsCount: c.certifications.length,
      warrantyDays: c.warrantyDays,
    });
    const A = computeAvailabilityScore({
      isOnline: c.isOnline,
      isSlotFull: c.isSlotFull,
      availableToday: c.availableToday,
      matchesDesiredSlot: c.matchesDesiredSlot,
    });
    const { score: H, status: skillPriceStatus } = computePriceFairnessScore(
      c.servicePrice,
      c.benchmark
    );

    const total = Math.round(
      (0.3 * L + 0.25 * R + 0.2 * K + 0.15 * A + 0.1 * H) * 10
    ) / 10;

    const isNewUmkm = isEligibleForFairnessBoost(c);

    scored.push({
      ...c,
      rank: 0,
      distanceKm,
      etaMinutes: estimateEtaMinutes(distanceKm),
      isNewUmkm,
      badge: "",
      reasonSummary: "",
      breakdown: {
        L,
        R,
        K,
        A,
        H,
        total,
        bayesianRating,
        fairnessBoostApplied: false,
        skillPriceStatus,
      },
    });
  }

  // Primary smart sort
  const smartSorted = [...scored].sort(
    (a, b) => b.breakdown.total - a.breakdown.total || a.distanceKm - b.distanceKm
  );

  // Apply Fairness Boost: ensure 1 newly verified UMKM appears in slot #4 or #5 (never displacing top-3)
  const top5Pool = smartSorted.slice(0, 5);
  const hasNewInTop5 = top5Pool.some((p) => p.isNewUmkm);
  if (!hasNewInTop5 && smartSorted.length > 3) {
    const newcomerIdx = smartSorted.findIndex(
      (p, idx) => idx >= 5 && p.isNewUmkm
    );
    if (newcomerIdx !== -1) {
      const newcomer = {
        ...smartSorted[newcomerIdx],
        breakdown: {
          ...smartSorted[newcomerIdx].breakdown,
          fairnessBoostApplied: true,
        },
      };
      const targetPos = Math.min(4, top5Pool.length - 1);
      top5Pool[targetPos] = newcomer;
    }
  } else {
    // Mark fairnessBoostApplied if newcomer sits in slot #4 or #5 for transparency
    for (let idx = 3; idx < top5Pool.length; idx++) {
      if (top5Pool[idx].isNewUmkm) {
        top5Pool[idx] = {
          ...top5Pool[idx],
          breakdown: {
            ...top5Pool[idx].breakdown,
            fairnessBoostApplied: true,
          },
        };
      }
    }
  }

  // Assign distinct meaningful badges to Top 5
  const usedBadges = new Set<string>();
  const nearestId = [...top5Pool].sort((a, b) => a.distanceKm - b.distanceKm)[0]?.providerId;
  const cheapestId = [...top5Pool].sort((a, b) => a.servicePrice - b.servicePrice)[0]?.providerId;
  const topRatedId = [...top5Pool].sort(
    (a, b) => b.breakdown.bayesianRating - a.breakdown.bayesianRating
  )[0]?.providerId;

  const top5 = top5Pool.map((item, index) => {
    let badge = "Tersedia Hari Ini";
    if (index === 0) {
      badge = "Paling Direkomendasikan";
    } else if (item.breakdown.fairnessBoostApplied || item.isNewUmkm) {
      badge = "Mitra Baru Terverifikasi";
    } else if (item.providerId === nearestId && !usedBadges.has("Terdekat")) {
      badge = "Terdekat";
    } else if (item.providerId === cheapestId && !usedBadges.has("Harga Paling Ramah")) {
      badge = "Harga Paling Ramah";
    } else if (item.providerId === topRatedId && !usedBadges.has("Rating Tertinggi")) {
      badge = "Rating Tertinggi";
    } else if (!usedBadges.has("Paling Berpengalaman") && item.completedJobsCount >= 100) {
      badge = "Paling Berpengalaman";
    }
    usedBadges.add(badge);

    const reasons: string[] = [];
    if (item.distanceKm <= 2.5) reasons.push(`dekat (${item.distanceKm.toFixed(1).replace(".", ",")} km)`);
    if (item.breakdown.bayesianRating >= 4.7) reasons.push(`rating konsisten ${item.avgRating.toFixed(1)}`);
    if (item.breakdown.skillPriceStatus === "FAIR") reasons.push("tarif sesuai acuan SkillPrice");
    if (item.breakdown.fairnessBoostApplied) {
      reasons.push("UMKM baru terverifikasi (Fairness Boost)");
    }
    if (item.isOnline && item.availableToday) reasons.push("tersedia hari ini");

    return {
      ...item,
      rank: index + 1,
      badge,
      reasonSummary:
        reasons.length > 0
          ? `Dipilih karena ${reasons.slice(0, 3).join(", ")}.`
          : "Skor seimbang di jarak, kualitas, dan harga.",
    };
  });

  // Sort "all" list according to requested sortBy
  let allSorted = [...smartSorted];
  if (params.sortBy === "distance") {
    allSorted.sort((a, b) => a.distanceKm - b.distanceKm);
  } else if (params.sortBy === "price_asc") {
    allSorted.sort((a, b) => a.servicePrice - b.servicePrice);
  } else if (params.sortBy === "rating") {
    allSorted.sort((a, b) => b.breakdown.bayesianRating - a.breakdown.bayesianRating);
  }

  const all = allSorted.map((item, idx) => {
    const matchInTop5 = top5.find((t) => t.providerId === item.providerId);
    return {
      ...item,
      rank: idx + 1,
      badge: matchInTop5?.badge || (item.isNewUmkm ? "Mitra Baru Terverifikasi" : "Terverifikasi"),
      reasonSummary:
        matchInTop5?.reasonSummary ||
        `Skor Smart Matching ${item.breakdown.total}/100 · jarak ${item.distanceKm.toFixed(1).replace(".", ",")} km.`,
    };
  });

  return { top5, all };
}
