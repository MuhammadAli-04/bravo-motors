export function PageHead({ title, intro }: { title: string; intro?: React.ReactNode }) {
  return (
    <div className="pb-2">
      <h1 className="heading text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02]">{title}</h1>
      {intro && <div className="lede mt-3 max-w-2xl">{intro}</div>}
    </div>
  );
}
export const pageWrap = "wrap pb-24 pt-10 md:pt-16";
