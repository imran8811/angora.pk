import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

/** The one typeface of the shop and the admin; its width axis sets the large headings wide, like the logo. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const indexable = process.env.SITE_INDEXABLE === "true";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Angora | Shop online in Pakistan",
    template: "%s | Angora",
  },
  description:
    "Jeans, denim jackets, shorts, T-shirts, hoodies and polo shirts for men and women, made by Angora in Lahore and delivered across Pakistan.",
  applicationName: "Angora",
  openGraph: {
    type: "website",
    siteName: "Angora",
    locale: "en_PK",
  },
  robots: indexable ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff", // The same as --shop-paper in globals.css.
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
