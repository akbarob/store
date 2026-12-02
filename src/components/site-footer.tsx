import Link from "next/link";

const columns = [
  { title: "Help", links: ["Contact us", "Shipping", "Returns", "Size guide"] },
  { title: "Company", links: ["About", "Careers", "Sustainability", "Stores"] },
  { title: "Legal", links: ["Privacy", "Terms", "Cookies"] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1.4fr_2fr] lg:py-16">
        <div className="max-w-sm">
          <p className="label mb-4">Newsletter</p>
          <p className="caption mb-6">Early access to new collections and editorials.</p>
          <form className="flex items-end gap-4" action="#">
            <label className="flex-1">
              <span className="sr-only">Email address</span>
              <input type="email" required placeholder="Email address" className="field" />
            </label>
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((c) => (
            <div key={c.title}>
              <p className="label mb-4">{c.title}</p>
              <ul className="space-y-3">
                {c.links.map((l) => (
                  <li key={l}>
                    <Link href="#" className="caption link-underline">{l}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 sm:flex-row sm:justify-between">
          <p className="caption">© 2026 Store. Sample storefront.</p>
          <p className="caption">United States · English</p>
        </div>
      </div>
    </footer>
  );
}
