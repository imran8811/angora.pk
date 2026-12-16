"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CheckIcon, CircleIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminForm, FormError, SelectField, SubmitButton, TextAreaField, TextField, useAdminForm } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { Panel } from "@/components/admin/page-parts";
import { ProductColors } from "@/components/admin/product-colors";
import { StockGrid } from "@/components/admin/stock-grid";
import { deleteProduct, saveProduct } from "@/lib/admin/actions/products";
import { draftColors, splitSizes, stockAfter, systemsFor, type ColorPayload, type DraftColor } from "@/lib/admin/product-draft";
import type { AdminProduct, AdminSizeChart, CatalogDefinitions, CatalogSpec, SizeSystem, StockMovement, StockReason } from "@/lib/admin/types";
import type { FormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft (not in the shop)" },
  { value: "active", label: "In the shop" },
  { value: "archived", label: "Archived (no longer sold)" },
];

/** Details that are a choice, with the values the API keeps (ProductTypes::CHOICES). */
const SPEC_CHOICES: Record<string, { value: string; label: string }[]> = {
  stretch: [
    { value: "", label: "Not set" },
    { value: "stretch", label: "Stretch" },
    { value: "non-stretch", label: "Rigid (no stretch)" },
  ],
  fabric_weight: [
    { value: "", label: "Not set" },
    { value: "light", label: "Light" },
    { value: "medium", label: "Medium" },
    { value: "heavy", label: "Heavy" },
  ],
};

/**
 * The fabric's details, under their own heading in this order and with shorter names there (owner, 2026-12-13). The
 * shop still calls them Fabric, Composition, Fabric weight and Stretch.
 */
const FABRIC_SPECS: Record<string, string> = { fabric: "Type", composition: "Composition", fabric_weight: "Weight", stretch: "Stretch" };

type ProductEditorProps = {
  /** The product being edited, or null for a new one. */
  product: AdminProduct | null;
  charts: AdminSizeChart[];
  catalog: CatalogDefinitions;
  /** The latest stock changes of the product being edited. */
  history?: StockMovement[];
};

/**
 * A product on one page (owner decision 2026-12-13): its details, sizes, colours with photos, and the stock of every
 * colour and size, all saved together. Its sizes are its department's own (Boys: length 14–38) or its category's.
 * Pages give it a key made from the saved product, so it starts afresh once a save changed something.
 */
