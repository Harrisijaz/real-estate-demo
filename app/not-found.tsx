import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mt-4 flex flex-col items-center px-6 py-16 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mb-4 mt-1 text-sm text-muted">This address does not match any page in the demo.</p>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-medium text-white hover:bg-brand-hover">
        Go to dashboard
      </Link>
    </div>
  );
}
