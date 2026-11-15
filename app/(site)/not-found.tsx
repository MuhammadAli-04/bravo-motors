import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-[90rem] flex-col justify-center px-4 pt-24 sm:px-6 lg:px-10">
      <p className="num text-muted">404</p>
      <h1 className="heading mt-3 text-[clamp(2.4rem,6vw,4.5rem)]">That page has driven off.</h1>
      <p className="mt-4 max-w-lg text-ink-2">The car may have been taken down, or the link is wrong. Everything still for sale is in the stock list.</p>
      <div className="mt-8 flex gap-2"><Link href="/cars" className="btn btn-primary">See the stock</Link><Link href="/" className="btn btn-secondary">Home</Link></div>
    </div>
  );
}
