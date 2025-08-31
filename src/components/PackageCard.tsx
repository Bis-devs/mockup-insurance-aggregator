import React from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, Car, Home, Plane, ShieldCheck, Package } from 'lucide-react';
import { InsurancePackage } from '../App';

interface PackageCardProps {
  package: InsurancePackage;
}

const typeIcons = {
  auto: Car,
  home: Home,
  travel: Plane,
  health: ShieldCheck
};

const typeNames = {
  auto: 'Auto',
  home: 'Home',
  travel: 'Travel',
  health: 'Health'
};

export function PackageCard({ package: pkg }: PackageCardProps) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) 
            ? 'text-yellow-400 fill-yellow-400' 
            : i < rating 
            ? 'text-yellow-400 fill-yellow-400/50' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const savingsPercentage = Math.round((pkg.savings / (pkg.monthlyPremium + pkg.savings)) * 100);

  return (
    <Card className="transition-all duration-200 hover:shadow-lg border border-green-200">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl">{pkg.logo}</span>
                <h3 className="font-medium text-lg">{pkg.name}</h3>
              </div>
              <div className="flex items-center gap-1">
                {renderStars(pkg.rating)}
                <span className="text-sm text-muted-foreground ml-1">
                  {pkg.rating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
          
          <Badge className="bg-green-500 text-white">
            Save ${pkg.savings}/mo ({savingsPercentage}% off)
          </Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Pricing */}
          <div className="lg:col-span-1">
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-3xl font-medium text-green-600 mb-1">
                ${pkg.monthlyPremium}
              </div>
              <div className="text-sm text-green-700 mb-2">per month (bundled)</div>
              <div className="text-xs text-muted-foreground line-through mb-2">
                ${pkg.monthlyPremium + pkg.savings} individual
              </div>
              <div className="text-sm text-green-600 font-medium">
                Save ${pkg.savings}/month
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Button className="w-full bg-green-600 hover:bg-green-700">Get This Package</Button>
              <Button variant="outline" className="w-full">Call for Details</Button>
            </div>
          </div>

          {/* Included Coverage */}
          <div className="lg:col-span-1">
            <h4 className="font-medium mb-3">Included Coverage</h4>
            <div className="space-y-3">
              {pkg.types.map(type => {
                const Icon = typeIcons[type];
                const premium = pkg.individual_premiums[type];
                return (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{typeNames[type]} Insurance</span>
                    </div>
                    <span className="text-sm text-muted-foreground">${premium}/mo</span>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-4 pt-3 border-t">
              <div className="flex justify-between font-medium">
                <span>Bundle Total:</span>
                <span className="text-green-600">${pkg.monthlyPremium}/mo</span>
              </div>
            </div>
          </div>

          {/* Package Features */}
          <div className="lg:col-span-1">
            <h4 className="font-medium mb-3">Package Benefits</h4>
            <div className="space-y-2">
              {pkg.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm">
                <div className="font-medium text-blue-800 mb-1">Why bundle?</div>
                <div className="text-blue-700">
                  • One provider for all needs<br/>
                  • Simplified billing & claims<br/>
                  • Loyalty rewards & discounts
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 pt-4 border-t flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>A.M. Best Rating: A+</span>
            <span>Available in your area</span>
            <span>{pkg.types.length} policies included</span>
          </div>
          <Button variant="link" className="h-auto p-0 text-sm">
            View Package Details →
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}