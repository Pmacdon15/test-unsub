"use client";

import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { type EmailFormState, sendSesEmailAction } from "@/actions";

export default function Home() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<EmailFormState | null>(null);

  // Initialize TanStack Form
  const form = useForm({
    defaultValues: {
      sender: "newsletter@yourdomain.com",
      recipient: "",
      subject: "Exciting New Product Updates!",
      body: "Hi there!\n\nWe are super thrilled to share our latest product updates with you. This week, we launched three major performance enhancements and a brand-new dashboard layout.\n\nLet us know what you think!\n\nBest,\nThe Development Team",
      method: "custom" as "automated" | "custom",
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      setResult(null);

      try {
        const formData = new FormData();
        formData.append("sender", value.sender);
        formData.append("recipient", value.recipient);
        formData.append("subject", value.subject);
        formData.append("body", value.body);
        formData.append("method", value.method);

        const actionResult = await sendSesEmailAction(null, formData);
        setResult(actionResult);
      } catch (err) {
        const error = err as Error;
        setResult({
          success: false,
          message:
            error.message || "An unexpected error occurred during submission.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8 dark:bg-zinc-950 font-sans transition-colors duration-300">
      <div className="mx-auto max-w-4xl">
        {/* Header Section */}
        <div className="text-center mb-10">
          <span className="px-3 py-1 rounded-full text-xs font-semibold tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800">
            AWS SES & TanStack Form
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
            SES Unsubscribe Form
          </h1>
          <p className="mt-3 max-w-xl mx-auto text-base text-zinc-500 dark:text-zinc-400">
            Easily construct and send Amazon SES transactional or marketing
            emails with automated, RFC-compliant unsubscribe options.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Form (8 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">
              Create Newsletter Email
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit();
              }}
              className="space-y-6"
            >
              {/* Sender Email Field */}
              {/* Sender Email Field */}
              <form.Field
                name="sender"
                validators={{
                  onChange: ({ value }) =>
                    !value ? "Sender is required." : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <label
                      htmlFor="sender-input"
                      className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
                    >
                      Sender Email Address (SES Verified)
                    </label>
                    <input
                      id="sender-input"
                      type="email"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="sender@yourdomain.com"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-all"
                    />
                    {field.state.meta.errors && (
                      <p className="mt-1.5 text-xs text-red-500 font-medium">
                        {field.state.meta.errors.join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>

              {/* Recipient Email Field */}
              <form.Field
                name="recipient"
                validators={{
                  onChange: ({ value }) => {
                    if (!value) return "Recipient is required.";
                    if (!/\S+@\S+\.\S+/.test(value))
                      return "Invalid email address.";
                    return undefined;
                  },
                }}
              >
                {(field) => (
                  <div>
                    <label
                      htmlFor="recipient-input"
                      className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
                    >
                      Recipient Email Address
                    </label>
                    <input
                      id="recipient-input"
                      type="email"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="recipient@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-all"
                    />
                    {field.state.meta.errors && (
                      <p className="mt-1.5 text-xs text-red-500 font-medium">
                        {field.state.meta.errors.join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>

              {/* Method Switcher Radio Cards */}
              <form.Field name="method">
                {(field) => (
                  <div>
                    <span className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                      Unsubscribe Delivery Method
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Custom Headers Option */}
                      <label
                        className={`flex flex-col p-4 rounded-2xl border cursor-pointer transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/30 ${
                          field.state.value === "custom"
                            ? "border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/10"
                            : "border-zinc-200 dark:border-zinc-800 bg-transparent"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">
                            Custom RFC-8058
                          </span>
                          <input
                            type="radio"
                            name="method"
                            value="custom"
                            checked={field.state.value === "custom"}
                            onChange={() => field.handleChange("custom")}
                            className="text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800"
                          />
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">
                          Injects standard One-Click HTTP POST unsubscribe
                          headers into our Next.js backend.
                        </span>
                      </label>

                      {/* Automated SES Option */}
                      <label
                        className={`flex flex-col p-4 rounded-2xl border cursor-pointer transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/30 ${
                          field.state.value === "automated"
                            ? "border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/10"
                            : "border-zinc-200 dark:border-zinc-800 bg-transparent"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">
                            SES Contact List
                          </span>
                          <input
                            type="radio"
                            name="method"
                            value="automated"
                            checked={field.state.value === "automated"}
                            onChange={() => field.handleChange("automated")}
                            className="text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800"
                          />
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">
                          Uses built-in AWS contact lists. AWS automatically
                          handles suppression of opt-outs.
                        </span>
                      </label>
                    </div>
                  </div>
                )}
              </form.Field>

              {/* Subject Field */}
              <form.Field
                name="subject"
                validators={{
                  onChange: ({ value }) =>
                    !value ? "Subject is required." : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <label
                      htmlFor="subject-input"
                      className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
                    >
                      Email Subject
                    </label>
                    <input
                      id="subject-input"
                      type="text"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Enter subject"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-all"
                    />
                    {field.state.meta.errors && (
                      <p className="mt-1.5 text-xs text-red-500 font-medium">
                        {field.state.meta.errors.join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>

              {/* Body Content Field */}
              <form.Field
                name="body"
                validators={{
                  onChange: ({ value }) =>
                    !value ? "Body content is required." : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <label
                      htmlFor="body-input"
                      className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
                    >
                      Email Body (Plain Text / HTML converter)
                    </label>
                    <textarea
                      id="body-input"
                      rows={6}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Write your email content..."
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900 placeholder-zinc-400 font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-all"
                    />
                    {field.state.meta.errors && (
                      <p className="mt-1.5 text-xs text-red-500 font-medium">
                        {field.state.meta.errors.join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-white font-bold bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-55 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <title>Loading</title>
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Executing Send Request...
                  </>
                ) : (
                  "Send Email with Unsubscribe Link"
                )}
              </button>
            </form>
          </div>

          {/* Results & Inspection Details (5 cols) */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            {/* Info Box */}
            <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
                Developer Mode Notice
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                If you do not have active AWS SES credentials configured in your
                environment, this application runs in a **Simulated Mode**.
                <br />
                <br />
                The action constructs the exact SES v2 payload, sets the
                unsubscribe mechanisms, and reports it back for your inspection.
              </p>
            </div>

            {/* Response Output Display */}
            {result && (
              <div
                className={`border rounded-3xl p-6 shadow-md transition-all duration-300 ${
                  result.success
                    ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/10 dark:border-emerald-900"
                    : "bg-red-50/50 border-red-200 dark:bg-red-950/10 dark:border-red-900"
                }`}
              >
                <h3
                  className={`text-base font-bold flex items-center gap-2 ${
                    result.success
                      ? "text-emerald-800 dark:text-emerald-400"
                      : "text-red-800 dark:text-red-400"
                  }`}
                >
                  {result.success ? (
                    <>
                      <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                      Success Response
                    </>
                  ) : (
                    <>
                      <span className="flex h-2.5 w-2.5 rounded-full bg-red-500"></span>
                      Error Response
                    </>
                  )}
                </h3>

                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 font-medium">
                  {result.message}
                </p>

                {result.simulated && (
                  <span className="mt-3 inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
                    Simulation Output
                  </span>
                )}

                {/* SES Payload Inspector */}
                {!!result.payload && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                      SES Request Payload
                    </h4>
                    <pre className="bg-zinc-950 text-zinc-300 p-4 rounded-xl text-[11px] font-mono overflow-x-auto max-h-[300px] border border-zinc-800 shadow-inner">
                      {JSON.stringify(result.payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* Quick Links Section */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm mb-3">
                Live Unsubscribe Links
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 leading-normal">
                You can test how your dynamic GET and POST unsubscribe end
                points respond in your current browser session:
              </p>
              <div className="space-y-3">
                <a
                  href="/unsubscribe?recipient_id=dGVzdEByZWNpcGllbnQuY29t"
                  target="_blank"
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:border-indigo-500 bg-zinc-50/50 dark:bg-zinc-950/30 hover:bg-white text-xs font-medium text-zinc-800 dark:text-zinc-300 transition-all group"
                  rel="noopener"
                >
                  <span>1. Click manual unsub page (GET)</span>
                  <span className="text-indigo-500 group-hover:translate-x-1 transition-transform">
                    &rarr;
                  </span>
                </a>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await fetch(
                        "/api/unsubscribe?recipient_id=dGVzdEByZWNpcGllbnQuY29t",
                        {
                          method: "POST",
                        },
                      );
                      const text = await res.text();
                      alert(
                        `HTTP POST to /api/unsubscribe responded: \nStatus: ${res.status}\nBody: ${text}`,
                      );
                    } catch (err) {
                      const error = err as Error;
                      alert(`Error testing POST: ${error.message}`);
                    }
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:border-indigo-500 bg-zinc-50/50 dark:bg-zinc-950/30 hover:bg-white text-xs font-medium text-zinc-800 dark:text-zinc-300 transition-all text-left group"
                >
                  <span>2. Trigger one-click unsub (POST)</span>
                  <span className="text-indigo-500 group-hover:translate-x-1 transition-transform">
                    &rarr;
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
