import React, { useState } from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  ArrowLeft,
  Car,
  Home,
  Plane,
  ShieldCheck,
} from "lucide-react";
import { BasicFormData, InsuranceType } from "../App";

interface BasicInfoFormProps {
  selectedTypes: InsuranceType[];
  onSubmit: (data: BasicFormData) => void;
  onBack: () => void;
}

const typeIcons = {
  auto: Car,
  home: Home,
  travel: Plane,
  health: ShieldCheck,
};

const typeNames = {
  auto: "Auto Insurance",
  home: "Home Insurance",
  travel: "Travel Insurance",
  health: "Health Insurance",
};

export function BasicInfoForm({
  selectedTypes,
  onSubmit,
  onBack,
}: BasicInfoFormProps) {
  const [formData, setFormData] = useState<BasicFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    zipCode: "",
    age: "",
    gender: "",
    maritalStatus: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const updateField = (
    field: keyof BasicFormData,
    value: string,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid =
    formData.firstName &&
    formData.lastName &&
    formData.email &&
    formData.zipCode &&
    formData.age &&
    formData.gender;

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Insurance Types
        </Button>

        {/* Selected Types Summary */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <h3 className="font-medium mb-4">
              Selected Insurance Types
            </h3>
            <div className="flex flex-wrap gap-3">
              {selectedTypes.map((type) => {
                const Icon = typeIcons[type];
                return (
                  <div
                    key={type}
                    className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-2 rounded-lg"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {typeNames[type]}
                    </span>
                  </div>
                );
              })}
            </div>
            {selectedTypes.length >= 2 && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700">
                  🎉 You're eligible for bundle discounts! Save
                  up to 25% by combining multiple insurance
                  types.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Tell us a bit about yourself to get personalized
              quotes from top insurance providers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="font-medium mb-4">
                  Personal Details
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) =>
                        updateField("firstName", e.target.value)
                      }
                      placeholder="John"
                      className="bg-input-background"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) =>
                        updateField("lastName", e.target.value)
                      }
                      placeholder="Doe"
                      className="bg-input-background"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        updateField("email", e.target.value)
                      }
                      placeholder="john.doe@example.com"
                      className="bg-input-background"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        updateField("phone", e.target.value)
                      }
                      placeholder="(555) 123-4567"
                      className="bg-input-background"
                    />
                  </div>
                </div>
              </div>

              {/* Location & Demographics */}
              <div>
                <h3 className="font-medium mb-4">
                  Location & Demographics
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) =>
                        updateField("zipCode", e.target.value)
                      }
                      placeholder="12345"
                      maxLength={5}
                      className="bg-input-background"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Select
                      value={formData.age}
                      onValueChange={(value) =>
                        updateField("age", value)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select age range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="18-24">
                          18-24
                        </SelectItem>
                        <SelectItem value="25-34">
                          25-34
                        </SelectItem>
                        <SelectItem value="35-44">
                          35-44
                        </SelectItem>
                        <SelectItem value="45-54">
                          45-54
                        </SelectItem>
                        <SelectItem value="55-64">
                          55-64
                        </SelectItem>
                        <SelectItem value="65+">65+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) =>
                        updateField("gender", value)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">
                          Male
                        </SelectItem>
                        <SelectItem value="female">
                          Female
                        </SelectItem>
                        <SelectItem value="other">
                          Other
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maritalStatus">
                      Marital Status
                    </Label>
                    <Select
                      value={formData.maritalStatus}
                      onValueChange={(value) =>
                        updateField("maritalStatus", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">
                          Single
                        </SelectItem>
                        <SelectItem value="married">
                          Married
                        </SelectItem>
                        <SelectItem value="divorced">
                          Divorced
                        </SelectItem>
                        <SelectItem value="widowed">
                          Widowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Additional Info Notice */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-medium mb-2">
                  What happens next?
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>
                    • We'll search quotes from top insurance
                    providers
                  </li>
                  <li>
                    • Compare individual policies and bundle
                    packages
                  </li>
                  <li>
                    • Show you potential savings and coverage
                    options
                  </li>
                  <li>
                    • Connect you directly with providers for
                    final quotes
                  </li>
                </ul>
              </div>

              <Button
                type="submit"
                className="w-full md:w-auto px-8"
                disabled={!isFormValid}
              >
                Get My Quotes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}