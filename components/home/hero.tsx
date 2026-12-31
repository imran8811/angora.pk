import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { HeroEdge } from "@/components/home/hero-edge";
import { Button } from "@/components/ui/button";
import type { ShopBanner } from "@/lib/banners";
import { flush } from "@/lib/flush";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { departmentUrl, productUrl, type ProductCard, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

/**
 * The first screen: the first banner's photo, its title and button, and ANGORA across the whole width, which becomes
 * the header's logo as the page scrolls. An upright photo on a wide screen is cropped near its top, where faces are.
 * Without a banner it is the palette's colour with the shop's own words and two products, whose ordinary photos are
 * large enough at that size.
 */
export function Hero({ banner, departments, products }: { banner: ShopBanner | undefined; departments: ShopDepartment[]; products: ProductCard[] }) {
  return (
    <section
      data-hero={banner ? "photo" : "colour"}
      className={cn("relative -mt-(--header-h) flex min-h-(--hero-h) flex-col justify-end overflow-clip px-(--gutter) pb-(--gutter)", banner ? "h-(--hero-h) bg-black text-white" : "band")}
    >
      <HeroEdge />
      {banner ? <BannerHero banner={banner} /> : <OwnHero departments={departments} products={products} />}
      <LogoMark className="hero-mark relative h-auto w-full text-pop" />
    </section>
  );
}

function BannerHero({ banner }: { banner: ShopBanner }) {
  return (
    <>
      <Image src={mediaSrc(banner.image.path)} alt="" fill preload sizes="100vw" className="hero-photo object-cover object-[50%_15%]" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/50 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-black/75 via-black/45 to-transparent" />
      <div className="hero-words relative flex flex-col gap-x-10 gap-y-6 pb-8 md:flex-row md:items-end md:justify-between md:pb-10">
        <div>
          <h1 className={cn("type-wide max-w-[14ch] text-4xl md:text-6xl", flush(banner.title))}>{banner.title}</h1>
          {banner.text ? <p className="mt-4 max-w-[44ch] text-base text-white/90 md:text-lg">{banner.text}</p> : null}
        </div>
        {banner.link && banner.button_label ? (
          <Button asChild variant="pop" size="lg">
            {banner.link.startsWith("/") ? (
              <Link href={banner.link}>{banner.button_label}</Link>
            ) : (
              <a href={banner.link} target="_blank" rel="noopener noreferrer">
                {banner.button_label}
              </a>
            )}
          </Button>
        ) : null}
      </div>
    </>
  );
}

function OwnHero({ departments, products }: { departments: ShopDepartment[]; products: ProductCard[] }) {
  const words = (
    <>
      <h1 className={cn("type-wide -ml-[0.05em] max-w-[14ch]", products.length > 0 ? "text-[clamp(2.5rem,min(5.4vw,9svh),7rem)] md:portrait:text-[9vw]" : "text-[13vw] md:text-[min(9vw,8.5rem)]")}>Made in our own factory in Lahore</h1>
      <p className="mt-4 max-w-[44ch] text-base text-on-band-soft md:text-lg">
        Everyday clothing for men and women, delivered across Pakistan.{departments.length === 0 ? " New products are on their way." : ""}
      </p>
      {departments.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-1.5 md:gap-2">
          {departments.map((department) => (
            <Button key={department.slug} asChild variant="pop" size="lg" className="max-lg:flex-1 max-lg:px-1.5 lg:max-xl:px-4">
              <Link href={departmentUrl(department.slug)}>Shop {department.name.toLowerCase()}</Link>
            </Button>
          ))}
        </div>
      ) : null}
    </>
  );
  if (products.length === 0) return <div className="hero-words relative pb-8 md:pb-10">{words}</div>;

  return (
    <div className="relative flex flex-1 flex-col gap-x-8 gap-y-6 pt-(--header-h) pb-6 md:pb-8 md:landscape:flex-row-reverse md:landscape:items-end md:landscape:justify-between">
      {/* On upright screens the photos fill the height the words leave; on wide ones they reach from the header to the big ANGORA. */}
      <ul className="hero-words flex min-h-36 flex-1 gap-1 md:gap-2 md:landscape:min-h-0 md:landscape:flex-none">
        {products.map((product) => (
          <li key={product.slug} className="relative flex-1 md:landscape:aspect-[3/4] md:landscape:h-[min(38vw,calc(var(--hero-h)-var(--header-h)-(100vw-2*var(--gutter))*0.1634-4.5rem))] md:landscape:flex-none">
            <Link href={productUrl(product.slug)} className="group/hero absolute inset-0 isolate overflow-hidden bg-tile">
              <Image src={mediaSrc(product.colors[0].image.path)} alt={product.colors[0].image.alt} fill preload sizes="(min-width: 768px) and (orientation: landscape) 30vw, 50vw" className="object-cover mix-blend-multiply transition-transform duration-700 ease-out-soft group-hover/hero:scale-[1.03] motion-reduce:transition-none" />
              <span className="absolute bottom-0 left-0 bg-pop px-2.5 py-1.5 text-sm font-medium text-on-pop max-md:hidden">
                {product.name}, <span className="whitespace-nowrap">{formatPrice(product.price_paisa)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="hero-words md:landscape:flex-1">{words}</div>
    </div>
  );
}
