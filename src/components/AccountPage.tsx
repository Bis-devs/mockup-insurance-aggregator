// components/AccountPage.tsx
import React, { useState } from "react";
import {
  Shield,
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  Lock,
  Bell,
} from "lucide-react";
import type { BasicFormData } from "../App"; // reuse your existing type

type Preferences = {
  emailNotifications: boolean;
  smsNotifications: boolean;
  currency: "EUR" | "USD" | "MKD";
  language: "en" | "mk" | "sl";
};

type SavedQuote = {
  id: string;
  packageName: string;
  provider: string;
  monthlyPremium: number;
  createdAt: string; // ISO
};

const sectionClass =
  "rounded-2xl shadow p-6 bg-white border border-gray-100";

export default function AccountPage() {
  // Example initial data – swap with real data or props when you hook to backend
  const [profile, setProfile] = useState<BasicFormData>({
    firstName: "Bisera",
    lastName: "Angelovska",
    email: "bisera@angelovska.com",
    phone: "+386 69 000 000",
    zipCode: "1000",
    age: "28",
    gender: "female",
    maritalStatus: "single",
  });

  const [address, setAddress] = useState({
    street: "Rojceva 24",
    city: "Ljubljana",
    country: "Slovenia",
  });

  const [prefs, setPrefs] = useState<Preferences>({
    emailNotifications: true,
    smsNotifications: false,
    currency: "EUR",
    language: "en",
  });

  const [saved, setSaved] = useState<SavedQuote[]>([
    {
      id: "Q-10234",
      packageName: "Family Protection",
      provider: "SafeShield",
      monthlyPremium: 24.9,
      createdAt: "2025-08-20T09:30:00Z",
    },
    {
      id: "Q-10212",
      packageName: "Smart Auto Plus",
      provider: "DriveSure",
      monthlyPremium: 18.5,
      createdAt: "2025-08-18T14:10:00Z",
    },
  ]);

  /** ---------------- Reminder state + helpers ---------------- */
  // Map of quoteId -> ISO datetime string
  const [reminders, setReminders] = useState<
    Record<string, string>
  >({});
  // Which quote's reminder editor is open
  const [remindOpenFor, setRemindOpenFor] = useState<
    string | null
  >(null);
  // Temp form values while editing
  const [remindForm, setRemindForm] = useState<{
    date: string;
    time: string;
  }>({
    date: "",
    time: "",
  });

  // Default reminder = 3 days from now at 09:00
  function openReminderEditor(quoteId: string) {
    const now = new Date();
    const defaultDate = new Date(
      now.getTime() + 3 * 24 * 60 * 60 * 1000,
    );
    const y = defaultDate.getFullYear();
    const m = String(defaultDate.getMonth() + 1).padStart(
      2,
      "0",
    );
    const d = String(defaultDate.getDate()).padStart(2, "0");
    setRemindForm({
      date: `${y}-${m}-${d}`,
      time: "09:00",
    });
    setRemindOpenFor(quoteId);
  }

  function saveReminder(quoteId: string) {
    if (!remindForm.date || !remindForm.time) {
      alert("Please pick a date and time for the reminder.");
      return;
    }
    // Compose local datetime -> ISO
    const local = new Date(
      `${remindForm.date}T${remindForm.time}:00`,
    );
    if (isNaN(local.getTime())) {
      alert("Invalid date/time.");
      return;
    }
    const iso = local.toISOString();
    setReminders((prev) => ({ ...prev, [quoteId]: iso }));
    setRemindOpenFor(null);
    alert(
      "Reminder saved! (You can also add it to your calendar.)",
    );
  }

  function formatWhen(iso: string) {
    try {
      const dt = new Date(iso);
      return dt.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  // Download a .ics file (works with Google/Apple/Outlook calendars)
  function downloadICS(quote: SavedQuote, iso: string) {
    const start = new Date(iso);
    const end = new Date(start.getTime() + 30 * 60 * 1000); // +30 minutes

    const toICSDate = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z$/, "Z");

    const uid = `${quote.id}-${Date.now()}@insurecompare.local`;
    const summary = `Reminder: Follow up on ${quote.packageName} – ${quote.provider}`;
    const description = `Monthly premium: €${quote.monthlyPremium.toFixed(
      2,
    )}/mo\nQuote ID: ${quote.id}`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//InsureCompare//Reminder//EN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${toICSDate(new Date())}`,
      `DTSTART:${toICSDate(start)}`,
      `DTEND:${toICSDate(end)}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reminder-${quote.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /** ---------------- Save handlers (unchanged) ---------------- */
  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    // TODO: persist
    alert("Profile saved");
  }

  function saveSecurity(e: React.FormEvent) {
    e.preventDefault();
    alert("Password updated");
  }

  function savePrefs(e: React.FormEvent) {
    e.preventDefault();
    alert("Preferences saved");
  }

  /** ---------------- UI ---------------- */
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Account</h1>
          <p className="text-sm text-gray-500">
            Manage your profile, security, notifications, and
            saved quotes.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 rounded-full border px-4 py-2">
          <Shield className="w-4 h-4" />
          <span className="text-sm">Secure</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile & Address (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <section className={sectionClass}>
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5" />
              <h2 className="text-lg font-medium">Profile</h2>
            </div>
            <form
              onSubmit={saveProfile}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  First name
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  value={profile.firstName}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      firstName: e.target.value,
                    })
                  }
                />
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  Last name
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  value={profile.lastName}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      lastName: e.target.value,
                    })
                  }
                />
              </label>

              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  Email
                </span>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    className="mt-1 w-full rounded-xl border pl-9 pr-3 py-2"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        email: e.target.value,
                      })
                    }
                  />
                </div>
              </label>

              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  Phone
                </span>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    className="mt-1 w-full rounded-xl border pl-9 pr-3 py-2"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        phone: e.target.value,
                      })
                    }
                  />
                </div>
              </label>

              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  ZIP code
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  value={profile.zipCode}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      zipCode: e.target.value,
                    })
                  }
                />
              </label>

              <div className="flex items-center justify-end md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-black text-white px-4 py-2"
                >
                  <Save className="w-4 h-4" />
                  Save profile
                </button>
              </div>
            </form>
          </section>

          <section className={sectionClass}>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5" />
              <h2 className="text-lg font-medium">Address</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  Street
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  value={address.street}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      street: e.target.value,
                    })
                  }
                />
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  City
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  value={address.city}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      city: e.target.value,
                    })
                  }
                />
              </label>
              <label className="flex flex-col md:col-span-2">
                <span className="text-sm text-gray-600">
                  Country
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  value={address.country}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      country: e.target.value,
                    })
                  }
                />
              </label>
            </div>
          </section>
        </div>

        {/* Security & Preferences (1 col) */}
        <div className="space-y-6">
          <section className={sectionClass}>
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-5 h-5" />
              <h2 className="text-lg font-medium">Security</h2>
            </div>
            <form onSubmit={saveSecurity} className="space-y-3">
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  Current password
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  type="password"
                />
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  New password
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  type="password"
                />
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600">
                  Confirm new password
                </span>
                <input
                  className="mt-1 rounded-xl border px-3 py-2"
                  type="password"
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-black text-white px-4 py-2"
              >
                Update password
              </button>
            </form>
          </section>

          <section className={sectionClass}>
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5" />
              <h2 className="text-lg font-medium">
                Preferences
              </h2>
            </div>
            <form onSubmit={savePrefs} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  Email notifications
                </span>
                <input
                  type="checkbox"
                  checked={prefs.emailNotifications}
                  onChange={(e) =>
                    setPrefs({
                      ...prefs,
                      emailNotifications: e.target.checked,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  SMS notifications
                </span>
                <input
                  type="checkbox"
                  checked={prefs.smsNotifications}
                  onChange={(e) =>
                    setPrefs({
                      ...prefs,
                      smsNotifications: e.target.checked,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col">
                  <span className="text-sm text-gray-600">
                    Currency
                  </span>
                  <select
                    className="mt-1 rounded-xl border px-3 py-2"
                    value={prefs.currency}
                    onChange={(e) =>
                      setPrefs({
                        ...prefs,
                        currency: e.target
                          .value as Preferences["currency"],
                      })
                    }
                  >
                    <option value="EUR">EUR</option>
                    <option value="USD">USD</option>
                    <option value="MKD">MKD</option>
                  </select>
                </label>
                <label className="flex flex-col">
                  <span className="text-sm text-gray-600">
                    Language
                  </span>
                  <select
                    className="mt-1 rounded-xl border px-3 py-2"
                    value={prefs.language}
                    onChange={(e) =>
                      setPrefs({
                        ...prefs,
                        language: e.target
                          .value as Preferences["language"],
                      })
                    }
                  >
                    <option value="en">English</option>
                    <option value="mk">Македонски</option>
                    <option value="sl">Slovenščina</option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-black text-white px-4 py-2"
              >
                Save preferences
              </button>
            </form>
          </section>
        </div>
      </div>

      {/* Saved quotes */}
      <section className={sectionClass}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">Saved quotes</h2>
          <span className="text-sm text-gray-500">
            {saved.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {saved.map((q) => {
            const reminderISO = reminders[q.id];
            const isOpen = remindOpenFor === q.id;

            return (
              <div
                key={q.id}
                className="rounded-xl border p-4 flex flex-col gap-3 overflow-hidden"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {q.packageName}
                    </div>
                    <div className="text-sm text-gray-500 truncate">
                      {q.provider}
                    </div>
                    <div className="text-sm mt-1">
                      €{q.monthlyPremium.toFixed(2)}/mo
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="text-xs text-gray-500">
                      Saved{" "}
                      {new Date(
                        q.createdAt,
                      ).toLocaleDateString()}
                    </div>

                    {/* Reminder button */}
                    <button
                      type="button"
                      onClick={() =>
                        isOpen
                          ? setRemindOpenFor(null)
                          : openReminderEditor(q.id)
                      }
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 hover:bg-gray-50"
                      title="Set reminder"
                    >
                      <Bell className="w-4 h-4" />
                      Reminder
                    </button>

                    {/* If reminder is set, show when */}
                    {reminderISO && (
                      <div className="text-xs text-green-600 text-right">
                        Reminds: {formatWhen(reminderISO)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline reminder editor */}
                {isOpen && (
                  <div className="mt-1 rounded-lg border bg-gray-50 p-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <label className="text-sm">
                        <span className="block text-gray-600 mb-1">
                          Date
                        </span>
                        <input
                          type="date"
                          className="w-full rounded-lg border px-3 py-2"
                          value={remindForm.date}
                          onChange={(e) =>
                            setRemindForm({
                              ...remindForm,
                              date: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="text-sm">
                        <span className="block text-gray-600 mb-1">
                          Time
                        </span>
                        <input
                          type="time"
                          className="w-full rounded-lg border px-3 py-2"
                          value={remindForm.time}
                          onChange={(e) =>
                            setRemindForm({
                              ...remindForm,
                              time: e.target.value,
                            })
                          }
                        />
                      </label>

                      {/* Actions: stack on small, row on md+ */}
                      <div className="flex flex-col md:flex-row md:items-end gap-2">
                        <button
                          type="button"
                          className="md:flex-1 rounded-lg bg-black text-white px-3 py-2"
                          onClick={() => saveReminder(q.id)}
                        >
                          Save
                        </button>

                        {remindForm.date && remindForm.time && (
                          <button
                            type="button"
                            className="md:flex-1 rounded-lg border px-3 py-2"
                            onClick={() =>
                              downloadICS(
                                q,
                                new Date(
                                  `${remindForm.date}T${remindForm.time}:00`,
                                ).toISOString(),
                              )
                            }
                          >
                            Add to calendar
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Tip: “Add .ics” downloads a calendar file
                      you can import into Google/Apple/Outlook.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}