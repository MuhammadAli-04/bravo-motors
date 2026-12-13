export const revalidate = 60;
import { getListing, repo } from "@/lib/data";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { CommandPalette, type PaletteCar } from "@/components/site/CommandPalette";
import { EnquiryDialog } from "@/components/site/EnquiryDialog";
import { CompareDrawer } from "@/components/site/CompareDrawer";
import { SiteData } from "@/components/site/SiteData";
import { Reveal } from "@/components/site/Reveal";
import { carTitle } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { LABELS } from "@/lib/types";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ cars, archived }, settings] = await Promise.all([getListing(), repo.getSettings()]);
  const all = [...cars, ...archived.filter((a) => !cars.some((c) => c.id === a.id))];
  // Search lists only cars that can be bought: Available, Reserved and Coming soon. Never Sold.
  const palette: PaletteCar[] = cars.filter((c) => c.status !== "sold").map((c) => ({
    id: c.id, slug: c.slug, title: carTitle(c), variant: c.variant, price: displayPrice(c).price, stock_no: c.stock_no,
    status: c.status, image: c.images[0]?.url ?? null, keywords: `${LABELS.body[c.body]} ${LABELS.fuel[c.fuel]} ${c.colour} ${c.transmission}`,
  }));
  return (
    <SiteData cars={all}>
      <div className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <Header phone={settings.dealer.phone} />
        <main id="main" className="flex-1">{children}</main>
        <Footer settings={settings} creditedPhotos={all.some((c) => c.images.some((i) => i.credit))} />
      </div>
      <MobileBar phone={settings.dealer.phone} whatsapp={settings.dealer.whatsapp} />
      <CompareDrawer />
      <CommandPalette cars={palette} />
      <EnquiryDialog />
      <Reveal />
    </SiteData>
  );
}
