export function PageHead({ title, intro }: { title: string; intro?: React.ReactNode }) {
  return (
    <div className="border-b border-line pb-6">
      <h1 className="display text-[clamp(2.4rem,6vw,4.5rem)]">{title}</h1>
      {intro && <div className="mt-3 max-w-2xl text-[1.0625rem] text-paper-2">{intro}</div>}
    </div>
  );
}
export const pageWrap = "mx-auto max-w-[90rem] px-4 pb-24 pt-24 sm:px-6 md:pt-28 lg:px-10";
