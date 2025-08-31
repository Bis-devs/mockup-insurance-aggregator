import React, { useState, useMemo } from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import { PackageCard } from "./PackageCard";
import { IndividualQuoteCard } from "./IndividualQuoteCard";
import {
  ArrowLeft,
  Package,
  FileText,
  TrendingUp,
  SlidersHorizontal,
} from "lucide-react";
import {
  BasicFormData,
  InsuranceType,
  InsurancePackage,
  IndividualQuote,
} from "../App";
import { PROVIDER_CAPS } from "../providerCaps";

/* ------------------- Types & helpers ------------------- */
interface PackageResultsProps {
  selectedTypes: InsuranceType[];
  formData: BasicFormData;
  onBack: () => void;
}

type Filters = {
  home: { minM2: number; maxM2: number; bedrooms: number };
  auto: {
    minKm: number;
    maxKm: number;
    yearFrom: number;
    yearTo: number;
  };
  travel: {
    daysBucket: "1-10" | "11-20" | "21-30" | ">31";
    travelers: number;
    region: "domestic" | "eu" | "worldwide";
    sports: boolean;
    needCancellation: boolean;
    baggageMin: number;
    needPreExisting: boolean;
  };
  health: {
    age: number;
    members: number;
    tier: "basic" | "standard" | "premium";
    dental: boolean;
    maternity: boolean;
    foreignTreatment: boolean;
    maxDeductible: number;
  };
};

const bucketToDays = (b: Filters["travel"]["daysBucket"]) =>
  b === "1-10"
    ? 10
    : b === "11-20"
      ? 20
      : b === "21-30"
        ? 30
        : 40;

const isActive = (
  selected: InsuranceType[],
  t: InsuranceType,
) => (selected.length === 0 ? true : selected.includes(t));

/* ---- eligibility/caps ---- */
function eligibleForType(
  providerName: string,
  filters: Filters,
  type: InsuranceType,
): boolean {
  const caps = PROVIDER_CAPS[providerName.toLowerCase()];
  if (!caps) return true;
  if (type === "travel") {
    if (!caps.travel) return false;
    const t = caps.travel;
    const f = filters.travel;
    const days = bucketToDays(f.daysBucket);
    if (days > t.maxDays) return false;
    if (!t.regions.includes(f.region)) return false;
    if (f.sports && !t.sports) return false;
    if (f.needCancellation && !t.cancellation) return false;
    if (f.baggageMin > t.baggageMax) return false;
    if (f.needPreExisting && t.preExisting === "none")
      return false;
    if (f.travelers > t.maxTravelers) return false;
  } else if (type === "health") {
    if (!caps.health) return false;
    const h = caps.health;
    const f = filters.health;
    if (f.age < h.ageMin || f.age > h.ageMax) return false;
    if (f.members > h.familyMaxMembers) return false;
    if (!h.tiers.includes(f.tier)) return false;
    if (f.dental && !h.dental) return false;
    if (f.maternity && !h.maternity) return false;
    if (f.foreignTreatment && !h.foreignTreatment) return false;
    if (f.maxDeductible < h.deductibleRange[0]) return false;
  }
  return true;
}

function providerEligibleForSelected(
  providerName: string,
  filters: Filters,
  selectedTypes: InsuranceType[],
): boolean {
  for (const t of selectedTypes) {
    if (t === "travel" || t === "health") {
      if (!eligibleForType(providerName, filters, t))
        return false;
    }
  }
  return true;
}

