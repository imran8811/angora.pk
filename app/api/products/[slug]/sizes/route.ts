import { NextResponse } from "next/server";
import { getProduct } from "@/lib/catalog";

/** The sizes of each colour of a product, for choosing one on its photo in a list (components/shop/quick-add.tsx). */
export async function GET(_request: Request, { params }: RouteContext<"/api/products/[slug]/sizes">) {
  const product = await getProduct((await params).slug);
  if (!product) return NextResponse.json({ colors: {} }, { status: 404 });
  return NextResponse.json({ colors: Object.fromEntries(product.colors.map((color) => [color.slug, color.sizes])) }, { headers: { "Cache-Control": "no-store" } });
}
