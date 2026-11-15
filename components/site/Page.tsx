export function PageHead({ title, intro }: { title: string; intro?: React.ReactNode }) {
  return (
    <div className="pb-2">
      <h1 className="heading text-[clamp(2rem,4.5vw,3rem)]">{title}</h1>
      {intro && <div className="mt-2 max-w-2xl text-[1.0625rem] text-ink-2">{intro}</div>}
    </div>
  );
}
export const pageWrap = "wrap pb-24 pt-8 md:pt-12";
