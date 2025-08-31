import React from "react";
import { HeartPulse } from "lucide-react";

export default function HealthInsurancePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <HeartPulse className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">Health Insurance</h1>
      </div>
      <p className="text-muted-foreground mb-6">
        Medical coverage and wellness benefits tailored to your needs.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-sm">
        <li>Prescription, preventive care, specialist visits</li>
        <li>Flexible deductibles & out-of-pocket maximums</li>
        <li>Family and individual plans</li>
      </ul>
    </div>
  );
}
