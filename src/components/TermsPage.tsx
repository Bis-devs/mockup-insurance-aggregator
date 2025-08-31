import React from "react";
import { FileText } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">Terms of Service</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        These demo terms explain that all content is for illustrative purposes only.
      </p>
    </div>
  );
}
