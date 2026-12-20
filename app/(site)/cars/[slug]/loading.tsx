/** Shown the moment a car is clicked, until its page arrives. Same shape as the page so nothing jumps. */
export default function Loading() {
  return (
    <div className="wrap pt-3 md:pt-5" aria-busy="true" aria-label="Loading this car">
      <div className="skeleton h-5 w-56" />
      <div className="skeleton mt-3 aspect-[4/3] w-full rounded-[24px] md:aspect-[21/9]" />
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_23.5rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="space-y-3 rounded-[24px] border border-line p-5 md:p-6 lg:col-start-2 lg:row-start-1">
          <div className="skeleton h-10 w-3/4" />
          <div className="skeleton h-5 w-1/2" />
          <div className="skeleton h-12 w-2/5" />
          <div className="skeleton h-12 w-full rounded-full" />
          <div className="skeleton h-12 w-full rounded-full" />
        </div>
        <div className="grid grid-cols-2 content-start gap-2 sm:grid-cols-4 lg:col-start-1 lg:row-start-1">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-32 rounded-[18px]" />)}
        </div>
      </div>
    </div>
  );
}
