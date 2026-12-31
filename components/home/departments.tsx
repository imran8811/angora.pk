import Image from "next/image";
import Link from "next/link";
import { mediaSrc } from "@/lib/media";
import { categoryUrl, departmentUrl, type ShopDepartment } from "@/lib/shop";

/**
 * The departments as tall photos side by side. The one under the pointer widens, showing more of its photo and its
 * categories; on phones they are swiped, with the next one in sight.
 */
export function Departments({ panels }: { panels: { department: ShopDepartment; image: string }[] }) {
  return (
    <section aria-label="Shop by department" className="flex snap-x snap-mandatory gap-1 overflow-x-auto [scrollbar-width:none] md:h-[min(92svh,60rem)] md:overflow-hidden">
      {panels.map(({ department, image }) => (
        <div
          key={department.slug}
          className="group/panel relative h-[118vw] w-[84vw] shrink-0 grow snap-center overflow-hidden bg-black text-white transition-[flex-grow] duration-700 ease-out-soft only:w-full motion-reduce:transition-none md:h-full md:w-0 md:focus-within:grow-[1.7] md:hover:grow-[1.7]"
        >
          {/* As wide as an opened panel, so the photo stays still while the panel around it moves. */}
          <div className="absolute inset-y-0 left-1/2 w-full -translate-x-1/2 md:w-[max(100%,48vw)]">
            <Image src={mediaSrc(image)} alt="" fill sizes="(min-width: 768px) 50vw, 84vw" className="object-cover" />
          </div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/75 to-transparent" />
          <Link href={departmentUrl(department.slug)} tabIndex={-1} aria-hidden className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-(--gutter)">
            <h2 className="type-wide pb-2 text-6xl lg:text-7xl">
              <Link href={departmentUrl(department.slug)} className="pointer-events-auto">
                {department.name}
              </Link>
            </h2>
            <div className="grid transition-[grid-template-rows,opacity] duration-500 ease-out-soft motion-reduce:transition-none [@media(hover:hover)]:md:grid-rows-[0fr] [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:group-focus-within/panel:grid-rows-[1fr] [@media(hover:hover)]:md:group-focus-within/panel:opacity-100 [@media(hover:hover)]:md:group-hover/panel:grid-rows-[1fr] [@media(hover:hover)]:md:group-hover/panel:opacity-100">
              <ul className="flex min-h-0 flex-wrap gap-x-5 overflow-hidden text-base">
                {department.categories.map((category) => (
                  <li key={category.slug}>
                    <Link href={categoryUrl(department.slug, category.slug)} className="pointer-events-auto inline-block py-1.5 whitespace-nowrap underline-offset-4 hover:underline">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
