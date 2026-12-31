import type { ReactNode } from "react";
import { specValue, type Product } from "@/lib/shop";

/** A part of the product page: its title on the left, its content beside it. */
export function ProductSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="border-t border-line px-(--gutter) py-12 md:grid md:grid-cols-12 md:gap-x-8 md:py-16">
      <h2 className="type-wide text-3xl md:col-span-4 lg:text-4xl">{title}</h2>
      <div className="mt-6 min-w-0 md:col-span-8 md:mt-0">{children}</div>
    </section>
  );
}

/** Description, details and size guide of a product (the parts that don't change with the colour). */
export function ProductDetails({ product }: { product: Product }) {
  const paragraphs = product.description.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean);
  const chart = product.size_chart;

  return (
    <>
      {paragraphs.length > 0 ? (
        <ProductSection title="About this product">
          <div className="grid max-w-[60ch] gap-4 text-lg leading-relaxed">
            {paragraphs.map((text, index) => (
              <p key={index} className="whitespace-pre-line">
                {text}
              </p>
            ))}
          </div>
        </ProductSection>
      ) : null}

      {product.specs.length > 0 ? (
        <ProductSection title="Details">
          <dl className="grid gap-x-8 border-t border-line lg:grid-cols-2 lg:border-t-0">
            {product.specs.map((spec) => (
              <div key={spec.key} className="flex justify-between gap-6 border-b border-line py-3">
                <dt className="text-ink-soft">{spec.label}</dt>
                <dd className="text-right">{specValue(spec.key, spec.value)}</dd>
              </div>
            ))}
          </dl>
        </ProductSection>
      ) : null}

      {chart ? (
        <ProductSection id="size-guide" title="Size guide">
          <p className="text-ink-soft">
            {chart.name}, in {chart.unit === "in" ? "inches" : "centimetres"}
            {chart.note ? `. ${chart.note}` : ""}
          </p>
          <div className="-mx-(--gutter) mt-4 overflow-x-auto px-(--gutter) md:mx-0 md:px-0">
            <table className="w-full min-w-[26rem] text-left tabular-nums">
              <thead>
                <tr className="border-b border-ink">
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Size
                  </th>
                  {chart.measurements.map((name) => (
                    <th key={name} scope="col" className="px-4 py-2.5 font-medium last:pr-0">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.map((row) => (
                  <tr key={row.size} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-medium">
                      {row.size}
                    </th>
                    {row.values.map((value, index) => (
                      <td key={index} className="px-4 py-3 last:pr-0">
                        {value || "–"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ProductSection>
      ) : null}
    </>
  );
}
