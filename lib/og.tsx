import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { carTitle, formatDistance, formatMoney, plateNo, specLine } from "@/lib/format";
import { badgesFor, displayPrice } from "@/lib/status";
import { LABELS, type Car } from "@/lib/types";

/** Template B daylight palette. ground = page, paper = ink text, accent = brand blue. */
const C = { ground: "#ffffff", paper: "#0e1116", paper2: "#454c57", muted: "#5f6876", accent: "#1a47d6", ink: "#ffffff", line: "#e1e4e8", danger: "#c42020", success: "#11804a" };

async function fonts() {
  const f = (n: string) => readFile(path.join(process.cwd(), "lib/og-fonts", n));
  const [d, s6, s4] = await Promise.all([f("schibsted-800.woff"), f("geist-600.ttf"), f("geist-400.ttf")]);
  return [
    { name: "Display", data: d, weight: 800 as const, style: "normal" as const },
    { name: "Text", data: s6, weight: 600 as const, style: "normal" as const },
    { name: "Text", data: s4, weight: 400 as const, style: "normal" as const },
  ];
}

/** Photo as a JPEG data URL (satori can't read WebP). Local files and remote URLs both work. */
async function photo(url: string | undefined, w: number, h: number, grey = false) {
  if (!url) return null;
  const buf = url.startsWith("/") ? await readFile(path.join(process.cwd(), "public", url)) : Buffer.from(await (await fetch(url)).arrayBuffer());
  let img = sharp(buf).resize(w, h, { fit: "cover" });
  if (grey) img = img.grayscale().modulate({ brightness: 0.85 });
  return `data:image/jpeg;base64,${(await img.jpeg({ quality: 82 }).toBuffer()).toString("base64")}`;
}

function Plate({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <div style={{ display: "flex", background: "rgba(255,255,255,0.94)", color: C.paper, padding: big ? "8px 16px" : "5px 12px", borderRadius: 999, fontFamily: "Text", fontWeight: 600, fontSize: big ? 24 : 18 }}>
      Ref {plateNo(n)}
    </div>
  );
}

/** 1200x630: what WhatsApp and Facebook show when a car link is shared. */
export async function carOgImage(car: Car) {
  const dp = displayPrice(car);
  const sold = car.status === "sold";
  const b = badgesFor(car)[0];
  const src = await photo(car.images[0]?.url, 760, 630, sold);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: C.ground, color: C.paper, fontFamily: "Text" }}>
        <div style={{ display: "flex", position: "relative", width: 760, height: 630 }}>
          {src && <img src={src} width={760} height={630} alt="" style={{ objectFit: "cover" }} />}
          {sold && <div style={{ position: "absolute", left: 0, top: 270, width: 760, display: "flex", justifyContent: "center", background: "rgba(14,17,22,0.9)", color: "#ffffff", fontFamily: "Display", fontSize: 54, letterSpacing: 18, padding: "10px 0" }}>SOLD</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "44px 40px", borderLeft: `1px solid ${C.line}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Plate n={car.stock_no} />
            {b && <div style={{ display: "flex", background: b.kind === "reserved" ? "#fef3c7" : b.kind === "sold" ? C.paper : b.kind === "new" ? C.accent : C.danger, color: b.kind === "reserved" ? "#b45309" : "#ffffff", padding: "5px 14px", borderRadius: 999, fontSize: 18, fontWeight: 600 }}>{b.kind === "price_drop" ? "Reduced" : b.label}</div>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 34, fontFamily: "Display", fontSize: 52, lineHeight: 0.95, letterSpacing: -1.5 }}>
            <span>{car.make}</span><span>{car.model}</span>
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 22, color: C.paper2 }}>{car.year} · {specLine(car)}</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 20, color: C.muted }}>{formatDistance(car.mileage)} · {LABELS.fuel[car.fuel]} · {LABELS.transmission[car.transmission]}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
            {dp.was && !sold && <span style={{ fontSize: 24, color: C.muted, textDecoration: "line-through" }}>{formatMoney(dp.was)}</span>}
            <span style={{ fontFamily: "Display", fontSize: 64, color: sold ? C.muted : C.paper, letterSpacing: -1 }}>{sold ? "Sold" : formatMoney(dp.price)}</span>
            <span style={{ marginTop: 18, fontFamily: "Display", fontSize: 24, letterSpacing: -0.3, color: C.accent }}>Bravo Motors</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await fonts() },
  );
}

/** 1080x1350 portrait post for Instagram and WhatsApp Status. kind=sold makes the "Just sold" version. */
export async function socialPost(car: Car, kind: "sale" | "sold") {
  const dp = displayPrice(car);
  const sold = kind === "sold";
  const src = await photo(car.images[0]?.url, 1080, 860, false);
  const b = badgesFor(car)[0];
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.ground, color: C.paper, fontFamily: "Text" }}>
        <div style={{ display: "flex", position: "relative", width: 1080, height: 860 }}>
          {src && <img src={src} width={1080} height={860} alt="" style={{ objectFit: "cover" }} />}
          <div style={{ position: "absolute", top: 40, left: 48, display: "flex", gap: 12 }}>
            <Plate n={car.stock_no} big />
            {!sold && b && b.kind !== "sold" && <div style={{ display: "flex", background: b.kind === "new" ? C.accent : b.kind === "reserved" ? "#fef3c7" : C.danger, color: b.kind === "reserved" ? "#b45309" : "#ffffff", padding: "8px 18px", borderRadius: 999, fontSize: 26, fontWeight: 600 }}>{b.kind === "price_drop" ? "Reduced" : b.label}</div>}
          </div>
          {sold && <div style={{ position: "absolute", left: 0, top: 370, width: 1080, display: "flex", justifyContent: "center", background: "rgba(14,17,22,0.9)", color: "#ffffff", fontFamily: "Display", fontSize: 96, letterSpacing: 12, padding: "16px 0" }}>JUST SOLD</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "40px 48px 44px", borderTop: `1px solid ${C.line}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Display", fontSize: 68, lineHeight: 0.95, letterSpacing: -2 }}>{carTitle(car)}</span>
              <span style={{ marginTop: 14, fontSize: 30, color: C.paper2 }}>{specLine(car)} · {formatDistance(car.mileage)}</span>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "auto" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {!sold && dp.was && <span style={{ fontSize: 32, color: C.muted, textDecoration: "line-through" }}>{formatMoney(dp.was)}</span>}
              <span style={{ fontFamily: "Display", fontSize: sold ? 46 : 92, color: C.paper, letterSpacing: -2 }}>{sold ? "Thank you, and enjoy it." : formatMoney(dp.price)}</span>
            </div>
            <span style={{ fontFamily: "Display", fontSize: 34, letterSpacing: -0.5, color: C.accent }}>Bravo Motors</span>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1350, fonts: await fonts() },
  );
}
