"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";
import Image from "next/image";
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ImagePlusIcon, Loader2Icon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAdminForm } from "@/components/admin/form";
import { inputClass } from "@/components/admin/styles";
import { uploadImage } from "@/lib/admin/actions/uploads";
import { COLOR_PRESETS, MAX_PHOTOS, newColor, photoAlt, presetHex, type DraftColor, type DraftPhoto } from "@/lib/admin/product-draft";
import { prepareImage } from "@/lib/prepare-image";
import { cn } from "@/lib/utils";

type ColorsUpdate = (update: (colors: DraftColor[]) => DraftColor[]) => void;

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * The product's colours in shop order, each with its swatch, name, photos and whether the shop shows it. Changes stay
 * on the page until the product is saved. Errors come back per colour, e.g. "colors.1.name".
 */
export function ProductColors({ colors, onChange, productName }: { colors: DraftColor[]; onChange: ColorsUpdate; productName: string }) {
  const { state } = useAdminForm();
  const [focusKey, setFocusKey] = useState<string | null>(null);

  const update = (key: string, change: (color: DraftColor) => Partial<DraftColor>) =>
    onChange((current) => current.map((color) => (color.key === key ? { ...color, ...change(color) } : color)));

  const move = (index: number, offset: number) =>
    onChange((current) => {
      const next = [...current];
      const [color] = next.splice(index, 1);
      next.splice(index + offset, 0, color);
      return next;
    });

  const remove = (color: DraftColor, index: number) => {
    const label = color.name.trim() || `Colour ${index + 1}`;
    const pieces = Object.values(color.stock).reduce((sum, stock) => sum + stock, 0);
    if (pieces > 0) {
      toast.error(`${label} has ${pieces} piece${pieces === 1 ? "" : "s"} in stock.`, {
        description: "Switch it to Hidden instead, or set its stock to 0 first.",
      });
      return;
    }
    onChange((current) => current.filter((other) => other.key !== color.key));
    toast(color.id ? `${label} will be deleted when you save.` : `${label} removed.`, {
      action: {
        label: "Undo",
        onClick: () =>
          onChange((current) => {
            const next = [...current];
            next.splice(Math.min(index, next.length), 0, color);
            return next;
          }),
      },
    });
  };

  const add = () => {
    const color = newColor();
    setFocusKey(color.key);
    onChange((current) => [...current, color]);
  };

  return (
    <div className="grid gap-3">
      {state.fields?.colors ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.fields.colors}
        </p>
      ) : null}
      {colors.length > 0 ? (
        <ol className="grid gap-3">
          {colors.map((color, index) => (
            <ColorCard
              key={color.key}
              color={color}
              index={index}
              count={colors.length}
              productName={productName}
              autoFocus={color.key === focusKey}
              onUpdate={(change) => update(color.key, change)}
              onMove={(offset) => move(index, offset)}
              onRemove={() => remove(color, index)}
            />
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">No colours yet. A product needs one, with a photo, to be in the shop.</p>
      )}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <PlusIcon /> Add colour
        </Button>
      </div>
      <datalist id="colour-names">
        {COLOR_PRESETS.map((preset) => (
          <option key={preset.name} value={preset.name} />
        ))}
      </datalist>
    </div>
  );
}

function ColorCard({
  color,
  index,
  count,
  productName,
  autoFocus,
  onUpdate,
  onMove,
  onRemove,
}: {
  color: DraftColor;
  index: number;
  count: number;
  productName: string;
  autoFocus: boolean;
  onUpdate: (change: (color: DraftColor) => Partial<DraftColor>) => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
}) {
  const { state } = useAdminForm();
  const prefix = `colors.${index}`;
  const nameError = state.fields?.[`${prefix}.name`];
  const label = color.name.trim() || `Colour ${index + 1}`;

  return (
    <li className={cn("rounded-xl border p-3 sm:p-4", color.isActive ? "bg-white" : "bg-cotton-50")}>
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <label
          title="Swatch colour: click to pick it"
          className="relative mt-0.5 size-9 shrink-0 cursor-pointer rounded-full ring-1 ring-black/15 focus-within:ring-3 focus-within:ring-ring/40"
          style={{ backgroundColor: color.hex }}
        >
          <span className="sr-only">Swatch of {label}</span>
          <input
            type="color"
            value={color.hex}
            onChange={(event) => onUpdate(() => ({ hex: event.target.value, hexPicked: true }))}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <div className="grid min-w-44 flex-1 gap-1">
          <input
            name={`${prefix}.name`}
            value={color.name}
            onChange={(event) => {
              const name = event.target.value;
              onUpdate((current) => ({ name, hex: current.hexPicked ? current.hex : (presetHex(name) ?? current.hex) }));
            }}
            list="colour-names"
            placeholder="Colour name, e.g. Mid blue"
            aria-label={`Colour ${index + 1}: name`}
            aria-invalid={nameError ? true : undefined}
            maxLength={80}
            autoComplete="off"
            autoFocus={autoFocus}
            className={inputClass}
          />
          {nameError ? <p className="text-sm text-destructive">{nameError}</p> : null}
        </div>
        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm">
          <Switch checked={color.isActive} onCheckedChange={(checked) => onUpdate(() => ({ isActive: checked }))} aria-label={`Show ${label} in the shop`} />
          <span className={cn("w-14", !color.isActive && "text-muted-foreground")}>{color.isActive ? "Shown" : "Hidden"}</span>
        </label>
        <div className="flex h-10 items-center">
          <Button type="button" variant="ghost" size="icon-sm" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${label} up`} title="Move up">
            <ArrowUpIcon />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${label} down`} title="Move down">
            <ArrowDownIcon />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove} aria-label={`Remove ${label}`} title="Remove">
            <Trash2Icon />
          </Button>
        </div>
      </div>
      <PhotoStrip
        photos={color.photos}
        onPhotos={(change) => onUpdate((current) => ({ photos: change(current.photos) }))}
        prefix={prefix}
        productName={productName}
        colorName={color.name}
      />
    </li>
  );
}