/* ---- price factor ---- */
function priceFactor(
  filters: Filters,
  selectedTypes: InsuranceType[],
) {
  let factor = 1;

  if (isActive(selectedTypes, "home")) {
    const avgM2 = (filters.home.minM2 + filters.home.maxM2) / 2;
    factor *=
      1 + Math.max(-0.6, Math.min(1.6, (avgM2 - 80) * 0.002));
    factor *=
      1 +
      Math.max(
        -0.04,
        Math.min(0.12, (filters.home.bedrooms - 2) * 0.02),
      );
  }

  if (isActive(selectedTypes, "auto")) {
    const avgKm = (filters.auto.minKm + filters.auto.maxKm) / 2;
    factor *=
      1 +
      Math.max(
        -0.1,
        Math.min(0.4, (avgKm - 100_000) / 1_000_000),
      );
    const midYear = Math.round(
      (filters.auto.yearFrom + filters.auto.yearTo) / 2,
    );
    factor *=
      1 +
      Math.max(
        -0.15,
        Math.min(0.225, (2015 - midYear) * 0.015),
      );
  }

  if (isActive(selectedTypes, "travel")) {
    const days = bucketToDays(filters.travel.daysBucket);
    factor *= 1 + Math.max(0, (days - 10) * 0.005);
    factor *=
      1 + Math.max(0, (filters.travel.travelers - 1) * 0.08);
    if (filters.travel.region === "worldwide") factor *= 1.1;
    if (filters.travel.sports) factor *= 1.12;
    if (filters.travel.needCancellation) factor *= 1.08;
    factor *=
      1 +
      Math.max(
        0,
        ((filters.travel.baggageMin - 500) / 100) * 0.005,
      );
    if (filters.travel.needPreExisting) factor *= 1.1;
  }

  if (isActive(selectedTypes, "health")) {
    const age = filters.health.age;
    if (age >= 46 && age <= 55) factor *= 1.1;
    else if (age >= 56 && age <= 65) factor *= 1.2;
    else if (age >= 66) factor *= 1.35;

    factor *=
      1 + Math.max(0, (filters.health.members - 1) * 0.15);
    if (filters.health.tier === "standard") factor *= 1.1;
    if (filters.health.tier === "premium") factor *= 1.25;
    if (filters.health.dental) factor *= 1.05;
    if (filters.health.maternity) factor *= 1.12;
    if (filters.health.foreignTreatment) factor *= 1.08;
    if (filters.health.maxDeductible <= 500)
      factor *=
        filters.health.maxDeductible <= 250 ? 1.18 : 1.1;
  }

  return factor;
}

/* ------------------- Mock data generator ------------------- */
const generateMockData = (
  selectedTypes: InsuranceType[],
  formData: BasicFormData,
  filters: Filters,
) => {
  const basePrice =
    formData.age === "18-24"
      ? 200
      : formData.age === "25-34"
        ? 160
        : formData.age === "35-44"
          ? 140
          : formData.age === "45-54"
            ? 120
            : 110;

  const typePrices: Record<InsuranceType, number> = {
    auto: basePrice * 0.8,
    home: basePrice * 1.2,
    travel: basePrice * 0.4,
    health: basePrice * 2.5,
  };

  const providers = [
    {
      name: "Breza",
      logo: "🌿",
      multiplier: 1.0,
      rating: 4.5,
      bundleDiscount: 0.15,
    },
    {
      name: "Tolmin",
      logo: "🏞️",
      multiplier: 1.1,
      rating: 4.4,
      bundleDiscount: 0.2,
    },
    {
      name: "Severnica",
      logo: "⭐",
      multiplier: 0.95,
      rating: 4.7,
      bundleDiscount: 0.18,
    },
    {
      name: "Kostanj",
      logo: "🌰",
      multiplier: 1.05,
      rating: 4.1,
      bundleDiscount: 0.12,
    },
    {
      name: "Lipa",
      logo: "🍃",
      multiplier: 0.9,
      rating: 4.2,
      bundleDiscount: 0.1,
    },
  ];

  const individualQuotes: IndividualQuote[] = [];

  // Individual quotes (apply per-type factor & eligibility per type)
  selectedTypes.forEach((type) => {
    providers.forEach((provider) => {
      if (type === "travel" || type === "health") {
        if (!eligibleForType(provider.name, filters, type))
          return;
      }
      const pf = priceFactor(filters, [type]);
      const monthlyPremium = Math.round(
        typePrices[type] *
          provider.multiplier *
          pf *
          (0.85 + Math.random() * 0.3),
      );
      individualQuotes.push({
        id: `${provider.name.toLowerCase().replace(/\s+/g, "-")}-${type}`,
        type,
        provider: provider.name,
        logo: provider.logo,
        monthlyPremium,
        annualPremium: monthlyPremium * 12,
        rating: provider.rating,
        features: [
          "Competitive rates",
          "24/7 customer service",
          "Easy claims process",
          "Mobile app",
          ...(Math.random() > 0.5
            ? ["Accident forgiveness"]
            : []),
          ...(Math.random() > 0.5
            ? ["Good driver discount"]
            : []),
        ],
      });
    });
  });

  // Packages (2+ types) — provider must be eligible for ALL selected types that have caps
  const packages: InsurancePackage[] = [];
  if (selectedTypes.length >= 2) {
    const pfBundle = priceFactor(filters, selectedTypes);
    providers.forEach((provider) => {
      if (
        !providerEligibleForSelected(
          provider.name,
          filters,
          selectedTypes,
        )
      )
        return;
      const individualPremiums: Record<InsuranceType, number> =
        {};
      let totalIndividual = 0;

      selectedTypes.forEach((type) => {
        const pf = priceFactor(filters, [type]);
        const premium = Math.round(
          typePrices[type] *
            provider.multiplier *
            pf *
            (0.85 + Math.random() * 0.3),
        );
        individualPremiums[type] = premium;
        totalIndividual += premium;
      });

      const bundleDiscount = provider.bundleDiscount;
      const bundleTotal = Math.round(
        totalIndividual * (1 - bundleDiscount) * pfBundle,
      );
      const savings = totalIndividual - bundleTotal;

      packages.push({
        id: `${provider.name.toLowerCase().replace(/\s+/g, "-")}-bundle`,
        name: `${provider.name} Complete Package`,
        provider: provider.name,
        logo: provider.logo,
        types: selectedTypes,
        monthlyPremium: bundleTotal,
        annualPremium: bundleTotal * 12,
        savings,
        rating: provider.rating,
        features: [
          "Multi-policy discount",
          "Single point of contact",
          "Streamlined claims",
          "Priority customer service",
          "Annual policy review",
          "Additional discounts available",
        ],
        individual_premiums: individualPremiums,
      });
    });
  }

  return { individualQuotes, packages };
};

