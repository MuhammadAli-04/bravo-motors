import { LeadForm, Field } from "@/components/site/LeadForm";
import { RegInput } from "@/components/home/SearchDock";
import { PageHead, pageWrap } from "@/components/site/Page";
import { HistorySwitch, PhotoPicker } from "@/components/site/SellFields";
export const metadata = { title: "Sell or part exchange your car", description: "Send your registration and mileage for a valuation, usually the same day." };
export default function Sell() {
  return (
    <div className={pageWrap}>
      <PageHead title="Sell your car" intro="Send the registration and mileage. We'll come back with a figure, usually the same day. You don't need to buy from us." />
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <LeadForm kind="sell" submitLabel="Get a valuation" done="Thanks. We'll call or WhatsApp you with a figure, usually the same day.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium text-paper-2">Registration</span><RegInput large /></label>
            <Field label="Mileage" name="meta.mileage" required inputMode="numeric" />
            <HistorySwitch />
            <Field label="Name" name="name" required autoComplete="name" />
            <Field label="Mobile" name="phone" type="tel" required autoComplete="tel" />
            <div className="sm:col-span-2"><PhotoPicker /></div>
            <div className="sm:col-span-2"><Field label="Anything we should know?" name="message" as="textarea" placeholder="Damage, warning lights, outstanding finance" /></div>
          </div>
        </LeadForm>
        <ol className="space-y-6 border-t border-line pt-6 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
          {[["You send the details", "Registration, mileage and anything we should know."], ["We send a figure", "Usually the same day, by WhatsApp or a call."], ["We look at the car", "A short inspection when you bring it in, or we come to you."], ["You get paid", "Bank transfer before you hand over the keys. Outstanding finance settled for you."]].map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-3">
              <span className="display num text-2xl text-accent-deep">{i + 1}</span>
              <div><p className="font-semibold">{t}</p><p className="mt-1 text-paper-2">{d}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
