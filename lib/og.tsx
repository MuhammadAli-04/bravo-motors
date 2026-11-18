import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { carTitle, formatDistance, formatMoney, plateNo, specLine } from "@/lib/format";
import { badgesFor, displayPrice } from "@/lib/status";
import { LABELS, type Car } from "@/lib/types";

const C = { ground: "#f3efe7", paper: "#1a1714", paper2: "#4a443b", muted: "#635c51", accent: "#f4c430", accentText: "#7a5a00", ink: "#15120c", line: "#d4ccbe", plate: "#fbfaf6" };

async function fonts() {
  const f = (n: string) => readFile(path.join(process.cwd(), "lib/og-fonts", n));
  const [d, s6, s4] = await Promise.all([f("archivo-x-800.ttf"), f("publicsans-600.ttf"), f("publicsans-400.ttf")]);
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
  if (grey) img = img.grayscale().modulate({ brightness: 1.03 });
  return `data:image/jpeg;base64,${(await img.jpeg({ quality: 82 }).toBuffer()).toString("base64")}`;
}

function Plate({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <div style={{ display: "flex", background: C.plate, color: C.ink, border: `1px solid ${C.line}`, padding: big ? "8px 14px" : "5px 10px", borderRadius: 3, fontFamily: "Text", fontWeight: 600, fontSize: big ? 26 : 20, letterSpacing: 1.5 }}>
      <span style={{ opacity: 0.6, marginRight: 8 }}>PLATE</span>{plateNo(n)}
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
          {sold && <div style={{ position: "absolute", left: -80, top: 270, width: 920, display: "flex", justifyContent: "center", background: C.paper, color: C.ground, fontFamily: "Display", fontSize: 64, letterSpacing: 14, padding: "8px 0", transform: "rotate(-12deg)" }}>SOLD</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "44px 40px", borderLeft: `1px solid ${C.line}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Plate n={car.stock_no} />
            {b && <div style={{ display: "flex", background: b.kind === "reserved" ? "transparent" : b.kind === "new" || b.kind === "sold" ? C.paper : C.accent, color: b.kind === "reserved" ? C.accentText : b.kind === "new" || b.kind === "sold" ? C.ground : C.ink, border: b.kind === "reserved" ? `2px solid ${C.accentText}` : "none", padding: "5px 10px", borderRadius: 3, fontSize: 18, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase" }}>{b.label}</div>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 34, fontFamily: "Display", fontSize: 52, lineHeight: 0.95, letterSpacing: -1.5 }}>
            <span>{car.make}</span><span>{car.model}</span>
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 22, color: C.paper2 }}>{car.year} · {specLine(car)}</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 20, color: C.muted }}>{formatDistance(car.mileage)} · {LABELS.fuel[car.fuel]} · {LABELS.transmission[car.transmission]}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
            {dp.was && !sold && <span style={{ fontSize: 24, color: C.muted, textDecoration: "line-through" }}>{formatMoney(dp.was)}</span>}
            <span style={{ fontFamily: "Display", fontSize: 64, color: sold ? C.muted : C.accentText, letterSpacing: -1 }}>{sold ? "Sold" : formatMoney(dp.price)}</span>
            <span style={{ marginTop: 18, fontFamily: "Display", fontSize: 22, letterSpacing: -0.3 }}>BRAVO MOTORS</span>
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
            {!sold && b && b.kind !== "sold" && <div style={{ display: "flex", background: b.kind === "new" ? C.paper : C.accent, color: b.kind === "new" ? C.ground : C.ink, padding: "8px 14px", borderRadius: 3, fontSize: 26, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase" }}>{b.label}</div>}
          </div>
          {sold && <div style={{ position: "absolute", left: -120, top: 360, width: 1320, display: "flex", justifyContent: "center", background: C.accent, color: C.ink, fontFamily: "Display", fontSize: 110, letterSpacing: 10, padding: "14px 0", transform: "rotate(-10deg)" }}>JUST SOLD</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "40px 48px 44px", borderTop: `2px solid ${C.accent}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Display", fontSize: 68, lineHeight: 0.95, letterSpacing: -2 }}>{carTitle(car)}</span>
              <span style={{ marginTop: 14, fontSize: 30, color: C.paper2 }}>{specLine(car)} · {formatDistance(car.mileage)}</span>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "auto" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {!sold && dp.was && <span style={{ fontSize: 32, color: C.muted, textDecoration: "line-through" }}>{formatMoney(dp.was)}</span>}
              <span style={{ fontFamily: "Display", fontSize: sold ? 46 : 92, color: sold ? C.paper : C.accentText, letterSpacing: -2 }}>{sold ? "Thank you, and enjoy it." : formatMoney(dp.price)}</span>
            </div>
            <span style={{ fontFamily: "Display", fontSize: 34, letterSpacing: -0.5 }}>BRAVO MOTORS</span>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1350, fonts: await fonts() },
  );
}