export function ProductEditor({ product, charts, catalog, history = [] }: ProductEditorProps) {
  const editing = product !== null;
  const [departmentId, setDepartmentId] = useState(product?.department_id ?? catalog.departments[0]?.id ?? 0);
  const [categoryId, setCategoryId] = useState(product?.category_id ?? catalog.categories[0]?.id ?? 0);
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product ? String(product.price_paisa / 100) : "");
  const [sizeSystem, setSizeSystem] = useState<SizeSystem>(() => product?.size_system ?? systemsFor(catalog, departmentId, categoryId)[0]);
  const [sizes, setSizes] = useState<string[]>(product && product.size_system !== "other" ? product.sizes : []);
  const [otherSizes, setOtherSizes] = useState(product?.size_system === "other" ? product.sizes.join(", ") : "");
  const [colors, setColors] = useState<DraftColor[]>(() => draftColors(product));
  const [reason, setReason] = useState<StockReason>("received");
  const [dirty, setDirty] = useState(false);
  const rangeStart = useRef<string | null>(null);
  const touch = () => setDirty(true);

  const kindSlug = catalog.categories.find((category) => category.id === categoryId)?.kind;
  const kind = catalog.types.find((type) => type.slug === kindSlug) ?? catalog.types[0];
  const generalSpecs = kind.specs.filter((spec) => !Object.hasOwn(FABRIC_SPECS, spec.key));
  const fabricSpecs = Object.keys(FABRIC_SPECS).flatMap((key) => kind.specs.filter((spec) => spec.key === key));
  const department = catalog.departments.find((item) => item.id === departmentId);
  const systems = systemsFor(catalog, departmentId, categoryId);
  const systemLabel = (key: string) => catalog.size_systems.find((system) => system.key === key)?.label ?? key;
  const systemSizes = catalog.size_systems.find((system) => system.key === sizeSystem)?.sizes ?? null;
  const chosen = systemSizes ? systemSizes.filter((size) => sizes.includes(size)) : splitSizes(otherSizes);
  // Sizes with stock cannot go, nor can the size system change while any size has stock.
  const stocked = new Set(colors.flatMap((color) => Object.entries(color.stock).filter(([, pieces]) => pieces > 0).map(([size]) => size)));
  const locked = stocked.size > 0;

  const chooseSystem = (system: SizeSystem) => {
    if (system === sizeSystem) return;
    const list = catalog.size_systems.find((item) => item.key === system)?.sizes ?? null;
    if (list === null) {
      if (otherSizes.trim() === "") setOtherSizes(chosen.join(", "));
    } else {
      // Typed sizes stay ticked when the list has them; between two lists nothing stays ticked, as the same number
      // can mean another thing (waist 30 is not length 30).
      const typed = systemSizes === null ? splitSizes(otherSizes) : [];
      setSizes(list.filter((size) => typed.some((other) => other.toLowerCase() === size.toLowerCase())));
    }
    setSizeSystem(system);
  };
  const chooseDepartment = (id: number) => {
    setDepartmentId(id);
    if (locked) return;
    const own = catalog.departments.find((item) => item.id === id)?.size_system ?? null;
    const next = systemsFor(catalog, id, categoryId);
    if (own && own !== sizeSystem) chooseSystem(own);
    else if (!next.includes(sizeSystem)) chooseSystem(next[0]);
  };
  const chooseCategory = (id: number) => {
    setCategoryId(id);
    if (locked) return;
    const next = systemsFor(catalog, departmentId, id);
    if (!next.includes(sizeSystem)) chooseSystem(next[0]);
  };
  const toggleSize = (size: string, range: boolean) => {
    if (!systemSizes) return;
    const on = !sizes.includes(size);
    if (!on && stocked.has(size)) {
      toast.error(`Size ${size} has stock.`, { description: "Set its stock to 0 first, e.g. as damaged or counted." });
      return;
    }
    const start = rangeStart.current;
    const from = range && start !== null ? systemSizes.indexOf(start) : -1;
    const to = systemSizes.indexOf(size);
    const affected = from >= 0 ? systemSizes.slice(Math.min(from, to), Math.max(from, to) + 1) : [size];
    rangeStart.current = size;
    setSizes((current) => (on ? [...new Set([...current, ...affected])] : current.filter((other) => !affected.includes(other) || stocked.has(other))));
    touch();
  };

  const payload: ColorPayload[] = colors.map((color) => ({
    id: color.id,
    name: color.name,
    hex: color.hex,
    is_active: color.isActive,
    images: color.photos,
    pieces: Object.fromEntries(chosen.filter((size) => (color.pieces[size] ?? "") !== "").map((size) => [size, color.pieces[size]])),
  }));

  const priceValue = price.replace(/,/g, "").trim();
  const shownWithPhoto = colors.some((color) => color.isActive && color.photos.length > 0);
  const stockNow = colors.reduce((sum, color) => sum + chosen.reduce((total, size) => total + (color.stock[size] ?? 0), 0), 0);
  const stockAfterSave = colors.reduce((sum, color) => sum + chosen.reduce((total, size) => total + stockAfter(reason, color.stock[size] ?? 0, color.pieces[size]), 0), 0);
  const steps = [
    { label: "Name", done: name.trim().length >= 3, href: "#product" },
    { label: "Price", done: /^\d+$/.test(priceValue) && Number(priceValue) >= 1, href: "#price" },
    { label: "Sizes", done: chosen.length > 0, href: "#sizes" },
    { label: "A shown colour with a photo", done: shownWithPhoto, href: "#colours" },
  ];

  // Leaving the page with unsaved changes asks first (links within the admin, closing or reloading the tab).
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const click = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash) return;
      if (!window.confirm("Leave this page? The changes you made are not saved.")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);

  // After a failed save, the first problem is brought into view once it shows: the page is long.
  const save = async (previous: FormState, form: FormData): Promise<FormState> => {
    const result = await saveProduct(previous, form);
    if (result.status === "error" && result.fields) {
      const fields = Object.keys(result.fields);
      const show = (tries: number) => {
        const shown = fields.some((name) => document.querySelector(`#product-editor [name="${CSS.escape(name)}"][aria-invalid="true"]`));
        if (!shown && tries > 0) {
          window.setTimeout(() => show(tries - 1), 50);
          return;
        }
        const first = document.querySelector<HTMLElement>("#product-editor [aria-invalid='true'], #product-editor [role='alert']");
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
        if (first instanceof HTMLInputElement || first instanceof HTMLSelectElement || first instanceof HTMLTextAreaElement) first.focus({ preventScroll: true });
      };
      window.setTimeout(() => show(20), 0);
    }
    return result;
  };

  // Enter in a box doesn't save the whole page by accident (the stock grid uses it to go down).
  const blockEnter = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
  };

  return (
    <AdminForm id="product-editor" action={save} onSuccess={() => setDirty(false)} className="pb-28 lg:pb-0">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="colors" value={JSON.stringify(payload)} />
      {systems.length > 1 ? null : <input type="hidden" name="size_system" value={sizeSystem} />}
      {systemSizes ? <input type="hidden" name="sizes" value={chosen.join(", ")} /> : null}

      <div onInput={touch} onChange={touch} onKeyDown={blockEnter} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid min-w-0 gap-6">
          <Panel id="product">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Slim fit stretch jeans"
                maxLength={200}
                fieldClassName="sm:col-span-2"
                className="h-12 text-lg font-medium"
              />
              <SelectField
                label="Department"
                name="department_id"
                value={String(departmentId)}
                onChange={(event) => chooseDepartment(Number(event.target.value))}
                options={catalog.departments.map((item) => ({ value: String(item.id), label: item.name }))}
                hint={department?.size_system ? `Sizes: ${systemLabel(department.size_system).toLowerCase()}.` : undefined}
              />
              <SelectField
                label="Category"
                name="category_id"
                value={String(categoryId)}
                onChange={(event) => chooseCategory(Number(event.target.value))}
                options={catalog.categories.map((item) => ({ value: String(item.id), label: item.name }))}
                hint="Sets the details asked for below."
              />
              <TextField label="Style no." name="style_no" defaultValue={product?.style_no ?? ""} placeholder="Optional, for staff" maxLength={40} />
            </div>
          </Panel>

          <Panel
            id="sizes"
            title="Sizes"
            description={locked ? "Sizes with stock (marked with a dot) stay until their stock is 0." : "Every size the product comes in. Each colour has all of them."}
          >
            <SizesSection
              systems={systems}
              sizeSystem={sizeSystem}
              systemLabel={systemLabel}
              systemSizes={systemSizes}
              chosen={chosen}
              stocked={stocked}
              locked={locked}
              otherSizes={otherSizes}
              onSystem={(system) => {
                chooseSystem(system);
                touch();
              }}
              onToggle={toggleSize}
              onAll={(all) => {
                setSizes(all ? [...(systemSizes ?? [])] : chosen.filter((size) => stocked.has(size)));
                touch();
              }}
              onOtherSizes={setOtherSizes}
            />
            <SelectField
              key={sizeSystem}
              label="Size chart"
              name="size_chart_id"
              defaultValue={charts.some((chart) => chart.id === product?.size_chart_id && chart.size_system === sizeSystem) ? String(product?.size_chart_id) : ""}
              options={[{ value: "", label: "None" }, ...charts.filter((chart) => chart.size_system === sizeSystem).map((chart) => ({ value: String(chart.id), label: chart.name }))]}
              hint="Shown to customers as the size guide. Charts for these sizes, kept under Size charts."
              fieldClassName="mt-5 sm:max-w-sm"
            />
          </Panel>

          <Panel id="colours" title="Colours and photos" description="In the order the shop shows them. The first photo of a colour is the one in lists.">
            <ProductColors
              colors={colors}
              onChange={(update) => {
                setColors(update);
                touch();
              }}
              productName={name}
            />
          </Panel>

          <Panel
            id="stock"
            title="Stock"
            description={editing ? `${stockNow} piece${stockNow === 1 ? "" : "s"} in stock. The shop shows a size as sold out when it has none.` : "Pieces in stock of each colour and size. Sizes left empty show as sold out."}
          >
            <StockGrid
              colors={colors}
              sizes={chosen}
              editing={editing}
              reason={reason}
              onReason={(next) => {
                setReason(next);
                touch();
              }}
              onPieces={(key, change) => {
                setColors((current) => current.map((color) => (color.key === key ? { ...color, pieces: change(color.pieces) } : color)));
                touch();
              }}
              history={history}
            />
          </Panel>

          <Panel id="details" title="Details" description="Shown on the product page. Pick a suggestion or type your own; leave empty what does not apply.">
            <div className="grid gap-4 sm:grid-cols-2">
              {generalSpecs.map((spec) => (
                <SpecField key={spec.key} spec={spec} defaultValue={product?.specs[spec.key] ?? ""} />
              ))}
            </div>
            {fabricSpecs.length > 0 ? (
              <div className="mt-6 border-t pt-5">
                <h3 className="mb-4 text-sm font-semibold text-denim-950">Fabric</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {fabricSpecs.map((spec) => (
                    <SpecField key={spec.key} spec={spec} label={FABRIC_SPECS[spec.key]} defaultValue={product?.specs[spec.key] ?? ""} />
                  ))}
                </div>
              </div>
            ) : null}
          </Panel>

          <Panel id="description">
            <TextAreaField
              label="Description"
              name="description"
              defaultValue={product?.description ?? ""}
              rows={6}
              maxLength={5000}
              placeholder="What customers should know: the fabric, the fit, how it feels…"
              hint="Plain text. Leave an empty line between paragraphs."
            />
          </Panel>
        </div>

        <aside className="grid gap-6 lg:sticky lg:top-6">
          <Panel id="price">
            <div className="grid gap-4">
              <TextField
                label="Price (Rs)"
                name="price"
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="e.g. 2450"
                hint="The same for every colour and size."
              />
              <TextField
                label="Sale price (Rs)"
                name="sale_price"
                inputMode="numeric"
                defaultValue={product?.sale_price_paisa ? String(product.sale_price_paisa / 100) : ""}
                placeholder="Not on sale"
                hint="While it is set, customers pay it and see the price struck through."
              />
              {product ? <SelectField label="Status" name="status" defaultValue={product.status} options={STATUS_OPTIONS} /> : null}
            </div>
          </Panel>

          <Panel>
            <h2 className="text-sm font-medium">Ready for the shop</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {steps.map((step) => (
                <li key={step.label}>
                  <a href={step.href} className="flex items-center gap-2 hover:text-denim-600">
                    {step.done ? (
                      <CheckIcon className="size-4 shrink-0 text-emerald-600" aria-label="Done:" />
                    ) : (
                      <CircleIcon className="size-4 shrink-0 text-stitch-500" aria-label="To do:" />
                    )}
                    <span className={cn(step.done && "text-muted-foreground")}>{step.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
              {colors.length} colour{colors.length === 1 ? "" : "s"} × {chosen.length} size{chosen.length === 1 ? "" : "s"} = {colors.length * chosen.length} variation
              {colors.length * chosen.length === 1 ? "" : "s"}.{" "}
              {editing && stockAfterSave !== stockNow
                ? `Stock ${stockNow} → ${stockAfterSave} pieces once saved.`
                : stockAfterSave > 0
                  ? `${stockAfterSave} piece${stockAfterSave === 1 ? "" : "s"} in stock.`
                  : "No stock yet: every size shows as sold out."}
            </p>
            <div className="mt-4 hidden gap-3 lg:grid">
              <FormError />
              <SaveButtons editing={editing} canGoLive={shownWithPhoto} />
            </div>
          </Panel>

          {product ? (
            <DeleteButton
              label="Delete product"
              title={`Delete “${product.name}”?`}
              description="Only possible without stock. The product, its colours and photos are removed. To stop selling a product, archive it instead."
              onConfirm={() => deleteProduct(product.id)}
            />
          ) : null}
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(7,12,31,0.06)] backdrop-blur lg:hidden">
        <FormError className="mb-2" />
        <SaveButtons editing={editing} canGoLive={shownWithPhoto} compact />
      </div>
    </AdminForm>
  );
}

function SizesSection({
  systems,
  sizeSystem,
  systemLabel,
  systemSizes,
  chosen,
  stocked,
  locked,
  otherSizes,
  onSystem,
  onToggle,
  onAll,
  onOtherSizes,
}: {
  systems: SizeSystem[];
  sizeSystem: SizeSystem;
  systemLabel: (key: string) => string;
  systemSizes: string[] | null;
  chosen: string[];
  stocked: Set<string>;
  locked: boolean;
  otherSizes: string;
  onSystem: (system: SizeSystem) => void;
  onToggle: (size: string, range: boolean) => void;
  onAll: (all: boolean) => void;
  onOtherSizes: (text: string) => void;
}) {
  const { state } = useAdminForm();
  const systemError = state.fields?.size_system;
  const sizesError = state.fields?.sizes;

  return (
    <div className="grid gap-4">
      {systems.length > 1 ? (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Size system</legend>
          <div className="flex flex-wrap gap-1.5">
            {[...new Set([...systems, sizeSystem])].map((key) => (
              <label key={key} className={cn("cursor-pointer", locked && key !== sizeSystem && "cursor-not-allowed opacity-50")}>
                <input
                  type="radio"
                  name="size_system"
                  value={key}
                  checked={key === sizeSystem}
                  disabled={locked && key !== sizeSystem}
                  onChange={() => onSystem(key)}
                  className="peer sr-only"
                />
                <span className="inline-flex h-9 items-center rounded-full border border-input bg-white px-3.5 text-sm transition-colors peer-checked:border-denim-900 peer-checked:bg-denim-900 peer-checked:text-white peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40 hover:border-denim-300">
                  {systemLabel(key)}
                </span>
              </label>
            ))}
          </div>
          {locked ? <p className="mt-2 text-xs text-muted-foreground">The size system can change once no size has stock.</p> : null}
        </fieldset>
      ) : null}
      {systemError ? <p className="text-sm text-destructive">{systemError}</p> : null}
      {!systems.includes(sizeSystem) && !systemError ? (
        <p className="text-sm text-stitch-700">{systemLabel(sizeSystem)} sizes don’t belong to this department and category. They can change once no size has stock.</p>
      ) : null}

      {systemSizes ? (
        <div className="grid gap-2" role="group" aria-label="Sizes" aria-describedby="sizes-note">
          <div className="flex flex-wrap gap-1.5">
            {systemSizes.map((size) => {
              const on = chosen.includes(size);
              const hasStock = on && stocked.has(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={on}
                  onClick={(event) => onToggle(size, event.shiftKey)}
                  title={hasStock ? "Has stock" : undefined}
                  className={cn(
                    "relative inline-flex h-9 min-w-11 items-center justify-center rounded-lg border px-2.5 font-mono text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                    on ? "border-denim-900 bg-denim-900 text-white" : "border-input bg-white hover:border-denim-300",
                  )}
                >
                  {size}
                  {hasStock ? (
                    <>
                      <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-stitch-500 ring-2 ring-white" aria-hidden />
                      <span className="sr-only">, has stock</span>
                    </>
                  ) : null}
                </button>
              );
            })}
          </div>
          <p id="sizes-note" className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", sizesError ? "text-sm text-destructive" : "text-xs text-muted-foreground")}>
            <span>{sizesError ?? `${chosen.length} chosen. Shift-click a second size to choose the ones between.`}</span>
            <button type="button" onClick={() => onAll(true)} className="text-xs font-medium text-denim-600 hover:underline">
              All
            </button>
            <button type="button" onClick={() => onAll(false)} className="text-xs font-medium text-denim-600 hover:underline">
              None
            </button>
          </p>
        </div>
      ) : (
        <TextField
          label="Sizes"
          name="sizes"
          value={otherSizes}
          onChange={(event) => onOtherSizes(event.target.value)}
          placeholder="e.g. One size"
          hint="In order, separated by commas."
        />
      )}
    </div>
  );
}

/** New: "Save and put in the shop" (needs a shown colour with a photo) or "Save as draft". Editing: one button. */
function SaveButtons({ editing, canGoLive, compact = false }: { editing: boolean; canGoLive: boolean; compact?: boolean }) {
  const { pending } = useAdminForm();
  const [intent, setIntent] = useState<"active" | "draft">("active");
  if (editing) return <SubmitButton className="w-full">Save changes</SubmitButton>;
  const spinner = (which: string) => (pending && intent === which ? <Loader2Icon className="animate-spin" /> : null);
  return (
    <div className={cn("grid gap-2", compact && "grid-cols-2")}>
      <Button type="submit" name="intent" value="active" disabled={pending || !canGoLive} onClick={() => setIntent("active")} className={cn(compact && "px-3")}>
        {spinner("active")}
        {compact ? "Put in the shop" : "Save and put in the shop"}
      </Button>
      <Button type="submit" name="intent" value="draft" variant="outline" disabled={pending} onClick={() => setIntent("draft")} className={cn(compact && "px-3")}>
        {spinner("draft")}
        Save as draft
      </Button>
      {canGoLive || compact ? null : <p className="text-xs text-muted-foreground">To go in the shop, it needs a shown colour with a photo.</p>}
    </div>
  );
}

/**
 * A spec with the kind's suggested values (a text field with a list, so other text is allowed too), or a choice
 * (stretch, fabric weight). `label` replaces the kind's name for it, e.g. "Type" under the Fabric heading.
 */
function SpecField({ spec, label = spec.label, defaultValue }: { spec: CatalogSpec; label?: string; defaultValue: string }) {
  const choices = SPEC_CHOICES[spec.key];
  if (choices) return <SelectField label={label} name={`spec_${spec.key}`} defaultValue={defaultValue} options={choices} />;
  const listId = `suggestions-${spec.key}`;
  return (
    <>
      <TextField
        label={label}
        name={`spec_${spec.key}`}
        defaultValue={defaultValue}
        list={spec.suggestions.length > 0 ? listId : undefined}
        placeholder={spec.suggestions.length > 0 ? `e.g. ${spec.suggestions.slice(0, 2).join(", ")}` : undefined}
        maxLength={spec.max}
        autoComplete="off"
      />
      {spec.suggestions.length > 0 ? (
        <datalist id={listId}>
          {spec.suggestions.map((value) => (
            <option key={value} value={value} />
          ))}
        </datalist>
      ) : null}
    </>
  );
}
