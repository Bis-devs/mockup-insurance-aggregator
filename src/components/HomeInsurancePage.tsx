import React from "react";
import { Plane } from "lucide-react";

export default function TravelInsurancePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <Plane className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">
          Travel Insurance
        </h1>
      </div>
      <p className="text-muted-foreground mb-6">
        Financial protection for trips: cancellations, delays,
        and emergencies.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-sm">
        <li>Trip cancellation & delay</li>
        <li>Emergency medical & evacuation</li>
        <li>Lost baggage protection</li>
      </ul>
    </div>
  );
}