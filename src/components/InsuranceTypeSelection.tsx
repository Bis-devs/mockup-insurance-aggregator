import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Car, Home, Plane, ShieldCheck } from "lucide-react";
import { InsuranceType } from "../App";

interface InsuranceTypeSelectionProps {
  onSubmit: (types: InsuranceType[]) => void;
}

const insuranceTypes = [
  {
    type: "auto" as InsuranceType,
    name: "Auto Insurance",
    description:
      "Protect your vehicle and get roadside assistance",
    icon: Car,
    popular: false,
  },
  {
    type: "home" as InsuranceType,
    name: "Home Insurance",
    description:
      "Comprehensive coverage for your home and belongings",
    icon: Home,
    popular: false,
  },
  {
    type: "travel" as InsuranceType,
    name: "Travel Insurance",
    description:
      "Financial protection for your vacations and trips",
    icon: Plane,
    popular: true,
  },
  {
    type: "health" as InsuranceType,
    name: "Health Insurance",
    description: "Medical coverage and wellness benefits",
    icon: ShieldCheck,
    popular: false,
  },
];

export function InsuranceTypeSelection({
  onSubmit,
}: InsuranceTypeSelectionProps) {
  const [selectedTypes, setSelectedTypes] = useState<
    InsuranceType[]
  >([]);

  const handleTypeToggle = (
    type: InsuranceType,
    checked: boolean,
  ) => {
    if (checked) {
      setSelectedTypes((prev) => [...prev, type]);
    } else {
      setSelectedTypes((prev) =>
        prev.filter((t) => t !== type),
      );
    }
  };

  const handleSubmit = () => {
    onSubmit(selectedTypes);
  };

  return (
    <section className="py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-medium mb-4">
            What type of insurance do you need?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Select one or more insurance types. Choose multiple
            types to unlock exclusive bundle discounts and
            streamlined coverage from top providers.
          </p>
        </div>

        {/* Insurance Type Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {insuranceTypes.map((insurance) => {
            const isSelected = selectedTypes.includes(
              insurance.type,
            );
            const Icon = insurance.icon;

            return (
              <Card
                key={insurance.type}
                className={`relative cursor-pointer transition-all duration-200 hover:shadow-md h-80 ${
                  isSelected
                    ? "ring-2 ring-primary shadow-lg"
                    : ""
                }`}
                onClick={() =>
                  handleTypeToggle(insurance.type, !isSelected)
                }
              >
                <CardContent className="p-6 h-full flex flex-col">
                  {insurance.popular && (
                    <div className="absolute -top-2 left-4">
                      <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                        Popular
                      </span>
                    </div>
                  )}

                  <div className="text-center flex flex-col h-full">
                    {/* Header with checkbox */}
                    <div className="flex items-center justify-between mb-6">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          handleTypeToggle(
                            insurance.type,
                            checked as boolean,
                          )
                        }
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1" />
                    </div>

                    {/* Large Centered Icon at top */}
                    <div className="flex justify-center mb-6">
                      <div className="w-20 h-20 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Icon className="h-10 w-10 text-primary" />
                      </div>
                    </div>

                    {/* Title and Description below icon */}
                    <div className="flex-1">
                      <h3 className="font-medium mb-2">
                        {insurance.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {insurance.description}
                      </p>

                      {/* Feature List */}
                      <div className="space-y-1 text-xs text-muted-foreground text-left">
                        {insurance.type === "auto" && (
                          <>
                            <div>
                              • Liability & collision coverage
                            </div>
                            <div>• Roadside assistance</div>
                            <div>• Rental car coverage</div>
                          </>
                        )}
                        {insurance.type === "home" && (
                          <>
                            <div>
                              • Dwelling & personal property
                            </div>
                            <div>• Liability protection</div>
                            <div>
                              • Natural disaster coverage
                            </div>
                          </>
                        )}
                        {insurance.type === "travel" && (
                          <>
                            <div>
                              • Trip cancellation and delay
                            </div>
                            <div>
                              • Emergency medical services
                            </div>
                            <div>• Lost baggage protection</div>
                          </>
                        )}
                        {insurance.type === "health" && (
                          <>
                            <div>
                              • Medical & prescription coverage
                            </div>
                            <div>• Preventive care</div>
                            <div>• Specialist visits</div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bundle Savings Notice */}
        {selectedTypes.length >= 2 && (
          <Card className="mb-8 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <ShieldCheck className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-green-800 mb-1">
                    Bundle Discount Available!
                  </h3>
                  <p className="text-sm text-green-700">
                    You've selected {selectedTypes.length}{" "}
                    insurance types. Bundle them together to
                    save up to 25% on your total premium with
                    multi-policy discounts from top providers.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Selected Types Summary */}
        {selectedTypes.length > 0 && (
          <div className="mb-8">
            <h3 className="font-medium mb-4">
              Selected Insurance Types ({selectedTypes.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedTypes.map((type) => {
                const insurance = insuranceTypes.find(
                  (i) => i.type === type,
                )!;
                return (
                  <div
                    key={type}
                    className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-2 rounded-lg"
                  >
                    <insurance.icon className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {insurance.name}
                    </span>
                    <button
                      onClick={() =>
                        handleTypeToggle(type, false)
                      }
                      className="ml-1 hover:bg-primary/20 rounded-full p-0.5"
                    >
                      <span className="text-xs">×</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Continue Button */}
        <div className="text-center">
          <Button
            onClick={handleSubmit}
            disabled={selectedTypes.length === 0}
            className="px-8"
          >
            Continue with {selectedTypes.length}{" "}
            {selectedTypes.length === 1 ? "Type" : "Types"}
          </Button>
        </div>
      </div>
    </section>
  );
}