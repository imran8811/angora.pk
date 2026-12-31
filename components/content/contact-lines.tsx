import { internationalPhone } from "@/lib/format";
import type { Site } from "@/lib/site";

/** How to reach the shop, from Admin → Company & delivery: phone, WhatsApp and email, as links. */
export function ContactLines({ contact }: { contact: Site["contact"] }) {
  return (
    <ul>
      {contactLinks(contact).map((link) => (
        <li key={link.href}>
          {link.name}: <ContactLink {...link} />
        </li>
      ))}
    </ul>
  );
}

/** The same links on the contact page itself: one under the other, in large letters. */
export function ContactLinks({ contact }: { contact: Site["contact"] }) {
  return (
    <dl className="mb-4">
      {contactLinks(contact).map((link) => (
        <div key={link.href} className="border-b border-line py-4 first:pt-0 md:flex md:items-baseline md:justify-between md:gap-8 md:py-5">
          <dt className="text-ink-soft">{link.name}</dt>
          <dd className="type-wide py-1 text-[clamp(1.6rem,3.4vw,3rem)] break-words">
            <ContactLink {...link} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

type ContactLinkProps = { name: string; href: string; label: string; external?: boolean };

function contactLinks({ phone, whatsapp, email }: Site["contact"]): ContactLinkProps[] {
  return [
    ...(phone ? [{ name: "Phone", href: `tel:${internationalPhone(phone)}`, label: phone }] : []),
    ...(whatsapp ? [{ name: "WhatsApp", href: `https://wa.me/${whatsapp}`, label: "Message us on WhatsApp", external: true }] : []),
    ...(email ? [{ name: "Email", href: `mailto:${email}`, label: email }] : []),
  ];
}

function ContactLink({ href, label, external }: ContactLinkProps) {
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {label}
    </a>
  );
}

/** "Angora, 12 Main Road, Lahore 54000": the company's name and address, as far as staff filled them in. */
export function companyLine(company: Site["company"]): string {
  return [company.legal_name || company.name, company.address, [company.city, company.postal_code].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}
