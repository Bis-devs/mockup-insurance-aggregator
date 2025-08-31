import React from "react";
import { BookOpen } from "lucide-react";

export default function InsuranceGuidePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">
          Insurance Guide
        </h1>
      </div>
      <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
        <li>Select your insurance types</li>
        <li>Provide basic information for accurate pricing</li>
        <li>Compare monthly vs annual premiums and features</li>
        <li>Bundle to unlock extra savings</li>
      </ol>
    </div>
  );
}