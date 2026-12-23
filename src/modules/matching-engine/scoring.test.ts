import { describe, it, expect } from "vitest";
import {
  computeBayesianRating,
  computePriceFairnessScore,
  rankProviders,
  type MatchingCandidateInput,
} from "./scoring";

const benchmark = {
  floorWarningPrice: 75000,
  minFairPrice: 95000,
  medianPrice: 120000,
  maxFairPrice: 155000,
};

function makeCandidate(overrides: Partial<MatchingCandidateInput>): MatchingCandidateInput {
  return {
    providerId: "p1",
    workshopName: "Mitra Standar",
    tagline: "Terpercaya",
    bio: "Bio",
    district: "Waru",
    city: "Sidoarjo",
    baseLat: -7.3568,
    baseLng: 112.7315,
    serviceRadiusKm: 12,
    isOnline: true,
    isSlotFull: false,
    kycStatus: "VERIFIED",
    verifiedAt: new Date(Date.now() - 120 * 86400_000),
    certifications: ["KYC"],
    completedJobsCount: 120,
    onTimeRate: 0.96,
    complaintFreeRate: 0.98,
    avgRating: 4.8,
    reviewCount: 100,
    responseTimeMin: 10,
    warrantyDays: 7,
    servicePrice: 120000,
    serviceItemId: "svc1",
    serviceName: "General Cleaning",
    benchmark,
    availableToday: true,
    matchesDesiredSlot: true,
    ...overrides,
  };
}

describe("Smart Matching Engine", () => {
  it("prevents a 1-review 5-star provider from beating a 100-review 4.8-star provider via Bayesian average", () => {
    const established = computeBayesianRating(4.8, 100);
    const singleReview = computeBayesianRating(5.0, 1);
    expect(established).toBeGreaterThan(singleReview);
  });

  it("penalizes predatory undercutting below SkillPrice floor warning", () => {
    const fair = computePriceFairnessScore(120000, benchmark);
    const undercut = computePriceFairnessScore(40000, benchmark);
    expect(fair.status).toBe("FAIR");
    expect(undercut.status).toBe("LOW_WARNING");
    expect(fair.score).toBeGreaterThan(undercut.score);
  });

  it("applies Fairness Boost into slot #4 or #5 without displacing top 3 established providers", () => {
    const candidates: MatchingCandidateInput[] = [
      makeCandidate({ providerId: "top1", workshopName: "Top 1", baseLat: -7.3568, avgRating: 4.95, reviewCount: 150 }),
      makeCandidate({ providerId: "top2", workshopName: "Top 2", baseLat: -7.358, avgRating: 4.9, reviewCount: 130 }),
      makeCandidate({ providerId: "top3", workshopName: "Top 3", baseLat: -7.36, avgRating: 4.85, reviewCount: 120 }),
      makeCandidate({ providerId: "est4", workshopName: "Est 4", baseLat: -7.365, avgRating: 4.8, reviewCount: 90 }),
      makeCandidate({ providerId: "est5", workshopName: "Est 5", baseLat: -7.368, avgRating: 4.75, reviewCount: 80 }),
      makeCandidate({
        providerId: "newbie",
        workshopName: "UMKM Baru",
        baseLat: -7.39,
        avgRating: 4.8,
        reviewCount: 2,
        completedJobsCount: 2,
        verifiedAt: new Date(Date.now() - 4 * 86400_000),
      }),
    ];

    const { top5 } = rankProviders({
      candidates,
      customerLat: -7.3568,
      customerLng: 112.7315,
    });

    expect(top5).toHaveLength(5);
    expect(top5.slice(0, 3).map((p) => p.providerId)).toEqual(["top1", "top2", "top3"]);
    const boosted = top5.find((p) => p.providerId === "newbie");
    expect(boosted).toBeDefined();
    expect(boosted?.rank).toBeGreaterThanOrEqual(4);
    expect(boosted?.breakdown.fairnessBoostApplied).toBe(true);
  });
});
