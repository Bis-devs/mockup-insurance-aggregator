import React from "react";
import { Percent } from "lucide-react";

export default function BundleSavingsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <Percent className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">Bundle Savings</h1>
      </div>
      <p className="text-muted-foreground">
        Combine auto, home, travel, and health to capture multi-policy discounts—often
        5–25% depending on the provider and coverage levels.
      </p>
    </div>
  );
}