export function PackageResults({
  selectedTypes,
  formData,
  onBack,
}: PackageResultsProps) {
  const [activeTab, setActiveTab] = useState(
    selectedTypes.length >= 2 ? "packages" : "individual",
  );

  const currentYear = new Date().getFullYear();
  const [filters, setFilters] = useState<Filters>({
    home: { minM2: 50, maxM2: 180, bedrooms: 2 },
    auto: {
      minKm: 0,
      maxKm: 200_000,
      yearFrom: currentYear - 10,
      yearTo: currentYear,
    },
    travel: {
      daysBucket: "1-10",
      travelers: 1,
      region: "domestic",
      sports: false,
      needCancellation: false,
      baggageMin: 0,
      needPreExisting: false,
    },
    health: {
      age: 30,
      members: 1,
      tier: "basic",
      dental: false,
      maternity: false,
      foreignTreatment: false,
      maxDeductible: 1000,
    },
  });

  const { individualQuotes, packages } = useMemo(
    () => generateMockData(selectedTypes, formData, filters),
    [selectedTypes, formData, filters],
  );

  const totalSavings =
    packages.length > 0
      ? Math.max(...packages.map((p) => p.savings))
      : 0;

  const fmt = (n: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  const resetFilters = () =>
    setFilters({
      home: { minM2: 50, maxM2: 180, bedrooms: 2 },
      auto: {
        minKm: 0,
        maxKm: 200_000,
        yearFrom: currentYear - 10,
        yearTo: currentYear,
      },
      travel: {
        daysBucket: "1-10",
        travelers: 1,
        region: "domestic",
        sports: false,
        needCancellation: false,
        baggageMin: 0,
        needPreExisting: false,
      },
      health: {
        age: 30,
        members: 1,
        tier: "basic",
        dental: false,
        maternity: false,
        foreignTreatment: false,
        maxDeductible: 1000,
      },
    });

  /* ========== FILTER SIDEBAR CONTENT (reused for desktop + mobile) ========== */
  const FilterSidebar = () => (
    <div className="space-y-4 p-4">
      {/* Home */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Home</h3>
            {!isActive(selectedTypes, "home") && (
              <span className="text-xs text-muted-foreground">
                Disabled
              </span>
            )}
          </div>
          <fieldset
            disabled={!isActive(selectedTypes, "home")}
            className="grid gap-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Min m²
                </span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.home.minM2}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      home: {
                        ...filters.home,
                        minM2: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Max m²
                </span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.home.maxM2}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      home: {
                        ...filters.home,
                        maxM2: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
            </div>
            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">
                Bedrooms
              </span>
              <input
                type="number"
                min={0}
                className="w-full rounded-xl border px-3 py-2"
                value={filters.home.bedrooms}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    home: {
                      ...filters.home,
                      bedrooms: +e.target.value || 0,
                    },
                  })
                }
              />
            </label>
          </fieldset>
        </CardContent>
      </Card>

      {/* Auto */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Auto</h3>
            {!isActive(selectedTypes, "auto") && (
              <span className="text-xs text-muted-foreground">
                Disabled
              </span>
            )}
          </div>
          <fieldset
            disabled={!isActive(selectedTypes, "auto")}
            className="grid gap-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Min km
                </span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.minKm}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      auto: {
                        ...filters.auto,
                        minKm: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Max km
                </span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.maxKm}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      auto: {
                        ...filters.auto,
                        maxKm: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Year from
                </span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.yearFrom}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      auto: {
                        ...filters.auto,
                        yearFrom: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Year to
                </span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.yearTo}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      auto: {
                        ...filters.auto,
                        yearTo: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
            </div>
          </fieldset>
        </CardContent>
      </Card>

      {/* Travel */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Travel</h3>
            {!isActive(selectedTypes, "travel") && (
              <span className="text-xs text-muted-foreground">
                Disabled
              </span>
            )}
          </div>
          <fieldset
            disabled={!isActive(selectedTypes, "travel")}
            className="grid gap-3"
          >
            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">
                Trip length
              </span>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={filters.travel.daysBucket}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    travel: {
                      ...filters.travel,
                      daysBucket: e.target.value as any,
                    },
                  })
                }
              >
                <option value="1-10">1–10 days</option>
                <option value="11-20">11–20 days</option>
                <option value="21-30">21–30 days</option>
                <option value=">31">&gt; 31 days</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Travelers
                </span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.travel.travelers}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      travel: {
                        ...filters.travel,
                        travelers: +e.target.value || 1,
                      },
                    })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Region
                </span>
                <select
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.travel.region}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      travel: {
                        ...filters.travel,
                        region: e.target.value as any,
                      },
                    })
                  }
                >
                  <option value="domestic">Domestic</option>
                  <option value="eu">EU</option>
                  <option value="worldwide">Worldwide</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.travel.sports}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      travel: {
                        ...filters.travel,
                        sports: e.target.checked,
                      },
                    })
                  }
                />
                <span>Adventure / winter sports</span>
              </label>
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.travel.needCancellation}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      travel: {
                        ...filters.travel,
                        needCancellation: e.target.checked,
                      },
                    })
                  }
                />
                <span>Trip cancellation</span>
              </label>
            </div>

            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">
                Baggage min (€)
              </span>
              <input
                type="number"
                min={0}
                step={100}
                className="w-full rounded-xl border px-3 py-2"
                value={filters.travel.baggageMin}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    travel: {
                      ...filters.travel,
                      baggageMin: +e.target.value || 0,
                    },
                  })
                }
              />
            </label>

            <label className="text-sm flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.travel.needPreExisting}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    travel: {
                      ...filters.travel,
                      needPreExisting: e.target.checked,
                    },
                  })
                }
              />
              <span>Cover pre-existing conditions</span>
            </label>
          </fieldset>
        </CardContent>
      </Card>

      {/* Health */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Health</h3>
            {!isActive(selectedTypes, "health") && (
              <span className="text-xs text-muted-foreground">
                Disabled
              </span>
            )}
          </div>
          <fieldset
            disabled={!isActive(selectedTypes, "health")}
            className="grid gap-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Age
                </span>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.health.age}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      health: {
                        ...filters.health,
                        age: +e.target.value || 0,
                      },
                    })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">
                  Members
                </span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.health.members}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      health: {
                        ...filters.health,
                        members: +e.target.value || 1,
                      },
                    })
                  }
                />
              </label>
            </div>

            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">
                Tier
              </span>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={filters.health.tier}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    health: {
                      ...filters.health,
                      tier: e.target.value as any,
                    },
                  })
                }
              >
                <option value="basic">Basic</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.health.dental}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      health: {
                        ...filters.health,
                        dental: e.target.checked,
                      },
                    })
                  }
                />
                <span>Dental</span>
              </label>
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.health.maternity}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      health: {
                        ...filters.health,
                        maternity: e.target.checked,
                      },
                    })
                  }
                />
                <span>Maternity</span>
              </label>
            </div>

            <label className="text-sm flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.health.foreignTreatment}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    health: {
                      ...filters.health,
                      foreignTreatment: e.target.checked,
                    },
                  })
                }
              />
              <span>Treatment abroad</span>
            </label>

            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">
                Max deductible (€)
              </span>
              <input
                type="number"
                min={0}
                step={50}
                className="w-full rounded-xl border px-3 py-2"
                value={filters.health.maxDeductible}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    health: {
                      ...filters.health,
                      maxDeductible: +e.target.value || 0,
                    },
                  })
                }
              />
            </label>
          </fieldset>

          <div className="mt-4">
            <Button
              variant="outline"
              className="w-full"
              onClick={resetFilters}
            >
              Reset filters
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  /* Mobile sheet toggle */
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Form
          </Button>
          <div>
            <h2 className="text-2xl font-medium">
              Your Insurance Quotes
            </h2>
            <p className="text-muted-foreground mt-1">
              Found quotes for {selectedTypes.length} insurance{" "}
              {selectedTypes.length === 1 ? "type" : "types"} •{" "}
              {formData.firstName} {formData.lastName} •{" "}
              {formData.zipCode}
            </p>
          </div>
        </div>

        {/* ===== Hover-to-reveal left drawer (desktop) ===== */}
        <aside className="hidden md:block fixed left-0 top-20 bottom-0 z-40">
          {/* Rail + panel (expand on hover) */}
          <div className="group/sidebar relative h-full">
            {/* Thin hover rail */}
            <div className="absolute left-0 top-0 h-full w-[3px] bg-transparent group-hover/sidebar:w-[300px] transition-[width] duration-300" />
            {/* Sliding panel */}
            <div className="h-full w-[300px] -translate-x-[297px] group-hover/sidebar:translate-x-0 transition-transform duration-300 bg-white border-r shadow-xl overflow-y-auto">
              {/* Handle label */}
              <div className="absolute top-1/2 -right-10 -translate-y-1/2 rotate-90 text-xs tracking-widest bg-primary text-white px-2 py-1 rounded-t-md shadow flex items-center gap-1 pointer-events-none">
                <SlidersHorizontal className="w-3 h-3" />
                FILTERS
              </div>
              <FilterSidebar />
            </div>
          </div>
        </aside>

        {/* ===== Mobile floating button + sheet ===== */}
        <Button
          className="md:hidden fixed bottom-6 right-6 z-40 rounded-full shadow-lg"
          onClick={() => setShowFilters(true)}
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filters
        </Button>

        {showFilters && (
          <div className="md:hidden fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowFilters(false)}
            />
            <div className="absolute left-0 top-0 h-full w-[85%] max-w-[360px] bg-white shadow-2xl p-2 overflow-y-auto">
              <div className="flex items-center justify-between p-3">
                <div className="font-medium">Filters</div>
                <Button
                  variant="ghost"
                  onClick={() => setShowFilters(false)}
                >
                  Close
                </Button>
              </div>
              <FilterSidebar />
            </div>
          </div>
        )}

        {/* ===== Main content (unchanged) ===== */}
        <div className="relative">
          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-medium">
                      {individualQuotes.length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Individual Quotes
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {selectedTypes.length >= 2 && (
              <>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <Package className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-medium">
                          {packages.length}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Bundle Packages
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-medium">
                          {fmt(
                            packages.length > 0
                              ? Math.max(
                                  ...packages.map(
                                    (p) => p.savings,
                                  ),
                                )
                              : 0,
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Max Bundle Savings
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Results Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              {selectedTypes.length >= 2 && (
                <TabsTrigger
                  value="packages"
                  className="flex items-center gap-2"
                >
                  <Package className="h-4 w-4" />
                  Bundle Packages ({packages.length})
                </TabsTrigger>
              )}
              <TabsTrigger
                value="individual"
                className="flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                Individual Quotes ({individualQuotes.length})
              </TabsTrigger>
            </TabsList>

            {selectedTypes.length >= 2 && (
              <TabsContent
                value="packages"
                className="space-y-6 mt-6"
              >
                {packages.length === 0 ? (
                  <Card>
                    <CardContent className="p-6 text-center text-muted-foreground">
                      No bundle matches your filters.
                    </CardContent>
                  </Card>
                ) : (
                  packages
                    .sort(
                      (a, b) =>
                        a.monthlyPremium - b.monthlyPremium,
                    )
                    .map((pkg) => (
                      <PackageCard key={pkg.id} package={pkg} />
                    ))
                )}
              </TabsContent>
            )}

            <TabsContent
              value="individual"
              className="space-y-6 mt-6"
            >
              {selectedTypes.map((type) => (
                <div key={type}>
                  <h3 className="font-medium mb-4 capitalize">
                    {type} Insurance Quotes
                  </h3>
                  <div className="grid gap-4">
                    {individualQuotes
                      .filter((quote) => quote.type === type)
                      .sort(
                        (a, b) =>
                          a.monthlyPremium - b.monthlyPremium,
                      )
                      .map((quote, index) => (
                        <IndividualQuoteCard
                          key={quote.id}
                          quote={quote}
                          isLowestPrice={index === 0}
                        />
                      ))}
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>

          {/* Call to Action */}
          <Card className="mt-12 bg-gradient-to-r from-primary/5 to-primary/10">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="text-xl font-medium mb-2">
                  Ready to get covered?
                </h3>
                <p className="text-muted-foreground mb-4">
                  Our insurance experts are standing by to help
                  you finalize your coverage and ensure you get
                  the best rates.
                </p>
                <div className="flex justify-center gap-4">
                  <Button variant="outline">
                    Call (555) 123-4567
                  </Button>
                  <Button>Chat with Expert</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}