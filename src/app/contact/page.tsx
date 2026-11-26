"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomSelect } from "@/components/ui/custom-select";
import { useStates } from "@/hooks/queries/useStates";
import { INDIAN_STATES } from "@/constants/indianStates";
import { toast } from "@/store/useToastStore";

const VISIT_TIME_OPTIONS = [
  { label: "This Weekend (Saturday)", value: "This Weekend (Saturday)" },
  { label: "This Weekend (Sunday)", value: "This Weekend (Sunday)" },
  { label: "Within 2-3 Days", value: "Within 2-3 Days" },
  { label: "Virtual Video Tour First", value: "Virtual Video Tour First" },
];

export default function ContactPage() {
  const { data: fetchedStates = [] } = useStates();
  const statesList = fetchedStates.length > 0 ? fetchedStates : INDIAN_STATES;
  const stateOptions = statesList.map((s) => ({
    label: s.name,
    value: s.name,
  }));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredState, setPreferredState] = useState("Delhi NCR");
  const [visitTime, setVisitTime] = useState("This Weekend (Saturday)");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const advisorEmail =
    process.env.NEXT_PUBLIC_ADVISOR_EMAIL || "info5.bigfeatherstech@gmail.com";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${advisorEmail}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email: email || "Not provided",
          phone,
          preferredState,
          preferredVisitTime: visitTime,
          message: message || "Interested in booking a site visit / property consultation.",
          _subject: `New Contact Us / Site Visit Request from ${name}`,
          _template: "table",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to send");
      }

      setSubmitted(true);
      toast.success("Message sent!", `Your details were sent to ${advisorEmail}`);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      toast.error("Could not send message", "Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold">Contact Us &amp; Book Visit</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-primary bg-blue-50 px-3 py-1 rounded-full mb-2">
                UrbanNest Advisory
              </span>
              <h1 className="text-2xl sm:text-4xl font-heading font-extrabold text-slate-900 tracking-tight">
                Contact Us &amp; Book a Site Visit
              </h1>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Have a question about a property or want to schedule a guided tour? Send us your details and our advisor will get back to you.
              </p>
            </div>

            <Button asChild variant="outline" size="sm" className="gap-2 shrink-0 self-start md:self-auto">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact Info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
              <h2 className="font-heading font-extrabold text-lg text-slate-900 border-b border-slate-100 pb-3">
                Get in Touch
              </h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Toll-Free Helpline
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      1800-420-6378
                    </p>
                    <p className="text-xs text-slate-500">Mon - Sun: 9:00 AM - 9:00 PM</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Email Advisory
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 break-all">
                      {advisorEmail}
                    </p>
                    <p className="text-xs text-slate-500">Average response time: 2 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Headquarters
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      Cyber City, DLF Phase 2, Gurugram
                    </p>
                    <p className="text-xs text-slate-500">Serving all 36 States &amp; UTs across India</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Site Visit Hours
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      Daily 10:00 AM - 7:00 PM
                    </p>
                    <p className="text-xs text-slate-500">In-person &amp; live video tours available</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-medium">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>100% RERA-Verified Listings &amp; Zero-Spam Guarantee</span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
              {submitted ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="font-heading text-2xl font-extrabold text-slate-900">
                    Thank You! Your Request is Sent.
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md">
                    Your inquiry has been emailed directly to{" "}
                    <strong className="text-slate-900">{advisorEmail}</strong>. Our advisor will reach out to you shortly.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="border-b border-slate-100 pb-3 mb-2">
                    <h2 className="font-heading font-extrabold text-lg sm:text-xl text-slate-900">
                      Send Us a Message
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Fill out the form below and it will be delivered directly to our team.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aditya Sharma"
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <Input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Preferred State / UT
                      </label>
                      <CustomSelect
                        options={stateOptions}
                        value={preferredState}
                        onChange={(val) => setPreferredState(String(val))}
                        placeholder="Select State"
                        className="h-11 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Preferred Site Visit Time
                    </label>
                    <CustomSelect
                      options={VISIT_TIME_OPTIONS}
                      value={visitTime}
                      onChange={(val) => setVisitTime(String(val))}
                      className="h-11 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Message / Property Requirements{" "}
                      <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what kind of property, BHK, budget, or locality you are looking for..."
                      className="flex w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={sending}
                    className="w-full h-12 font-bold text-sm gap-2 bg-primary hover:bg-primary-hover text-white rounded-xl"
                  >
                    <Send className="h-4 w-4" />
                    <span>{sending ? "Sending Message..." : "Submit & Book Visit"}</span>
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