/**
 * A colour's photos in order, the first being the one in lists. Several can be chosen or dropped at once; each is
 * made smaller in the browser and uploaded in turn.
 */
function PhotoStrip({
  photos,
  onPhotos,
  prefix,
  productName,
  colorName,
}: {
  photos: DraftPhoto[];
  onPhotos: (change: (photos: DraftPhoto[]) => DraftPhoto[]) => void;
  prefix: string;
  productName: string;
  colorName: string;
}) {
  const { state } = useAdminForm();
  const [uploading, setUploading] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const altErrors = photos.map((_, index) => state.fields?.[`${prefix}.images.${index}.alt`]);
  const errors = [state.fields?.[`${prefix}.images`], ...photos.map((_, index) => state.fields?.[`${prefix}.images.${index}.path`])].filter(Boolean);

  async function addFiles(files: File[]) {
    const images = files.filter((file) => PHOTO_TYPES.includes(file.type));
    const batch = images.slice(0, Math.max(MAX_PHOTOS - photos.length - uploading, 0));
    setProblem(
      images.length < files.length ? "Only JPEG, PNG and WebP photos can be added." : batch.length < images.length ? `A colour can have up to ${MAX_PHOTOS} photos.` : null,
    );
    if (batch.length === 0) return;
    setUploading((current) => current + batch.length);
    for (const file of batch) {
      try {
        const data = new FormData();
        data.set("folder", "products");
        data.set("file", await prepareImage(file));
        const result = await uploadImage(data);
        if (result.ok) onPhotos((current) => [...current, { path: result.upload.path, alt: "" }]);
        else setProblem(`${file.name}: ${result.error}`);
      } catch {
        setProblem(`${file.name}: the upload failed. Check your connection and try again.`);
      } finally {
        setUploading((current) => current - 1);
      }
    }
  }

  const move = (index: number, offset: number) =>
    onPhotos((current) => {
      const next = [...current];
      const [photo] = next.splice(index, 1);
      next.splice(index + offset, 0, photo);
      return next;
    });

  const dropHandlers = {
    onDragOver: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      setDragging(false);
      void addFiles(Array.from(event.dataTransfer.files));
    },
  };

  return (
    <div className={cn("mt-3 rounded-lg transition-colors", dragging && "bg-denim-50 ring-2 ring-denim-300")} {...dropHandlers}>
      <ul className="flex flex-wrap gap-2">
        {photos.map((photo, index) => (
          <li key={photo.path} className="relative aspect-[3/4] w-20 overflow-hidden rounded-lg border bg-cotton-100 sm:w-24">
            <Image src={`/${photo.path}`} alt="" fill sizes="96px" className="object-cover" />
            {index === 0 ? <span className="absolute top-1 left-1 rounded-full bg-denim-900/85 px-1.5 py-0.5 text-[10px] font-medium text-white">Main</span> : null}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-linear-to-t from-black/45 to-transparent p-1">
              <PhotoButton label={`Move photo ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowLeftIcon />
              </PhotoButton>
              <PhotoButton label={`Move photo ${index + 1} later`} disabled={index === photos.length - 1} onClick={() => move(index, 1)}>
                <ArrowRightIcon />
              </PhotoButton>
              <PhotoButton label={`Remove photo ${index + 1}`} onClick={() => onPhotos((current) => current.filter((other) => other.path !== photo.path))}>
                <XIcon />
              </PhotoButton>
            </div>
          </li>
        ))}
        {Array.from({ length: uploading }, (_, index) => (
          <li key={`uploading-${index}`} className="grid aspect-[3/4] w-20 place-items-center rounded-lg border border-dashed bg-cotton-50 sm:w-24">
            <Loader2Icon className="size-5 animate-spin text-muted-foreground" aria-label="Uploading" />
          </li>
        ))}
        {photos.length + uploading < MAX_PHOTOS ? (
          <li>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className={cn(
                "flex aspect-[3/4] w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input px-1 text-center text-xs text-muted-foreground transition-colors outline-none hover:border-denim-300 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 sm:w-24",
                dragging && "border-denim-400 text-denim-700",
              )}
            >
              <ImagePlusIcon className="size-5" />
              {dragging ? "Drop here" : photos.length === 0 ? "Add photos" : "More"}
            </button>
          </li>
        ) : null}
      </ul>
      <input
        ref={fileInput}
        type="file"
        multiple
        accept={PHOTO_TYPES.join(",")}
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void addFiles(files);
        }}
      />
      {problem ? <p className="mt-2 text-sm text-destructive">{problem}</p> : null}
      {errors.map((error) => (
        <p key={error} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ))}
      {photos.length > 0 ? (
        <details open={altErrors.some(Boolean) || undefined} className="mt-2">
          <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">Photo descriptions</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {photos.map((photo, index) => (
              <label key={photo.path} className="grid gap-1 text-xs">
                <span className="text-muted-foreground">
                  Photo {index + 1}
                  {index === 0 ? " (main)" : ""}
                </span>
                <input
                  name={`${prefix}.images.${index}.alt`}
                  value={photo.alt}
                  onChange={(event) => {
                    const alt = event.target.value;
                    onPhotos((current) => current.map((other) => (other.path === photo.path ? { ...other, alt } : other)));
                  }}
                  placeholder={photoAlt(productName, colorName, index)}
                  aria-invalid={altErrors[index] ? true : undefined}
                  maxLength={200}
                  className={inputClass}
                />
                {altErrors[index] ? <span className="text-sm text-destructive">{altErrors[index]}</span> : null}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Read out to customers who can’t see the photos, and used by search engines. Left empty, the grey text is used.</p>
        </details>
      ) : null}
    </div>
  );
}

function PhotoButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-6 place-items-center rounded-full bg-white/90 text-denim-900 shadow-sm hover:bg-white disabled:opacity-30 [&_svg]:size-3"
    >
      {children}
    </button>
  );
}
