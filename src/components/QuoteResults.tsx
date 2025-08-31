import React, { useState, useMemo } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import { QuoteCard } from "./QuoteCard";
import { QuoteComparison } from "./QuoteComparison";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import { QuoteFormData, Quote, InsuranceType } from "../App";
import { PROVIDER_CAPS } from "../providerCaps";

// ---------------- Filters model (inline; no extra file needed) ----------------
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

// Only exclude when the related type is selected
function eligible(
  providerName: string,
  filters: Filters,
  selected?: InsuranceType[],
): boolean {
  const caps = PROVIDER_CAPS[providerName.toLowerCase()];
  if (!selected || selected.length === 0) return true;
  if (!caps) return true;

  if (selected.includes("travel")) {
    if (!caps.travel) return false;
    const days = bucketToDays(filters.travel.daysBucket);
    if (days > caps.travel.maxDays) return false;
    if (!caps.travel.regions.includes(filters.travel.region))
      return false;
    if (filters.travel.sports && !caps.travel.sports)
      return false;
    if (
      filters.travel.needCancellation &&
      !caps.travel.cancellation
    )
      return false;
    if (filters.travel.baggageMin > caps.travel.baggageMax)
      return false;
    if (
      filters.travel.needPreExisting &&
      caps.travel.preExisting === "none"
    )
      return false;
    if (filters.travel.travelers > caps.travel.maxTravelers)
      return false;
  }

  if (selected.includes("health")) {
    if (!caps.health) return false;
    const h = caps.health;
    const f = filters.health;
    if (f.age < h.ageMin || f.age > h.ageMax) return false;
    if (f.members > h.familyMaxMembers) return false;
    if (!h.tiers.includes(f.tier)) return false;
    if (f.dental && !h.dental) return false;
    if (f.maternity && !h.maternity) return false;
    if (f.foreignTreatment && !h.foreignTreatment) return false;
    if (f.maxDeductible < h.deductibleRange[0]) return false; // wants lower than allowed
  }

  return true;
}

