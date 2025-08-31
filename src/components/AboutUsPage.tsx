// components/AboutPage.tsx
import React from "react";
import { Shield, TrendingUp, Package, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 to-primary/10 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-primary">About InsureCompare</h1>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            We make it simple to compare insurance across providers, find bundle savings,
            and choose coverage with confidence.
          </p>
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border bg-white p-6 shadow-sm text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h3 className="mt-3 font-medium">Trusted Coverage</h3>
          <p className="text-sm text-muted-foreground mt-1">
            We surface offers from reputable providers only.
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-6 shadow-sm text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <Package className="w-6 h-6 text-primary" />
          </div>
          <h3 className="mt-3 font-medium">Bundle & Save</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Combine auto, home, travel, and health for multi-policy discounts.
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-6 shadow-sm text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <h3 className="mt-3 font-medium">Data-driven</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Transparent comparisons help you pick the best value.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <h2 className="text-xl font-semibold mb-4">How it works</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {["Select insurance types", "Fill basic information", "Compare quotes & choose"].map(
            (step, i) => (
              <li key={i} className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                  {i + 1}
                </div>
                <p className="mt-3 font-medium">{step}</p>
              </li>
            )
          )}
        </ol>
      </section>

      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Our mission</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 text-primary" />
              Empower people to make confident insurance decisions.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 text-primary" />
              Bring transparency to pricing, features, and exclusions.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 text-primary" />
              Save users time with side-by-side comparisons.
            </li>
          </ul>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-black text-white px-4 py-2"
            >
              Get quotes
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
