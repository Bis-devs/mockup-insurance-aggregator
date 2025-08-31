// src/data/providerCaps.ts
export type ProviderCaps = {
  travel?: {
    maxDays: number;
    regions: Array<"domestic" | "eu" | "worldwide">;
    sports: boolean;
    cancellation: boolean;
    baggageMax: number;
    preExisting: "none" | "stable" | "full";
    maxTravelers: number;
  };
  health?: {
    ageMin: number;
    ageMax: number;
    familyMaxMembers: number;
    tiers: Array<"basic" | "standard" | "premium">;
    dental: boolean;
    maternity: boolean;
    foreignTreatment: boolean;
    deductibleRange: [number, number];
    telemedicine: boolean;
  };
};

export const PROVIDER_CAPS: Record<string, ProviderCaps> = {
  breza: {
    travel: { maxDays: 60, regions: ["domestic","eu","worldwide"], sports: true, cancellation: true, baggageMax: 2000, preExisting: "stable", maxTravelers: 6 },
    health: { ageMin: 0, ageMax: 65, familyMaxMembers: 6, tiers: ["basic","standard","premium"], dental: true, maternity: true, foreignTreatment: true, deductibleRange: [200, 2000], telemedicine: true }
  },
  geico: {
    travel: { maxDays: 30, regions: ["domestic","eu"], sports: false, cancellation: true, baggageMax: 1000, preExisting: "none", maxTravelers: 4 },
    health: { ageMin: 18, ageMax: 60, familyMaxMembers: 4, tiers: ["basic","standard"], dental: false, maternity: false, foreignTreatment: false, deductibleRange: [500, 3000], telemedicine: true }
  },
  lipa: {
    travel: { maxDays: 45, regions: ["domestic","eu","worldwide"], sports: true, cancellation: false, baggageMax: 1500, preExisting: "stable", maxTravelers: 5 },
    health: { ageMin: 0, ageMax: 70, familyMaxMembers: 5, tiers: ["standard","premium"], dental: true, maternity: false, foreignTreatment: true, deductibleRange: [300, 1500], telemedicine: true }
  },
  tolmin: {
    travel: { maxDays: 90, regions: ["eu","worldwide"], sports: true, cancellation: true, baggageMax: 2500, preExisting: "full", maxTravelers: 8 },
    health: { ageMin: 0, ageMax: 75, familyMaxMembers: 6, tiers: ["basic","standard","premium"], dental: true, maternity: true, foreignTreatment: true, deductibleRange: [200, 2500], telemedicine: true }
  },
  severnica: {
    travel: { maxDays: 31, regions: ["domestic","eu"], sports: false, cancellation: false, baggageMax: 800, preExisting: "none", maxTravelers: 3 },
    health: { ageMin: 18, ageMax: 55, familyMaxMembers: 3, tiers: ["basic"], dental: false, maternity: false, foreignTreatment: false, deductibleRange: [500, 5000], telemedicine: false }
  },
  kostanj: {
    travel: { maxDays: 60, regions: ["eu","worldwide"], sports: true, cancellation: true, baggageMax: 1800, preExisting: "stable", maxTravelers: 5 },
    health: { ageMin: 0, ageMax: 68, familyMaxMembers: 5, tiers: ["standard"], dental: true, maternity: false, foreignTreatment: true, deductibleRange: [400, 2000], telemedicine: true }
  },
  bistra: {
    travel: { maxDays: 30, regions: ["domestic","eu"], sports: false, cancellation: true, baggageMax: 1200, preExisting: "none", maxTravelers: 4 },
    health: { ageMin: 0, ageMax: 62, familyMaxMembers: 4, tiers: ["basic","standard"], dental: false, maternity: false, foreignTreatment: false, deductibleRange: [600, 3000], telemedicine: true }
  },
  kres: {
    travel: { maxDays: 45, regions: ["eu","worldwide"], sports: true, cancellation: true, baggageMax: 1600, preExisting: "stable", maxTravelers: 6 },
    health: { ageMin: 0, ageMax: 65, familyMaxMembers: 6, tiers: ["standard","premium"], dental: true, maternity: true, foreignTreatment: true, deductibleRange: [300, 1500], telemedicine: true }
  }
};
