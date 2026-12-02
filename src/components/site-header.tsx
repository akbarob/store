import Link from "next/link";

const nav = [
  { href: "/new", label: "New" },
  { href: "/women", label: "Women" },
  { href: "/men", label: "Men" },
  { href: "/accessories", label: "Accessories" },
  { href: "/journal", label: "Journal" },
];

// Server component: mobile menu uses <details>, so no client JS is needed.
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container-page grid h-full grid-cols-3 items-center">
        {/* Left: mobile menu / desktop nav */}
        <div className="justify-self-start">
          <details className="group lg:hidden">
            <summary className="link cursor-pointer list-none">Menu</summary>
            <nav
              aria-label="Primary"
              className="absolute inset-x-0 top-full flex flex-col gap-5 border-b border-line bg-canvas px-4 py-6"
            >
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="label">
                  {n.label}
                </Link>
              ))}
            </nav>
          </details>
          <nav aria-label="Primary" className="hidden gap-8 lg:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="link">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: wordmark */}
        <Link href="/" className="justify-self-center text-base font-light uppercase tracking-[0.35em] lg:text-xl">
          Store
        </Link>

        {/* Right: utilities */}
        <div className="flex items-center gap-5 justify-self-end">
          <Link href="/search" className="link hidden sm:inline">Search</Link>
          <Link href="/account" className="link hidden sm:inline">Account</Link>
          <Link href="/bag" className="link">Bag (0)</Link>
        </div>
      </div>
    </header>
  );
}
