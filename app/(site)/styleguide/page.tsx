import { getListing } from "@/lib/data";
import { CarCard } from "@/components/cars/CarCard";
import { Price } from "@/components/cars/Price";
import { Badge, SoldBand, Wordmark } from "@/components/ui/brand";
import { RegInput } from "@/components/home/SearchCard";
import { IconArrow, IconCalendar, IconClose, IconHeart, IconPhone, IconSearch, IconWhatsApp } from "@/components/ui/icons";

export const metadata = { title: "Style guide", robots: { index: false, follow: false } };

const COLORS: [string, string, string][] = [
  ["bg", "#ffffff", "Page"], ["surface", "#f5f6f7", "Inset panels, fills"], ["surface-2", "#eceef0", "Hover, skeleton"], ["line", "#e8eaed", "Borders"],
  ["line-strong", "#d3d7dc", "Control outlines"], ["ink", "#0b0b0c", "Headings, prices, primary buttons"], ["ink-2", "#4f4d4d", "Secondary text"], ["muted", "#686666", "Labels, meta"],
  ["brand", "#1453ae", "Badges, active filters, links, focus"], ["brand-soft", "#e8effc", "Soft badges, blue disc"], ["success", "#11804a", "Saving, available"], ["warning", "#b45309", "Reserved (on #fef3c7)"],
  ["danger", "#c42020", "Reduced, was-price strike"], ["sold", "#0b0b0c", "SOLD band"],
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="heading-sm text-[1.375rem]">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function Styleguide() {
  const { cars, archived } = await getListing();
  const sale = cars.find((c) => c.featured) ?? cars[0];
  const reserved = cars.find((c) => c.status === "reserved") ?? cars[1];
  const soon = cars.find((c) => c.status === "coming_soon") ?? cars[2];
  const sold = archived[0];
  return (
    <div className="wrap pb-24 pt-10">
      <Wordmark />
      <h1 className="heading mt-6 text-[clamp(2rem,4.5vw,3rem)]">Style guide</h1>
      <p className="mt-2 max-w-2xl text-ink-2">Every token and component of Template B in its states. Components use only these tokens.</p>

      <Block title="Colour">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {COLORS.map(([n, hex, job]) => (
            <li key={n} className="overflow-hidden rounded-xl border border-line">
              <div className="h-16" style={{ background: hex }} />
              <div className="p-2.5"><p className="text-[0.875rem] font-semibold">{n}</p><p className="num text-[0.75rem] text-muted">{hex}</p><p className="mt-1 text-[0.75rem] text-ink-2">{job}</p></div>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Type">
        <p className="heading text-[4.5rem] leading-[1.02] tracking-[-0.035em]">Display 72</p>
        <p className="heading mt-3 text-[2.5rem]">Heading 40</p>
        <p className="heading-sm mt-3 text-[1.375rem]">Heading small 22</p>
        <p className="mt-3 text-[1rem]">Body 16. Real photos, full prices and an honest condition report on every car.</p>
        <p className="mt-2 text-[0.9375rem] text-ink-2">Secondary 15. Two owners, both local.</p>
        <p className="label mt-2">Label 13</p>
        <p className="num mt-3 text-[1rem]">Tabular numbers: 26,400 miles · £575/mo · 2022</p>
      </Block>

      <Block title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary">Primary</button>
          <button className="btn btn-primary btn-lg"><IconSearch size={19} /> Show 15 cars</button>
          <button className="btn btn-primary btn-sm">Small</button>
          <button className="btn btn-primary" disabled>Disabled</button>
          <button className="btn btn-primary" aria-busy>Sending…</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="btn btn-secondary"><IconPhone size={18} /> Call</button>
          <button className="btn btn-secondary"><IconWhatsApp size={18} className="text-[#128c4a]" /> WhatsApp</button>
          <button className="btn btn-secondary" disabled><IconCalendar size={18} /> Test drive</button>
          <button className="btn btn-ghost"><IconHeart size={18} /> Save</button>
          <button className="btn btn-icon bg-surface" aria-label="Close"><IconClose /></button>
          <a className="link inline-flex items-center gap-1.5" href="#">Text link <IconArrow size={17} /></a>
        </div>
      </Block>

      <Block title="Inputs">
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Text</span><input className="field" placeholder="Placeholder" /></label>
          <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Error</span><input className="field" aria-invalid="true" defaultValue="0790" /></label>
          <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Select</span><select className="field"><option>Any make</option></select></label>
          <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Disabled</span><input className="field" disabled placeholder="Pick a make first" /></label>
          <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Filled</span><input className="field field-fill" placeholder="Keyword, e.g. heated seats" /></label>
          <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Registration</span><RegInput name="sg-reg" /></label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium">Range</span><input type="range" className="range" defaultValue={40} style={{ ["--fill" as string]: "40%" }} /></label>
          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2"><input type="checkbox" className="check" defaultChecked /> Checked</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="check" /> Off</label>
            <label className="flex items-center gap-2"><input type="radio" className="check" name="r" defaultChecked /> Radio</label>
          </div>
          <div role="radiogroup" aria-label="Segmented example" className="segmented">
            <button role="radio" aria-checked="false">24</button><button role="radio" aria-checked="false">36</button><button role="radio" aria-checked="true">48</button><button role="radio" aria-checked="false">60</button>
          </div>
        </div>
      </Block>

      <Block title="Chips and badges">
        <div className="flex flex-wrap gap-2">
          <span className="pill">Automatic</span><span className="pill" aria-pressed="true">Electric & hybrid</span><button className="pill" disabled>No matches</button>
          <span className="chip">Under £20,000 <IconClose size={15} /></span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge badge={{ kind: "new", label: "New in" }} /><Badge badge={{ kind: "discounted", label: "Reduced" }} /><Badge badge={{ kind: "reserved", label: "Reserved" }} />
          <Badge badge={{ kind: "coming_soon", label: "Coming soon" }} /><Badge badge={{ kind: "sold", label: "Sold" }} />
        </div>
        <div className="relative mt-4 h-24 max-w-sm overflow-hidden rounded-xl bg-surface-2"><SoldBand /></div>
      </Block>

      <Block title="Price block">
        <div className="flex flex-wrap gap-10">
          {[sale, reserved, sold].filter(Boolean).map((c) => <Price key={c.id} car={c} size="lg" />)}
        </div>
      </Block>

      <Block title="Car cards">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[sale, reserved, soon, sold].filter(Boolean).map((c) => <li key={c.id}><CarCard car={c} /></li>)}
        </ul>
        {sale && <div className="mt-5 max-w-4xl"><CarCard car={sale} variant="list" /></div>}
      </Block>

      <Block title="Skeletons">
        <div className="grid max-w-3xl gap-5 sm:grid-cols-3">
          {[0, 1, 2].map((k) => (
            <div key={k} className="overflow-hidden rounded-[14px] border border-line">
              <div className="skeleton aspect-[4/3] rounded-none" />
              <div className="space-y-2.5 p-4"><div className="skeleton h-5 w-2/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-7 w-1/3" /></div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Elevation and shape">
        <div className="flex flex-wrap gap-5">
          <div className="grid size-32 place-items-center rounded-[14px] border border-line text-[0.8125rem]">Card 14px</div>
          <div className="grid size-32 place-items-center rounded-[14px] bg-bg text-[0.8125rem] shadow-[var(--shadow-lift)]">Lift</div>
          <div className="grid size-32 place-items-center rounded-[20px] bg-bg text-[0.8125rem] shadow-[var(--shadow-overlay)]">Overlay 20px</div>
          <div className="grid size-32 place-items-center rounded-[10px] bg-surface text-[0.8125rem]">Control 10px</div>
        </div>
      </Block>
    </div>
  );
}
