import React from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import {
  ArrowLeft,
  Star,
  Shield,
  Check,
  X,
} from "lucide-react";
import { Quote, QuoteFormData } from "../App";

interface QuoteComparisonProps {
  quotes: Quote[];
  onBack: () => void;
  formData: QuoteFormData;
}

export function QuoteComparison({
  quotes,
  onBack,
  formData,
}: QuoteComparisonProps) {
  const bestPrice = Math.min(
    ...quotes.map((q) => q.monthlyPremium),
  );
  const bestRating = Math.max(...quotes.map((q) => q.rating));

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? "text-yellow-400 fill-yellow-400"
            : i < rating
              ? "text-yellow-400 fill-yellow-400/50"
              : "text-gray-300"
        }`}
      />
    ));
  };

  const allFeatures = [
    ...new Set(quotes.flatMap((q) => q.features)),
  ];

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quotes
          </Button>

          <div>
            <h2 className="text-2xl font-medium">
              Compare Insurance Quotes
            </h2>
            <p className="text-muted-foreground mt-1">
              Side-by-side comparison of {quotes.length}{" "}
              selected quotes
            </p>
          </div>
        </div>

        {/* Comparison Table */}
        <Card>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-4 px-4 w-48">
                      <div className="font-medium">
                        Insurance Provider
                      </div>
                    </th>
                    {quotes.map((quote) => (
                      <th
                        key={quote.id}
                        className="text-center py-4 px-4 min-w-60"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">
                              {quote.logo}
                            </span>
                            <span className="font-medium">
                              {quote.provider}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {renderStars(quote.rating)}
                            <span className="text-sm text-muted-foreground ml-1">
                              {quote.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {/* Pricing */}
                  <tr className="border-b">
                    <td className="py-4 px-4 font-medium">
                      Monthly Premium
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-4 px-4 text-center"
                      >
                        <div className="flex flex-col items-center">
                          <div
                            className={`text-2xl font-medium ${
                              quote.monthlyPremium === bestPrice
                                ? "text-green-600"
                                : "text-primary"
                            }`}
                          >
                            ${quote.monthlyPremium}
                          </div>
                          {quote.monthlyPremium ===
                            bestPrice && (
                            <Badge
                              variant="secondary"
                              className="mt-1 bg-green-100 text-green-700"
                            >
                              Best Price
                            </Badge>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b bg-muted/20">
                    <td className="py-4 px-4 font-medium">
                      Annual Premium
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-4 px-4 text-center"
                      >
                        <span className="text-lg">
                          ${quote.annualPremium}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Coverage */}
                  <tr className="border-b">
                    <td className="py-4 px-4 font-medium">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        Liability Coverage
                      </div>
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-4 px-4 text-center"
                      >
                        {quote.coverage.liability}
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b bg-muted/20">
                    <td className="py-4 px-4 font-medium">
                      Deductible
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-4 px-4 text-center"
                      >
                        ${quote.coverage.deductible}
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b">
                    <td className="py-4 px-4 font-medium">
                      Collision Coverage
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-4 px-4 text-center"
                      >
                        <Check className="w-5 h-5 text-green-500 mx-auto" />
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b bg-muted/20">
                    <td className="py-4 px-4 font-medium">
                      Comprehensive Coverage
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-4 px-4 text-center"
                      >
                        <Check className="w-5 h-5 text-green-500 mx-auto" />
                      </td>
                    ))}
                  </tr>

                  {/* Features */}
                  {allFeatures.map((feature, index) => (
                    <tr
                      key={feature}
                      className={`border-b ${index % 2 === 0 ? "bg-muted/20" : ""}`}
                    >
                      <td className="py-3 px-4 text-sm">
                        {feature}
                      </td>
                      {quotes.map((quote) => (
                        <td
                          key={quote.id}
                          className="py-3 px-4 text-center"
                        >
                          {quote.features.includes(feature) ? (
                            <Check className="w-4 h-4 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-gray-400 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}

                  {/* Actions */}
                  <tr>
                    <td className="py-6 px-4 font-medium">
                      Get Quote
                    </td>
                    {quotes.map((quote) => (
                      <td
                        key={quote.id}
                        className="py-6 px-4 text-center"
                      >
                        <div className="space-y-2">
                          <Button className="w-full">
                            Select {quote.provider}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                          >
                            Call Now
                          </Button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Comparison Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Best Value</h4>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  {(() => {
                    const bestValueQuote = quotes.find(
                      (q) => q.monthlyPremium === bestPrice,
                    );
                    return bestValueQuote ? (
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {bestValueQuote.logo}
                        </span>
                        <div>
                          <div className="font-medium">
                            {bestValueQuote.provider}
                          </div>
                          <div className="text-sm text-green-600">
                            ${bestValueQuote.monthlyPremium}
                            /month
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">
                  Highest Rated
                </h4>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  {(() => {
                    const bestRatedQuote = quotes.find(
                      (q) => q.rating === bestRating,
                    );
                    return bestRatedQuote ? (
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {bestRatedQuote.logo}
                        </span>
                        <div>
                          <div className="font-medium">
                            {bestRatedQuote.provider}
                          </div>
                          <div className="flex items-center gap-1">
                            {renderStars(bestRatedQuote.rating)}
                            <span className="text-sm text-blue-600 ml-1">
                              {bestRatedQuote.rating.toFixed(1)}{" "}
                              rating
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}