import React from "react";
import { Car } from "lucide-react";

export default function AutoInsurancePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <Car className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">Auto Insurance</h1>
      </div>
      <p className="text-muted-foreground mb-6">
        Protect your vehicle with liability, collision, and comprehensive coverage.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-sm">
        <li>Liability: 25/50/25 to 250/500/250</li>
        <li>Collision & Comprehensive options</li>
        <li>Roadside assistance, rental car add-ons</li>
      </ul>
    </div>
  );
}
