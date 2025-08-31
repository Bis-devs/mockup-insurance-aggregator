import React from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Star, Shield, Phone, Globe } from "lucide-react";
import { Quote } from "../App";

interface QuoteCardProps {
  quote: Quote;
  onSelect: (selected: boolean) => void;
  isSelected: boolean;
}

export function QuoteCard({
  quote,
  onSelect,
  isSelected,
}: QuoteCardProps) {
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

  return (
    <Card
      className={`transition-all duration-200 ${isSelected ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Compare toggle */}
            <label className="flex items-center gap-2 text-xs select-none">
              <Checkbox
                checked={isSelected}
                onCheckedChange={(v) => onSelect(Boolean(v))}
                aria-label="Select this offer to compare"
                className="mt-0.5"
              />
              <span className="text-muted-foreground">
                Compare
              </span>
            </label>

            {/* Provider block */}
            <div className="flex items-center gap-3">
              <span className="text-2xl">{quote.logo}</span>
              <div>
                <h3 className="font-medium text-lg">
                  {quote.provider}
                </h3>
                <div className="flex items-center gap-1">
                  {renderStars(quote.rating)}
                  <span className="text-sm text-muted-foreground ml-1">
                    {quote.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {quote.discount && (
            <Badge
              variant="secondary"
              className="bg-green-100 text-green-700"
            >
              {quote.discount}
            </Badge>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Pricing */}
          <div className="md:col-span-1">
            <div className="text-center p-4 bg-muted/20 rounded-lg">
              <div className="text-3xl font-medium text-primary mb-1">
                ${quote.monthlyPremium}
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                per month
              </div>
              <div className="text-sm text-muted-foreground">
                ${quote.annualPremium} annually
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Button className="w-full">Get This Quote</Button>
              <Button variant="outline" className="w-full">
                <Phone className="w-4 h-4 mr-2" />
                Call Now
              </Button>
            </div>
          </div>

          {/* Coverage Details */}
          <div className="md:col-span-1">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Coverage Details
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Liability:
                </span>
                <span>{quote.coverage.liability}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Collision:
                </span>
                <span>{quote.coverage.collision}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Comprehensive:
                </span>
                <span>{quote.coverage.comprehensive}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Deductible:
                </span>
                <span>${quote.coverage.deductible}</span>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="md:col-span-1">
            <h4 className="font-medium mb-3">Key Features</h4>
            <div className="space-y-2">
              {quote.features
                .slice(0, 4)
                .map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm"
                  >
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    <span>{feature}</span>
                  </div>
                ))}
              {quote.features.length > 4 && (
                <div className="text-sm text-muted-foreground">
                  +{quote.features.length - 4} more features
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Globe className="w-4 h-4" />
              Available in your area
            </span>
            <span>A.M. Best Rating: A+</span>
          </div>
          <Button variant="link" className="h-auto p-0 text-sm">
            View Details →
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}