function priceFactor(
  filters: Filters,
  selected?: InsuranceType[],
) {
  let factor = 1;

  if (selected?.includes("home")) {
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

  if (selected?.includes("auto")) {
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

  if (selected?.includes("travel")) {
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

  if (selected?.includes("health")) {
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

// ---------------- Component ----------------

interface QuoteResultsProps {
  formData: QuoteFormData;
  onBack: () => void;
  selectedTypes?: InsuranceType[]; // optional; enables type-aware filtering
}

export function QuoteResults({
  formData,
  onBack,
  selectedTypes,
}: QuoteResultsProps) {
  const [sortBy, setSortBy] = useState<"price" | "rating">(
    "price",
  );
  const [selectedQuotes, setSelectedQuotes] = useState<
    string[]
  >([]);
  const [showComparison, setShowComparison] = useState(false);

  const currentYear = new Date().getFullYear();
  const defaultFilters: Filters = {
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
  };
  const [filters, setFilters] =
    useState<Filters>(defaultFilters);

  // ------- Mock data for insurance quotes (now uses filters + selectedTypes) -------
  const generateMockQuotes = (
    formData: QuoteFormData,
    filters: Filters,
    selected?: InsuranceType[],
  ): Quote[] => {
    const basePrice =
      formData.age === "18-24"
        ? 180
        : formData.age === "25-34"
          ? 140
          : formData.age === "35-44"
            ? 120
            : formData.age === "45-54"
              ? 100
              : 90;

    const providers = [
      {
        name: "Breza",
        logo: "🌿",
        multiplier: 1.0,
        rating: 4.5,
      },
      {
        name: "Geico",
        logo: "🦎",
        multiplier: 0.85,
        rating: 4.3,
      },
      {
        name: "Lipa",
        logo: "🍃",
        multiplier: 0.9,
        rating: 4.2,
      },
      {
        name: "Tolmin",
        logo: "🏞️",
        multiplier: 1.1,
        rating: 4.4,
      },
      {
        name: "Severnica",
        logo: "⭐",
        multiplier: 0.8,
        rating: 4.7,
      },
      {
        name: "Kostanj",
        logo: "🌰",
        multiplier: 1.05,
        rating: 4.1,
      },
      {
        name: "Bistra",
        logo: "💧",
        multiplier: 1.15,
        rating: 4.0,
      },
      {
        name: "Kres",
        logo: "🔥",
        multiplier: 0.95,
        rating: 4.2,
      },
    ];

    const pf = priceFactor(filters, selected);

    return providers
      .filter((p) => eligible(p.name, filters, selected))
      .map((provider, index) => {
        const monthlyPremium = Math.round(
          basePrice *
            provider.multiplier *
            pf *
            (0.8 + Math.random() * 0.4),
        );
        const deductible = [500, 750, 1000][
          Math.floor(Math.random() * 3)
        ];

        return {
          id: provider.name.toLowerCase().replace(/\s+/g, "-"),
          provider: provider.name,
          logo: provider.logo,
          monthlyPremium,
          annualPremium: monthlyPremium * 12,
          coverage: {
            liability:
              formData.coverageLevel === "minimum"
                ? "25/50/25"
                : formData.coverageLevel === "standard"
                  ? "50/100/50"
                  : formData.coverageLevel === "full"
                    ? "100/300/100"
                    : "250/500/250",
            collision: "Full Coverage",
            comprehensive: "Full Coverage",
            deductible,
          },
          rating: provider.rating,
          features: [
            "Accident Forgiveness",
            "24/7 Claims Service",
            "Roadside Assistance",
            "Multi-Policy Discount",
            ...(Math.random() > 0.5
              ? ["Vanishing Deductible"]
              : []),
            ...(Math.random() > 0.5
              ? ["Safe Driver Discount"]
              : []),
          ],
          discount:
            index < 3
              ? `Save $${Math.round(Math.random() * 200 + 50)}`
              : undefined,
        };
      })
      .sort((a, b) => a.monthlyPremium - b.monthlyPremium);
  };

  const quotes = useMemo(
    () => generateMockQuotes(formData, filters, selectedTypes),
    [formData, filters, selectedTypes],
  );

  const sortedQuotes = useMemo(() => {
    return [...quotes].sort((a, b) =>
      sortBy === "price"
        ? a.monthlyPremium - b.monthlyPremium
        : b.rating - a.rating,
    );
  }, [quotes, sortBy]);

  const handleQuoteSelect = (
    quoteId: string,
    selected: boolean,
  ) => {
    setSelectedQuotes((prev) =>
      selected
        ? [...prev, quoteId]
        : prev.filter((id) => id !== quoteId),
    );
  };

  const selectedQuoteData = quotes.filter((q) =>
    selectedQuotes.includes(q.id),
  );

  if (showComparison && selectedQuotes.length > 0) {
    return (
      <QuoteComparison
        quotes={selectedQuoteData}
        onBack={() => setShowComparison(false)}
        formData={formData}
      />
    );
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  const resetFilters = () => setFilters(defaultFilters);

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

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-2xl font-medium">
                Your Insurance Quotes
              </h2>
              <p className="text-muted-foreground mt-1">
                Found {quotes.length} quotes
                {formData.vehicleYear ? (
                  <>
                    {" "}
                    for {formData.vehicleYear}{" "}
                    {formData.vehicleMake}{" "}
                    {formData.vehicleModel}
                  </>
                ) : null}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Select
                value={sortBy}
                onValueChange={(value: "price" | "rating") =>
                  setSortBy(value)
                }
              >
                <SelectTrigger className="w-40">
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">
                    Sort by Price
                  </SelectItem>
                  <SelectItem value="rating">
                    Sort by Rating
                  </SelectItem>
                </SelectContent>
              </Select>

              {selectedQuotes.length > 0 && (
                <Button onClick={() => setShowComparison(true)}>
                  Compare ({selectedQuotes.length})
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Layout: sidebar filters + content (inline UI; no extra component) */}
        <div className="grid md:grid-cols-[280px,1fr] gap-6">
          {/* Sidebar filters */}
          <aside className="space-y-4">
            {/* Home */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium">Home</h3>
                  {!selectedTypes?.includes("home") && (
                    <span className="text-xs text-muted-foreground">
                      Disabled
                    </span>
                  )}
                </div>
                <fieldset
                  disabled={!selectedTypes?.includes("home")}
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
                  {!selectedTypes?.includes("auto") && (
                    <span className="text-xs text-muted-foreground">
                      Disabled
                    </span>
                  )}
                </div>
                <fieldset
                  disabled={!selectedTypes?.includes("auto")}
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
                  {!selectedTypes?.includes("travel") && (
                    <span className="text-xs text-muted-foreground">
                      Disabled
                    </span>
                  )}
                </div>
                <fieldset
                  disabled={!selectedTypes?.includes("travel")}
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
                        <option value="domestic">
                          Domestic
                        </option>
                        <option value="eu">EU</option>
                        <option value="worldwide">
                          Worldwide
                        </option>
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
                        checked={
                          filters.travel.needCancellation
                        }
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            travel: {
                              ...filters.travel,
                              needCancellation:
                                e.target.checked,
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
                  {!selectedTypes?.includes("health") && (
                    <span className="text-xs text-muted-foreground">
                      Disabled
                    </span>
                  )}
                </div>
                <fieldset
                  disabled={!selectedTypes?.includes("health")}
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
          </aside>

          {/* Main content */}
          <div>
            {/* Summary */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                {quotes.length > 0 ? (
                  <div className="grid md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-medium text-primary">
                        {fmt(
                          Math.min(
                            ...quotes.map(
                              (q) => q.monthlyPremium,
                            ),
                          ),
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Lowest Monthly
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-medium text-primary">
                        {fmt(
                          Math.round(
                            quotes.reduce(
                              (sum, q) =>
                                sum + q.monthlyPremium,
                              0,
                            ) / quotes.length,
                          ),
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Average Monthly
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-medium text-primary">
                        {Math.max(
                          ...quotes.map((q) => q.rating),
                        ).toFixed(1)}
                        ★
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Highest Rating
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-medium text-primary">
                        {fmt(
                          Math.max(
                            ...quotes.map((q) =>
                              q.discount
                                ? parseInt(
                                    q.discount.replace(
                                      /\D/g,
                                      "",
                                    ),
                                  )
                                : 0,
                            ),
                          ),
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Max Savings
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-lg font-medium mb-2">
                      No quotes match your filters
                    </div>
                    <p className="text-muted-foreground mb-4">
                      Try loosening one or more requirements.
                    </p>
                    <Button
                      variant="outline"
                      onClick={resetFilters}
                    >
                      Reset filters
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quotes grid */}
            <div className="grid gap-6">
              {sortedQuotes.map((quote, index) => (
                <div key={quote.id} className="relative">
                  {index === 0 && sortBy === "price" && (
                    <Badge className="absolute -top-2 left-4 z-10 bg-green-500 text-white">
                      Best Price
                    </Badge>
                  )}
                  {index === 0 && sortBy === "rating" && (
                    <Badge className="absolute -top-2 left-4 z-10 bg-blue-500 text-white">
                      Highest Rated
                    </Badge>
                  )}
                  <QuoteCard
                    quote={quote}
                    onSelect={(selected) =>
                      handleQuoteSelect(quote.id, selected)
                    }
                    isSelected={selectedQuotes.includes(
                      quote.id,
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <Card className="mt-12 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-xl font-medium mb-2">
                Need Help Choosing?
              </h3>
              <p className="text-muted-foreground mb-4">
                Our insurance experts are available to help you
                find the perfect coverage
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
  );
}