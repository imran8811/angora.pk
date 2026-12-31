import Image from "next/image";
import Link from "next/link";
import { DepartmentRows } from "@/components/home/department-rows";
import { Departments } from "@/components/home/departments";
import { Factory } from "@/components/home/factory";
import { Hero } from "@/components/home/hero";
import { NEW_ARRIVALS, NewArrivals } from "@/components/home/new-arrivals";
import { JsonLd } from "@/components/seo/json-ld";
import { getBanners, type ShopBanner } from "@/lib/banners";
import { getProducts, getSections } from "@/lib/catalog";
import { mediaSrc } from "@/lib/media";
import { departmentUrl } from "@/lib/shop";
import { getSite } from "@/lib/site";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";

/** The first screen's products while there is no banner. */
const HERO_PRODUCTS = 2;
/** Photos in a department's row while no department has a banner. */
const ROW_PRODUCTS = 3;

/**
 * The home page. Staff fill it with banners: the first one is the first screen, one that links to a department
 * (e.g. /men) becomes that department's photo, and any others are shown after the new arrivals. Without banners the
 * products themselves fill it: the two newest on the first screen, the next ones under new arrivals, and each
 * department's newest beside its name.
 */
export default async function HomePage() {
  const [sections, newest, banners, site] = await Promise.all([getSections(), getProducts({ limit: NEW_ARRIVALS + HERO_PRODUCTS }), getBanners(), getSite()]);
  const departments = sections.departments.filter((department) => department.product_count > 0);
  const [hero, ...more] = banners;

  const onFirstScreen = hero ? [] : newest.filter((product) => !product.sold_out).slice(0, HERO_PRODUCTS);
  // Not shown twice, unless the shop has too few products to fill two rows without them.
  const rest = newest.filter((product) => !onFirstScreen.includes(product));
  const arrivals = (rest.length >= 4 ? rest : newest).slice(0, NEW_ARRIVALS);

  const parts = await Promise.all(
    departments.map(async (department) => ({
      department,
      banner: more.find(({ link }) => link === departmentUrl(department.slug)),
      products: await getProducts({ department: department.slug, limit: ROW_PRODUCTS }),
    })),
  );
  const withPhotos = parts.some((part) => part.banner);
  const panels = parts.flatMap(({ department, banner, products }) => {
    const image = banner?.image.path ?? products[0]?.colors[0]?.image.path;
    return image ? [{ department, image }] : [];
  });
  const promos = more.filter((banner) => !parts.some((part) => part.banner === banner));

  return (
    <>
      <JsonLd data={organizationJsonLd(site)} />
      <JsonLd data={websiteJsonLd(site.company.name)} />
      <Hero banner={hero} departments={departments} products={onFirstScreen} />
      {arrivals.length > 0 ? <NewArrivals products={arrivals} /> : null}
      {promos.length > 0 ? (
        <ul className="grid gap-1 pb-1 md:auto-cols-fr md:grid-flow-col">
          {promos.map((banner) => (
            <li key={banner.id}>
              <Promo banner={banner} />
            </li>
          ))}
        </ul>
      ) : null}
      {parts.length > 0 ? withPhotos ? <Departments panels={panels} /> : <DepartmentRows rows={parts} /> : null}
      <Factory delivery={site.delivery} statement={hero !== undefined} />
    </>
  );
}

/** A further banner: its photo with its title and button; the whole tile is the link. */
function Promo({ banner }: { banner: ShopBanner }) {
  const content = (
    <>
      <Image src={mediaSrc(banner.image.path)} alt="" fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/75 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-(--gutter)">
        <h2 className="type-wide max-w-[16ch] text-4xl md:text-5xl">{banner.title}</h2>
        {banner.text ? <p className="mt-3 max-w-[44ch]">{banner.text}</p> : null}
        {banner.link && banner.button_label ? <p className="mt-4 font-medium underline underline-offset-4">{banner.button_label}</p> : null}
      </div>
    </>
  );
  const className = "relative block h-[110vw] overflow-hidden bg-black text-white md:h-[min(80svh,46rem)]";
  if (!banner.link) return <div className={className}>{content}</div>;
  return banner.link.startsWith("/") ? (
    <Link href={banner.link} className={className}>
      {content}
    </Link>
  ) : (
    <a href={banner.link} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  );
}
