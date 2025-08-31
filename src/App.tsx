import React, { useState } from "react";
import SignInPage from "./components/SignInPage";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";
import { InsuranceTypeSelection } from "./components/InsuranceTypeSelection";
import { BasicInfoForm } from "./components/BasicInfoForm";
import { PackageResults } from "./components/PackageResults";
import AccountPage from "./components/AccountPage";
import AboutUsPage from "./components/AboutUsPage";
import ContactPage from "./components/ContactPage";
import AutoInsurancePage from "./components/AutoInsurancePage";
import HomeInsurancePage from "./components/HomeInsurancePage";
import TravelInsurancePage from "./components/TravelInsurancePage";
import HealthInsurancePage from "./components/HealthInsurancePage";
import InsuranceGuidePage from "./components/InsuranceGuidePage";
import BundleSavingsPage from "./components/BundleSavingsPage";
import FAQPage from "./components/FAQPage";
import PrivacyPage from "./components/PrivacyPage";
import TermsPage from "./components/TermsPage";
import {
  TrendingUp,
  Package,
  ChevronDown,
  Phone,
  Mail,
  User,
  Shield,
} from "lucide-react";

export type InsuranceType =
  | "auto"
  | "home"
  | "travel"
  | "health";

export interface BasicFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  zipCode: string;
  age: string;
  gender: string;
  maritalStatus: string;
}

export interface InsurancePackage {
  id: string;
  name: string;
  provider: string;
  logo: string;
  types: InsuranceType[];
  monthlyPremium: number;
  annualPremium: number;
  savings: number;
  rating: number;
  features: string[];
  individual_premiums: Record<InsuranceType, number>;
}

export interface IndividualQuote {
  id: string;
  type: InsuranceType;
  provider: string;
  logo: string;
  monthlyPremium: number;
  annualPremium: number;
  rating: number;
  features: string[];
}

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Left Side - Account Actions */}
              <div className="flex items-center gap-6">
                <Link
                  to="/account"
                  className="hidden md:flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <User className="h-4 w-4" />
                  Account
                </Link>
                <a
                  href="#"
                  className="hidden md:flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Link
                    to="/signin"
                    className="hidden md:flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                  >
                    Sign In
                  </Link>
                </a>
              </div>

              {/* Center Navigation */}
              <nav className="hidden lg:flex items-center gap-8">
                <Link
                  to="/"
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Home
                </Link>
                <a
                  href="#"
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  <Link
                    to="/aboutus"
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    About Us
                  </Link>
                </a>
                <a
                  href="#"
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  <Link
                    to="/contact"
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Contact
                  </Link>
                </a>
              </nav>

              {/* Right Side - Language Switcher */}
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 text-sm">
                  <button className="text-muted-foreground hover:text-foreground">
                    EN
                  </button>
                  <span className="text-muted-foreground">
                    |
                  </span>
                  <button className="text-muted-foreground hover:text-foreground">
                    SLO
                  </button>
                </div>

                {/* Mobile Menu Button */}
                <button className="lg:hidden p-2">
                  <div className="w-5 h-4 flex flex-col justify-between">
                    <span className="w-full h-0.5 bg-muted-foreground"></span>
                    <span className="w-full h-0.5 bg-muted-foreground"></span>
                    <span className="w-full h-0.5 bg-muted-foreground"></span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<HomeFlow />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/aboutus" element={<AboutUsPage />} />
          <Route
            path="/insurance/auto"
            element={<AutoInsurancePage />}
          />
          <Route
            path="/insurance/home"
            element={<HomeInsurancePage />}
          />
          <Route
            path="/insurance/travel"
            element={<TravelInsurancePage />}
          />
          <Route
            path="/insurance/health"
            element={<HealthInsurancePage />}
          />

          <Route
            path="/resources/guide"
            element={<InsuranceGuidePage />}
          />
          <Route
            path="/resources/bundles"
            element={<BundleSavingsPage />}
          />
          <Route path="/faq" element={<FAQPage />} />

          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </div>
    </HashRouter>
  );
}

/* ---------------- Home (your existing flow) ---------------- */

