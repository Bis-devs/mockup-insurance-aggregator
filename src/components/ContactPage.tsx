// components/ContactPage.tsx
import React, { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: hook into backend/email service
    setTimeout(() => {
      setLoading(false);
      setName("");
      setEmail("");
      setTopic("General");
      setMessage("");
      alert("Message sent (demo). Replace with real handler.");
    }, 600);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 to-primary/10 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-primary">
            Contact Us
          </h1>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            Questions about quotes, bundles, or your account?
            We’re here to help.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-8 md:grid-cols-5">
        {/* Info */}
        <aside className="md:col-span-2 space-y-4">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="font-medium mb-3">
              Contact information
            </h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4" />{" "}
                support@insurecompare.app
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> +386 70 000 000
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Ljubljana,
                Slovenia
              </p>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              Mon–Fri, 09:00–17:00 (CET)
            </div>
          </div>
        </aside>

        {/* Form */}
        <div className="md:col-span-3">
          <form
            onSubmit={submit}
            className="rounded-2xl border bg-white p-6 shadow-sm space-y-4"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-sm">Name</span>
                <input
                  className="mt-1 w-full rounded-xl border px-3 py-2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm">Email</span>
                <input
                  type="email"
                  className="mt-1 w-full rounded-xl border px-3 py-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm">Topic</span>
              <select
                className="mt-1 w-full rounded-xl border px-3 py-2"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option>General</option>
                <option>Quotes & Pricing</option>
                <option>Account & Billing</option>
                <option>Partnerships</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm">Message</span>
              <textarea
                className="mt-1 w-full rounded-xl border px-3 py-2 min-h-[120px]"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-black text-white px-4 py-2"
            >
              <Send className="w-4 h-4" />
              {loading ? "Sending..." : "Send message"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}