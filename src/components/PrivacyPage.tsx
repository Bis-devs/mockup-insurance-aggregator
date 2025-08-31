import React from "react";
import { Lock } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-4">
        <Lock className="w-5 h-5 text-primary" />
        <h1 className="text-2xl font-semibold">Privacy Policy</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        This is a demo privacy policy for the mock app. Replace with your real policy before launch.
      </p>
    </div>
  );
}
