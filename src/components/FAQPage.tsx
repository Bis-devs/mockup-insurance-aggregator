import React from "react";
import { HelpCircle } from "lucide-react";

export default function FAQPage() {
  const faqs = [
    { q: "How are quotes calculated?", a: "We use your inputs and provider multipliers to generate estimates." },
    { q: "Can I bundle policies?", a: "Yes—select multiple types and we’ll show bundle savings where available." },
    { q: "Are these real providers?", a: "This is a mockup. Names/logos are placeholders for demo purposes." },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-6">
        <HelpCircle className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">FAQ</h1>
      </div>
      <div className="space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="rounded-xl border bg-white p-4">
            <div className="font-medium">{f.q}</div>
            <div className="text-sm text-muted-foreground mt-1">{f.a}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
