'use client';

import { useId, useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

interface VehicleInquiryFormProps {
  vehicleId?: string;
  vehicleSlug?: string;
  vehicleTitle?: string;
  stockNumber?: string;
  defaultInquiryType?: 'general' | 'test-drive' | 'carfax' | 'financing' | 'trade-in';
}

export function VehicleInquiryForm({
  vehicleId,
  vehicleSlug,
  vehicleTitle,
  stockNumber,
  defaultInquiryType = 'test-drive',
}: VehicleInquiryFormProps) {
  const formId = useId();
  const [inquiryType, setInquiryType] = useState(defaultInquiryType);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(
    vehicleTitle
      ? `Hi Saif Canada Auto team, I'm interested in the ${vehicleTitle} (Stock #${stockNumber || 'N/A'}). Please let me know availability and next steps.`
      : ''
  );
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId,
          vehicleSlug,
          vehicleTitle,
          stockNumber,
          inquiryType,
          fullName,
          email,
          phone,
          message,
          website,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error || 'Could not submit your inquiry. Please call us directly.'
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Network error submitting inquiry. Please call +1 (778) 892-2660.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-emerald-500/35 bg-emerald-950/60 p-6 text-emerald-100"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-white">
              Inquiry Received — Thank You
            </h3>
            <p className="text-sm text-emerald-200">
              Our Surrey showroom team has received your request and will contact
              you shortly during business hours (Mon–Fri 9:00 AM – 6:00 PM, Sun by
              appointment).
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setMessage('');
              }}
              className="mt-2 inline-flex min-h-9 items-center rounded-md border border-emerald-400/40 bg-emerald-900/50 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-900"
            >
              Send another inquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${formId}-heading`}
      className="space-y-4 rounded-xl border border-white/10 bg-[#121215] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
      noValidate
    >
      <div>
        <h3
          id={`${formId}-heading`}
          className="font-display text-lg font-bold text-white"
        >
          {vehicleTitle ? 'Inquire About This Vehicle' : 'Schedule a Viewing or Inquiry'}
        </h3>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Book a Surrey test drive, request a CarFax report, or arrange a Sunday
          appointment.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {/* Honeypot spam protection hidden from assistive tech */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Leave blank</label>
        <input
          id={`${formId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-type`}
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-200"
        >
          Inquiry Type
        </label>
        <select
          id={`${formId}-type`}
          name="inquiryType"
          value={inquiryType}
          onChange={(e) =>
            setInquiryType(
              e.target.value as
                | 'general'
                | 'test-drive'
                | 'carfax'
                | 'financing'
                | 'trade-in'
            )
          }
          className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-white transition-colors focus:border-[#C4161C]"
        >
          <option value="test-drive">Schedule a Test Drive / Viewing</option>
          <option value="carfax">Request CarFax Canada Report</option>
          <option value="financing">Financing &amp; Payment Options</option>
          <option value="trade-in">Trade-In Appraisal</option>
          <option value="general">General Question</option>
        </select>
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-name`}
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-200"
        >
          Full name <span aria-hidden="true" className="text-[#E01A22]">*</span>
        </label>
        <input
          id={`${formId}-name`}
          name="fullName"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          enterKeyHint="next"
          placeholder="Your full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-white placeholder:text-zinc-400 transition-colors focus:border-[#C4161C]"
        />
        <p className="field-error-msg">Error: Please enter your full name.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor={`${formId}-email`}
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-200"
          >
            Email <span aria-hidden="true" className="text-[#E01A22]">*</span>
          </label>
          <p id={`${formId}-email-hint`} className="text-xs text-[#A1A1AA]">
            Format: name@example.com
          </p>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="name@example.com"
            aria-describedby={`${formId}-email-hint`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-white placeholder:text-zinc-400 transition-colors focus:border-[#C4161C]"
          />
          <p className="field-error-msg">Error: Enter a valid email address.</p>
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`${formId}-phone`}
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-200"
          >
            Phone <span aria-hidden="true" className="text-[#E01A22]">*</span>
          </label>
          <p id={`${formId}-phone-hint`} className="text-xs text-[#A1A1AA]">
            e.g. (604) 555-0199
          </p>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            required
            minLength={7}
            autoComplete="tel"
            enterKeyHint="next"
            placeholder="(604) 555-0199"
            aria-describedby={`${formId}-phone-hint`}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-white placeholder:text-zinc-400 transition-colors focus:border-[#C4161C]"
          />
          <p className="field-error-msg">Error: Enter a valid phone number.</p>
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-message`}
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-200"
        >
          Message <span aria-hidden="true" className="text-[#E01A22]">*</span>
        </label>
        <textarea
          id={`${formId}-message`}
          name="message"
          rows={4}
          required
          minLength={10}
          placeholder="Tell us what vehicle or viewing time you are interested in..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-white placeholder:text-zinc-400 transition-colors focus:border-[#C4161C]"
        />
        <p className="field-error-msg">
          Error: Please include at least 10 characters in your message.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#C4161C] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#E01A22] disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? 'Sending Inquiry…' : 'Send Dealership Inquiry'}</span>
      </button>
    </form>
  );
}
