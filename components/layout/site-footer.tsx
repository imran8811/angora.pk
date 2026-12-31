import Link from "next/link";
import { cacheLife } from "next/cache";
import { LogoMark } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { internationalPhone } from "@/lib/format";
import { categoryUrl, departmentUrl, type ShopSections } from "@/lib/shop";
import type { Site } from "@/lib/site";

/** The year, cached for a day: reading the clock while a page is prerendered would break the build. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const HELP = [
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns and refunds" },
  { href: "/faq", label: "Questions and answers" },
  { href: "/account/orders", label: "Your orders" },
];

/** The newsletter, departments and categories, how to reach the shop, and the name across the whole page. */
export function SiteFooter({ site, sections }: { site: Site; sections: ShopSections }) {
  const departments = sections.departments.filter((department) => department.product_count > 0);
  const { phone, whatsapp, email } = site.contact;
  const contact = [
    phone ? { href: `tel:${internationalPhone(phone)}`, label: phone } : null,
    whatsapp ? { href: `https://wa.me/${whatsapp}`, label: "WhatsApp", external: true } : null,
    email ? { href: `mailto:${email}`, label: email } : null,
  ].filter((line) => line !== null);

  return (
    <footer className="band px-(--gutter)">
      <div className="grid gap-x-10 gap-y-6 py-12 md:grid-cols-2 md:items-end md:py-16">
        <div>
          <h2 className="type-wide text-3xl md:text-4xl">New arrivals and offers by email</h2>
          <p className="mt-3 text-on-band-soft">Now and then, never more than you want. Unsubscribe with one click.</p>
        </div>
        <NewsletterForm />
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-on-band/20 py-12 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {departments.map((department) => (
          <FooterList
            key={department.slug}
            title={department.name}
            href={departmentUrl(department.slug)}
            links={department.categories.map((category) => ({ href: categoryUrl(department.slug, category.slug), label: category.name }))}
          />
        ))}
        <FooterList title="Help" links={HELP} />
        {contact.length > 0 ? <FooterList title="Contact us" href="/contact" links={contact} /> : null}
      </div>

      <LogoMark className="h-auto w-full text-pop" />

      <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 py-6 text-sm text-on-band-soft">
        <span>
          © <CurrentYear /> {site.company.name}
        </span>
        <span className="flex gap-6">
          <Link href="/privacy" className="hover:text-on-band">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:text-on-band">
            Terms and conditions
          </Link>
        </span>
      </div>
    </footer>
  );
}

type FooterLink = { href: string; label: string; external?: boolean };

/** A column of the footer. A phone number, email or other website is a plain link; the shop's own pages use <Link>. */
function FooterList({ title, href, links }: { title: string; href?: string; links: FooterLink[] }) {
  const linkClass = "inline-block py-1.5 break-words text-on-band-soft hover:text-on-band";
  return (
    <nav aria-label={title} className="min-w-0">
      {href ? (
        <Link href={href} className="font-semibold underline-offset-4 hover:underline">
          {title}
        </Link>
      ) : (
        <p className="font-semibold">{title}</p>
      )}
      <ul className="mt-2 text-[15px]">
        {links.map((link) => (
          <li key={link.href}>
            {link.href.startsWith("/") ? (
              <Link href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ) : (
              <a href={link.href} className={linkClass} {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
