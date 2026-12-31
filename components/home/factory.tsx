import { formatPrice } from "@/lib/format";
import type { Site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The palette's colour across the page: where the clothes come from, then how buying works. The footer continues it after a line. */
export function Factory({ delivery, statement }: { delivery: Site["delivery"]; statement: boolean }) {
  const facts = [
    { title: "Cash on delivery", text: "Pay when your order arrives." },
    delivery.fee_paisa === 0
      ? { title: "Free delivery", text: "Anywhere in Pakistan." }
      : {
          title: `${formatPrice(delivery.fee_paisa)} delivery`,
          text: delivery.free_over_paisa !== null ? `Anywhere in Pakistan. Free on orders of ${formatPrice(delivery.free_over_paisa)} or more.` : "One charge per order, anywhere in Pakistan.",
        },
    { title: "7 days to return", text: "Refunds by JazzCash or Easypaisa." },
  ];

  return (
    <section className="band px-(--gutter)">
      <div className={cn("border-b border-on-band/20", statement ? "pt-20 pb-16 md:pt-32 md:pb-24" : "py-12 md:py-16")}>
        {statement ? (
          <>
            <h2 className="type-wide -ml-[0.05em] max-w-[13ch] text-[clamp(2.75rem,9.4vw,10rem)]">Made in our own factory in Lahore</h2>
            <p className="mt-6 max-w-[44ch] text-lg text-on-band-soft md:mt-10 md:text-xl">Everyday clothing for men and women, delivered across Pakistan.</p>
          </>
        ) : null}
        <ul className={cn("grid gap-8 md:grid-cols-3", statement && "mt-14 md:mt-24")}>
          {facts.map((fact) => (
            <li key={fact.title} className="border-t border-on-band/30 pt-4">
              <p className="type-wide text-2xl lg:text-3xl">{fact.title}</p>
              <p className="mt-2 text-on-band-soft">{fact.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
