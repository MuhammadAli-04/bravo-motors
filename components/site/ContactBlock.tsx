import { formatPhone, telLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { IconMail, IconPhone } from "@/components/ui/icons";
import { Field, LeadForm } from "./LeadForm";

type Dealer = Settings["dealer"];

/** Phone and email, each a link that starts the conversation. */
export function ContactMethods({ dealer }: { dealer: Dealer }) {
  const rows = [
    { icon: IconPhone, label: "Call", value: formatPhone(dealer.phone), href: telLink(dealer.phone) },
    ...(dealer.email ? [{ icon: IconMail, label: "Email", value: dealer.email, href: `mailto:${dealer.email}` }] : []),
  ];
  return (
    <ul className="grid gap-3">
      {rows.map(({ icon: Icon, label, value, href }) => (
        <li key={label}>
          <a href={href}
            className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-bg p-4 transition-colors hover:border-ink">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ink"><Icon size={20} /></span>
            <span className="min-w-0">
              <span className="block text-[0.8125rem] text-ink-2">{label}</span>
              <span className="num block truncate text-[1.0625rem] font-semibold text-ink group-hover:underline">{value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A general message to the dealer. Saved as an enquiry lead (Admin → Leads). */
export function ContactForm() {
  return (
    <LeadForm kind="enquiry" submitLabel="Send message" done="Thanks for your message. We'll reply by phone or email, usually the same day.">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Name" name="name" required autoComplete="name" /></div>
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" />
        <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" />
        <p className="-mt-2 text-[0.8125rem] text-muted sm:col-span-2">Add a phone number or an email so we can reply.</p>
        <div className="sm:col-span-2"><Field label="How can we help?" name="message" as="textarea" required placeholder="A car you're interested in, a question about selling, anything else" /></div>
      </div>
    </LeadForm>
  );
}
