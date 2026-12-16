"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin/session";
import { errorState, failure, jsonList, number, optional, success, text, type FormState } from "@/lib/forms";
import { photoAlt, type ColorPayload } from "@/lib/admin/product-draft";
import type { AdminProduct } from "@/lib/admin/types";

/*
 * Products, saved from the product page with all their colours, photos and stock in one request (owner decision
 * 2026-12-13). Prices are typed in whole rupees and sent in paisa. Every change refreshes the shop ("catalog") and this
 * admin page.
 */

/** The form's spec_* fields (which ones depends on the category's kind) as {key: value or null}. */
function specFields(form: FormData): Record<string, string | null> {
  const keys = [...new Set([...form.keys()].filter((key) => key.startsWith("spec_")))];
  return Object.fromEntries(keys.map((key) => [key.slice("spec_".length), optional(form, key)]));
}

/** The API checks some fields under other names than the form uses. */
function renameFields(state: FormState): FormState {
  if (!state.fields) return state;
  const fields: Record<string, string> = {};
  for (const [name, message] of Object.entries(state.fields)) {
    const spec = /^specs\.(\w+)$/.exec(name)?.[1];
    fields[spec ? `spec_${spec}` : name === "price_paisa" ? "price" : name === "sale_price_paisa" ? "sale_price" : name] = message;
  }
  return { ...state, fields };
}

function saved(): void {
  updateTag("catalog");
  refresh();
}

/**
 * The product with its colours (JSON in "colors"): photos without a description get one made from the product's and
 * the colour's names. A new product is saved as a draft or straight into the shop ("intent", the button pressed); its
 * stock is what arrived. An existing one's stock changes with "stock_reason": received, counted or damaged.
 */
export async function saveProduct(_previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const price = number(form, "price");
  // Without a valid price the API refuses the product anyway: it is still asked, so every other problem shows too.
  const priceError = price === null || !Number.isInteger(price) || price < 1 ? "Enter the price in whole rupees, e.g. 2450." : null;
  const sale = number(form, "sale_price");
  if (sale !== null && (!Number.isInteger(sale) || sale < 1)) {
    return failure("Please check the highlighted fields.", { sale_price: "Enter the sale price in whole rupees, e.g. 1999, or leave it empty." });
  }

  const name = text(form, "name");
  const colors = jsonList<ColorPayload>(form, "colors").map((color) => ({
    ...(color.id ? { id: color.id } : {}),
    name: color.name.trim(),
    hex: color.hex || null,
    is_active: color.is_active,
    images: color.images.map((photo, index) => ({ path: photo.path, alt: photo.alt.trim() || photoAlt(name, color.name, index) })),
    pieces: Object.fromEntries(Object.entries(color.pieces).map(([size, pieces]) => [size, /^\d+$/.test(pieces) ? Number(pieces) : pieces])),
  }));
  const status = id ? text(form, "status") : text(form, "intent") === "active" ? "active" : "draft";

  const body = {
    name,
    style_no: optional(form, "style_no"),
    department_id: number(form, "department_id"),
    category_id: number(form, "category_id"),
    specs: specFields(form),
    description: text(form, "description"),
    size_system: text(form, "size_system"),
    sizes: text(form, "sizes").split(/[,;\n]/).map((size) => size.trim()).filter(Boolean),
    size_chart_id: number(form, "size_chart_id"),
    price_paisa: price !== null && priceError === null ? price * 100 : null,
    sale_price_paisa: sale === null ? null : sale * 100,
    status,
    colors,
    ...(id ? { stock_reason: text(form, "stock_reason") || "received" } : {}),
    stock_note: optional(form, "stock_note"),
  };

  let product: AdminProduct;
  try {
    product = await adminApi<AdminProduct>(id ? `/v1/admin/products/${id}` : "/v1/admin/products", { method: id ? "PUT" : "POST", body });
  } catch (error) {
    const state = renameFields(errorState(error));
    return priceError && state.fields ? { ...state, fields: { ...state.fields, price: priceError } } : state;
  }
  saved();

  if (!id) {
    const message = product.status === "active" ? "Product created and put in the shop." : "Product created as a draft.";
    return { ...success(message), redirectTo: `/admin/products/${product.id}` };
  }
  return success(product.status === "active" ? "Product saved. It is in the shop." : "Product saved.");
}

export async function deleteProduct(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/products/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  redirect("/admin/products");
}
