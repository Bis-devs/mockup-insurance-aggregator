import React from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, Car, Home, Plane, ShieldCheck, Phone } from 'lucide-react';
import { IndividualQuote } from '../App';

interface IndividualQuoteCardProps {
  quote: IndividualQuote;
  isLowestPrice: boolean;
}

const typeIcons = {
  auto: Car,
  home: Home,
  travel: Plane,
  health: ShieldCheck
};

const typeNames = {
  auto: 'Auto Insurance',
  home: 'Home Insurance',
  travel: 'Travel Insurance',
  health: 'Health Insurance'
};

export function IndividualQuoteCard({ quote, isLowestPrice }: IndividualQuoteCardProps) {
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

  const Icon = typeIcons[quote.type];

  return (
    <Card className={`transition-all duration-200 hover:shadow-md ${
      isLowestPrice ? 'ring-2 ring-blue-500 shadow-lg' : ''
    }`}>
      <CardContent className="p-6">
        {isLowestPrice && (
          <Badge className="absolute -top-2 left-4 bg-blue-500 text-white">
            Best Price
          </Badge>
        )}
        
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{quote.logo}</span>
              <div>
                <h3 className="font-medium">{quote.provider}</h3>
                <div className="flex items-center gap-1">
                  {renderStars(quote.rating)}
                  <span className="text-sm text-muted-foreground ml-1">
                    {quote.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Pricing */}
          <div className="md:col-span-1">
            <div className="text-center p-4 bg-muted/20 rounded-lg">
              <div className="text-2xl font-medium text-primary mb-1">
                ${quote.monthlyPremium}
              </div>
              <div className="text-sm text-muted-foreground mb-2">per month</div>
              <div className="text-sm text-muted-foreground">
                ${quote.annualPremium} annually
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Button className="w-full">Get Quote</Button>
              <Button variant="outline" className="w-full">
                <Phone className="w-4 h-4 mr-2" />
                Call Now
              </Button>
            </div>
          </div>

          {/* Coverage Type */}
          <div className="md:col-span-1">
            <h4 className="font-medium mb-3">Coverage Type</h4>
            <div className="flex items-center gap-2 mb-4">
              <Icon className="h-5 w-5 text-primary" />
              <span className="font-medium">{typeNames[quote.type]}</span>
            </div>
            
            {/* Type-specific details */}
            <div className="space-y-2 text-sm text-muted-foreground">
              {quote.type === 'auto' && (
                <>
                  <div>• Liability coverage included</div>
                  <div>• Collision & comprehensive</div>
                  <div>• Roadside assistance</div>
                  <div>• Rental car coverage</div>
                </>
              )}
              {quote.type === 'home' && (
                <>
                  <div>• Dwelling protection</div>
                  <div>• Personal property coverage</div>
                  <div>• Liability protection</div>
                  <div>• Additional living expenses</div>
                </>
              )}
              {quote.type === 'travel' && (
                <>
                  <div>• Term life coverage</div>
                  <div>• Beneficiary protection</div>
                  <div>• Optional riders available</div>
                  <div>• Accelerated benefits</div>
                </>
              )}
              {quote.type === 'health' && (
                <>
                  <div>• Medical & prescription</div>
                  <div>• Preventive care covered</div>
                  <div>• Specialist visits</div>
                  <div>• Emergency care</div>
                </>
              )}

            </div>
          </div>

          {/* Features */}
          <div className="md:col-span-1">
            <h4 className="font-medium mb-3">Key Features</h4>
            <div className="space-y-2">
              {quote.features.slice(0, 5).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  <span>{feature}</span>
                </div>
              ))}
              {quote.features.length > 5 && (
                <div className="text-sm text-muted-foreground">
                  +{quote.features.length - 5} more features
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>A.M. Best Rating: A+</span>
            <span>Available in your area</span>
          </div>
          <Button variant="link" className="h-auto p-0 text-sm">
            View Details →
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}