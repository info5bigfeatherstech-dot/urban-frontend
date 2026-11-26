"use client";

import React, { useState } from "react";
import { useUiStore } from "@/store/useUiStore";
import { toast } from "@/store/useToastStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Shield } from "lucide-react";

export function ContactModal() {
  const { contactModalProject, closeContactModal } = useUiStore();
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [visitTime, setVisitTime] = useState("This Weekend (Saturday)");
  const [message, setMessage] = useState("");

  const advisorEmail =
    process.env.NEXT_PUBLIC_ADVISOR_EMAIL || "info5.bigfeatherstech@gmail.com";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);

    const subject = `Property Visit / Inquiry: ${
      contactModalProject?.name || "UrbanNest Property"
    }`;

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
          preferredVisitTime: visitTime,
          property: contactModalProject?.name || "Free Property Consultation",
          builderOrOwner: contactModalProject?.builderName || "UrbanNest Advisory",
          message: message || "Please contact me regarding this property.",
          _subject: subject,
          _template: "table",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to send inquiry");
      }

      setSubmitted(true);
      toast.success("Inquiry sent!", `Your details were sent to ${advisorEmail}`);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");

      setTimeout(() => {
        setSubmitted(false);
        closeContactModal();
      }, 1800);
    } catch {
      toast.error("Could not send form", "Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={!!contactModalProject}
      onOpenChange={(open) => !open && closeContactModal()}
    >
      <DialogContent className="sm:max-w-[440px] p-6">
        <DialogHeader className="space-y-1.5">
          <DialogTitle className="text-xl font-bold">
            Book a Site Visit / Contact
          </DialogTitle>
          <DialogDescription className="text-xs">
            Directly connect with{" "}
            <strong className="text-ink">
              {contactModalProject?.builderName || "UrbanNest Advisory"}
            </strong>{" "}
            for{" "}
            <strong className="text-primary font-semibold">
              {contactModalProject?.name || "Free Property Consultation"}
            </strong>
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h4 className="font-heading text-lg font-bold text-ink">
              Inquiry Sent Successfully!
            </h4>
            <p className="text-xs text-muted max-w-xs">
              Your details have been emailed to {advisorEmail}. Our advisor will reach out shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Your Name</label>
              <Input
                placeholder="Aditya Sharma"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">
                  Phone Number
                </label>
                <Input
                  placeholder="+91 98765 43210"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">
                Preferred Site Visit Time
              </label>
              <select
                value={visitTime}
                onChange={(e) => setVisitTime(e.target.value)}
                className="flex h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option>This Weekend (Saturday)</option>
                <option>This Weekend (Sunday)</option>
                <option>Within 2-3 Days</option>
                <option>Virtual Video Tour First</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">
                Message (Optional)
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any specific requirements or questions..."
                className="flex w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <Button
              type="submit"
              variant="accent"
              disabled={sending}
              className="w-full h-11 font-bold"
            >
              {sending ? "Sending..." : "Submit & Book Visit"}
            </Button>

            <div className="flex items-center gap-1.5 text-[11px] text-muted pt-1 justify-center">
              <Shield className="h-3.5 w-3.5 text-primary" />
              <span>Zero-Spam Assurance: Sent directly to our property advisor</span>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