function HomeFlow() {
  const [currentStep, setCurrentStep] = useState<
    "types" | "form" | "results"
  >("types");
  const [selectedTypes, setSelectedTypes] = useState<
    InsuranceType[]
  >([]);
  const [formData, setFormData] =
    useState<BasicFormData | null>(null);

  const handleTypesSubmit = (types: InsuranceType[]) => {
    setSelectedTypes(types);
    setCurrentStep("form");
  };

  const handleFormSubmit = (data: BasicFormData) => {
    setFormData(data);
    setCurrentStep("results");
  };

  const handleBackToTypes = () => setCurrentStep("types");
  const handleBackToForm = () => setCurrentStep("form");

  return (
    <>
      {/* Progress Indicator */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <div className="flex items-center space-x-8">
              <div
                className={`flex items-center gap-2 ${currentStep === "types" ? "text-primary" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    currentStep === "types"
                      ? "bg-primary text-white"
                      : selectedTypes.length > 0
                        ? "bg-green-500 text-white"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  1
                </div>
                <span className="text-sm font-medium">
                  Select Insurance Types
                </span>
              </div>

              <div
                className={`flex items-center gap-2 ${currentStep === "form" ? "text-primary" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    currentStep === "form"
                      ? "bg-primary text-white"
                      : formData
                        ? "bg-green-500 text-white"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  2
                </div>
                <span className="text-sm font-medium">
                  Basic Information
                </span>
              </div>

              <div
                className={`flex items-center gap-2 ${currentStep === "results" ? "text-primary" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    currentStep === "results"
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  3
                </div>
                <span className="text-sm font-medium">
                  Compare Quotes
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {currentStep === "types" && (
        <>
          {/* Hero Section */}
          <section className="bg-gradient-to-br from-primary/5 to-primary/10 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="text-3xl md:text-4xl font-medium text-primary mb-4">
                Find the Best Insurance Rates
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Select the types of insurance you need and get
                personalized quotes from top providers. Bundle
                multiple types to save even more.
              </p>

              <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium">
                    Multiple Types
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Auto, Home, Travel & Health
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium">
                    Bundle Packages
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Save with multi-policy discounts
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium">Save Money</h3>
                  <p className="text-sm text-muted-foreground">
                    Up to 25% off with bundles
                  </p>
                </div>
              </div>
            </div>
          </section>

          <InsuranceTypeSelection
            onSubmit={handleTypesSubmit}
          />
        </>
      )}

      {currentStep === "form" && (
        <BasicInfoForm
          selectedTypes={selectedTypes}
          onSubmit={handleFormSubmit}
          onBack={handleBackToTypes}
        />
      )}

      {currentStep === "results" && (
        <PackageResults
          selectedTypes={selectedTypes}
          formData={formData!}
          onBack={handleBackToForm}
        />
      )}

      {/* Footer */}
      <footer className="bg-muted/30 border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-4 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-6 w-6 text-primary" />
                <span className="font-medium text-primary">
                  InsureCompare
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your trusted partner for finding the best
                insurance rates and packages.
              </p>
            </div>

            <div>
              <h4 className="font-medium mb-3">
                Insurance Types
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    to="/insurance/auto"
                    className="hover:text-foreground"
                  >
                    Auto Insurance
                  </Link>
                </li>
                <li>
                  <Link
                    to="/insurance/home"
                    className="hover:text-foreground"
                  >
                    Home Insurance
                  </Link>
                </li>
                <li>
                  <Link
                    to="/insurance/travel"
                    className="hover:text-foreground"
                  >
                    Travel Insurance
                  </Link>
                </li>
                <li>
                  <Link
                    to="/insurance/health"
                    className="hover:text-foreground"
                  >
                    Health Insurance
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    to="/resources/guide"
                    className="hover:text-foreground"
                  >
                    Insurance Guide
                  </Link>
                </li>
                <li>
                  <Link
                    to="/resources/bundles"
                    className="hover:text-foreground"
                  >
                    Bundle Savings
                  </Link>
                </li>
                <li>
                  <Link
                    to="/faq"
                    className="hover:text-foreground"
                  >
                    FAQ
                  </Link>
                </li>
                {/* Removed: Coverage Calculator */}
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    to="/about"
                    className="hover:text-foreground"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="hover:text-foreground"
                  >
                    Contact
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="hover:text-foreground"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="hover:text-foreground"
                  >
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-6 pt-6 text-center text-sm text-muted-foreground">
            © 2025 InsureCompare. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}