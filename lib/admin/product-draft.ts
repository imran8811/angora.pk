import type { AdminProduct, CatalogDefinitions, SizeSystem, StockReason } from "@/lib/admin/types";

/*
 * The product page's working copy of a product's colours and stock (components/admin/product-editor.tsx), saved
 * with the rest of the product in one request (owner decision 2026-12-13: every variation on one page).
 */

export type DraftPhoto = { path: string; alt: string };

export type DraftColor = {
  /** Stable React key. */
  key: string;
  /** null: a colour added on this page, not saved yet. */
  id: number | null;
  name: string;
  hex: string;
  /** The swatch was picked by hand, so typing a colour name from the list no longer changes it. */
  hexPicked: boolean;
  isActive: boolean;
  photos: DraftPhoto[];
  /** Pieces in stock now, by size (none for a new colour). */
  stock: Record<string, number>;
  /** The stock grid's entries by size, as typed: pieces received, counted or taken out. */
  pieces: Record<string, string>;
};

/** A colour as the page sends it to saveProduct (JSON in the "colors" field). */
export type ColorPayload = { id: number | null; name: string; hex: string; is_active: boolean; images: DraftPhoto[]; pieces: Record<string, string> };

export const MAX_PHOTOS = 12;

/** Common colour names with a swatch: typing one sets the swatch, unless it was picked by hand. */
export const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: "Black", hex: "#1c1c1e" },
  { name: "Jet black", hex: "#0b0b0c" },
  { name: "Charcoal", hex: "#3a3d42" },
  { name: "Grey", hex: "#8a8d91" },
  { name: "Light grey", hex: "#c5c7ca" },
  { name: "White", hex: "#f7f7f4" },
  { name: "Off white", hex: "#eee8da" },
  { name: "Cream", hex: "#efe5cc" },
  { name: "Beige", hex: "#d6c2a0" },
  { name: "Khaki", hex: "#b5a27a" },
  { name: "Olive", hex: "#6b6a3c" },
  { name: "Brown", hex: "#6b4a2f" },
  { name: "Navy", hex: "#1f2a44" },
  { name: "Dark blue", hex: "#25355c" },
  { name: "Indigo", hex: "#2f3b6e" },
  { name: "Mid blue", hex: "#4a6fa5" },
  { name: "Light blue", hex: "#8fb0d6" },
  { name: "Ice blue", hex: "#c8d8f4" },
  { name: "Sky blue", hex: "#9cc6e6" },
  { name: "Maroon", hex: "#6b1f2a" },
  { name: "Red", hex: "#b3262e" },
  { name: "Green", hex: "#2f6b3f" },
  { name: "Mustard", hex: "#d0a23a" },
  { name: "Pink", hex: "#e8a7b8" },
];

export function presetHex(name: string): string | null {
  const wanted = name.trim().toLowerCase();
  return COLOR_PRESETS.find((preset) => preset.name.toLowerCase() === wanted)?.hex ?? null;
}

let created = 0;

export function newColor(): DraftColor {
  created += 1;
  return { key: `new-${created}`, id: null, name: "", hex: "#8a8d91", hexPicked: false, isActive: true, photos: [], stock: {}, pieces: {} };
}

export function draftColors(product: AdminProduct | null): DraftColor[] {
  if (!product) return [newColor()];
  return product.colors.map((color) => ({
    key: `color-${color.id}`,
    id: color.id,
    name: color.name,
    hex: color.hex ?? "#8a8d91",
    hexPicked: true,
    isActive: color.is_active,
    photos: color.images.map(({ path, alt }) => ({ path, alt })),
    stock: Object.fromEntries(color.stock.map(({ size, stock }) => [size, stock])),
    pieces: {},
  }));
}

/** The size systems a product may use, the usual one first: its department's own (Boys: length), then its category's. */
export function systemsFor(catalog: CatalogDefinitions, departmentId: number, categoryId: number): SizeSystem[] {
  const kind = catalog.categories.find((category) => category.id === categoryId)?.kind;
  const systems = catalog.types.find((type) => type.slug === kind)?.size_systems ?? ["other"];
  const own = catalog.departments.find((department) => department.id === departmentId)?.size_system ?? null;
  return own ? [own, ...systems.filter((system) => system !== own)] : systems;
}

/** "28, 30, 32" → ["28", "30", "32"]: sizes typed for "Other", each once. */
export function splitSizes(text: string): string[] {
  const sizes: string[] = [];
  for (const size of text.split(/[,;\n]/).map((part) => part.trim())) {
    if (size !== "" && !sizes.some((other) => other.toLowerCase() === size.toLowerCase())) sizes.push(size);
  }
  return sizes;
}

/** A grid entry as a number of pieces: null when empty or not a whole number. */
export function entryPieces(entry: string | undefined): number | null {
  const value = (entry ?? "").trim();
  return /^\d+$/.test(value) ? Number(value) : null;
}

/**
 * Pieces in stock after an entry: received pieces are added, a count is the new stock, damaged pieces are taken out
 * (never below 0: taking out more than there is, is refused when saving).
 */
export function stockAfter(reason: StockReason, now: number, entry: string | undefined): number {
  const pieces = entryPieces(entry);
  if (pieces === null) return now;
  return reason === "received" ? now + pieces : reason === "counted" ? pieces : Math.max(now - pieces, 0);
}

/** A photo's description when staff leave it empty: "Slim fit jeans in Black", "Slim fit jeans in Black, photo 2". */
export function photoAlt(productName: string, colorName: string, index: number): string {
  const text = `${productName.trim() || "Product"} in ${colorName.trim() || "this colour"}${index > 0 ? `, photo ${index + 1}` : ""}`;
  return text.slice(0, 200);
}

/**
 * Changes whenever a save changed the product, its colours or their stock: the edit page's key for the editor, so it
 * starts afresh from the saved product (and stock typed in the grid is never sent twice).
 */
export function productVersion(product: AdminProduct): string {
  return JSON.stringify([
    product.updated_at,
    product.colors.map((color) => [color.id, color.name, color.hex, color.is_active, color.images.map((image) => [image.path, image.alt]), color.stock.map((size) => size.stock)]),
  ]);
}
