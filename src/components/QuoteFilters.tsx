// src/components/QuoteFilters.tsx
import React from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import type { InsuranceType } from "../App";

export type Filters = {
  home: { minM2: number; maxM2: number; bedrooms: number };
  auto: { minKm: number; maxKm: number; yearFrom: number; yearTo: number };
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

interface Props {
  selectedTypes?: InsuranceType[];
  filters: Filters;
  onChange: (next: Filters) => void;
  onReset?: () => void;
}

export default function QuoteFilters({ selectedTypes, filters, onChange, onReset }: Props) {
  const active = (t: InsuranceType) => selectedTypes?.includes(t);

  return (
    <div className="space-y-4">
      {/* HOME */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Home</h3>
            {!active("home") && <span className="text-xs text-muted-foreground">Disabled</span>}
          </div>
          <fieldset disabled={!active("home")} className="grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Min m²</span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.home.minM2}
                  onChange={(e) => onChange({ ...filters, home: { ...filters.home, minM2: +e.target.value || 0 } })}
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Max m²</span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.home.maxM2}
                  onChange={(e) => onChange({ ...filters, home: { ...filters.home, maxM2: +e.target.value || 0 } })}
                />
              </label>
            </div>
            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">Bedrooms</span>
              <input
                type="number"
                min={0}
                className="w-full rounded-xl border px-3 py-2"
                value={filters.home.bedrooms}
                onChange={(e) => onChange({ ...filters, home: { ...filters.home, bedrooms: +e.target.value || 0 } })}
              />
            </label>
          </fieldset>
        </CardContent>
      </Card>

      {/* AUTO */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Auto</h3>
            {!active("auto") && <span className="text-xs text-muted-foreground">Disabled</span>}
          </div>
          <fieldset disabled={!active("auto")} className="grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Min km</span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.minKm}
                  onChange={(e) => onChange({ ...filters, auto: { ...filters.auto, minKm: +e.target.value || 0 } })}
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Max km</span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.maxKm}
                  onChange={(e) => onChange({ ...filters, auto: { ...filters.auto, maxKm: +e.target.value || 0 } })}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Year from</span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.yearFrom}
                  onChange={(e) => onChange({ ...filters, auto: { ...filters.auto, yearFrom: +e.target.value || 0 } })}
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Year to</span>
                <input
                  type="number"
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.auto.yearTo}
                  onChange={(e) => onChange({ ...filters, auto: { ...filters.auto, yearTo: +e.target.value || 0 } })}
                />
              </label>
            </div>
          </fieldset>
        </CardContent>
      </Card>

      {/* TRAVEL */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Travel</h3>
            {!active("travel") && <span className="text-xs text-muted-foreground">Disabled</span>}
          </div>
          <fieldset disabled={!active("travel")} className="grid gap-3">
            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">Trip length</span>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={filters.travel.daysBucket}
                onChange={(e) =>
                  onChange({ ...filters, travel: { ...filters.travel, daysBucket: e.target.value as any } })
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
                <span className="block text-muted-foreground mb-1">Travelers</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.travel.travelers}
                  onChange={(e) =>
                    onChange({ ...filters, travel: { ...filters.travel, travelers: +e.target.value || 1 } })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Region</span>
                <select
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.travel.region}
                  onChange={(e) =>
                    onChange({ ...filters, travel: { ...filters.travel, region: e.target.value as any } })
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
                  onChange={(e) => onChange({ ...filters, travel: { ...filters.travel, sports: e.target.checked } })}
                />
                <span>Adventure / winter sports</span>
              </label>
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.travel.needCancellation}
                  onChange={(e) =>
                    onChange({ ...filters, travel: { ...filters.travel, needCancellation: e.target.checked } })
                  }
                />
                <span>Trip cancellation</span>
              </label>
            </div>

            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">Baggage min (€)</span>
              <input
                type="number"
                min={0}
                step={100}
                className="w-full rounded-xl border px-3 py-2"
                value={filters.travel.baggageMin}
                onChange={(e) =>
                  onChange({ ...filters, travel: { ...filters.travel, baggageMin: +e.target.value || 0 } })
                }
              />
            </label>

            <label className="text-sm flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.travel.needPreExisting}
                onChange={(e) =>
                  onChange({ ...filters, travel: { ...filters.travel, needPreExisting: e.target.checked } })
                }
              />
              <span>Cover pre-existing conditions</span>
            </label>
          </fieldset>
        </CardContent>
      </Card>

      {/* HEALTH */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Health</h3>
            {!active("health") && <span className="text-xs text-muted-foreground">Disabled</span>}
          </div>
          <fieldset disabled={!active("health")} className="grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Age</span>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.health.age}
                  onChange={(e) =>
                    onChange({ ...filters, health: { ...filters.health, age: +e.target.value || 0 } })
                  }
                />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground mb-1">Members</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  className="w-full rounded-xl border px-3 py-2"
                  value={filters.health.members}
                  onChange={(e) =>
                    onChange({ ...filters, health: { ...filters.health, members: +e.target.value || 1 } })
                  }
                />
              </label>
            </div>

            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">Tier</span>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={filters.health.tier}
                onChange={(e) =>
                  onChange({ ...filters, health: { ...filters.health, tier: e.target.value as any } })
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
                    onChange({ ...filters, health: { ...filters.health, dental: e.target.checked } })
                  }
                />
                <span>Dental</span>
              </label>
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.health.maternity}
                  onChange={(e) =>
                    onChange({ ...filters, health: { ...filters.health, maternity: e.target.checked } })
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
                  onChange({ ...filters, health: { ...filters.health, foreignTreatment: e.target.checked } })
                }
              />
              <span>Treatment abroad</span>
            </label>

            <label className="text-sm">
              <span className="block text-muted-foreground mb-1">Max deductible (€)</span>
              <input
                type="number"
                min={0}
                step={50}
                className="w-full rounded-xl border px-3 py-2"
                value={filters.health.maxDeductible}
                onChange={(e) =>
                  onChange({ ...filters, health: { ...filters.health, maxDeductible: +e.target.value || 0 } })
                }
              />
            </label>
          </fieldset>

          {onReset && (
            <div className="mt-4">
              <Button variant="outline" className="w-full" onClick={onReset}>
                Reset filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
