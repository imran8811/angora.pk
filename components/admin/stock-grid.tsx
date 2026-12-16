"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { CopyIcon } from "lucide-react";
import { TextField, useAdminForm } from "@/components/admin/form";
import { inputClass } from "@/components/admin/styles";
import { entryPieces, stockAfter, type DraftColor } from "@/lib/admin/product-draft";
import { formatDateTime } from "@/lib/admin/time";
import type { StockMovement, StockReason } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

const REASONS: { value: StockReason; label: string; hint: string }[] = [
  { value: "received", label: "Received", hint: "Pieces that arrived are added to the stock." },
  { value: "counted", label: "Counted", hint: "The pieces counted become the stock." },
  { value: "damaged", label: "Damaged or lost", hint: "These pieces are taken out of the stock." },
];

const REASON_LABELS: Record<string, string> = {
  received: "Received",
  counted: "Counted",
  damaged: "Damaged or lost",
  sold: "Sold",
  cancelled: "Order cancelled",
  undelivered: "Undelivered",
  returned: "Returned",
};

type PiecesUpdate = (key: string, change: (pieces: Record<string, string>) => Record<string, string>) => void;

/**
 * Stock for every colour (rows) and size (columns). For a new product the boxes are the pieces in stock; for one being
 * edited they are pieces received, counted or damaged, with the stock now and after the change shown under each box.
 * Tab moves along a row, Enter goes down; numbers pasted from a spreadsheet fill the boxes to the right and below.
 */
export function StockGrid({
  colors,
  sizes,
  editing,
  reason,
  onReason,
  onPieces,
  history,
}: {
  colors: DraftColor[];
  sizes: string[];
  editing: boolean;
  reason: StockReason;
  onReason: (reason: StockReason) => void;
  onPieces: PiecesUpdate;
  history: StockMovement[];
}) {
  const { state } = useAdminForm();
  const table = useRef<HTMLTableElement>(null);
  const current = REASONS.find((option) => option.value === reason) ?? REASONS[0];

  const focusCell = (row: number, col: number): boolean => {
    const input = table.current?.querySelector<HTMLInputElement>(`input[data-row="${row}"][data-col="${col}"]`);
    if (!input) return false;
    input.focus();
    input.select();
    return true;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
    if (event.key === "Enter" || event.key === "ArrowDown") {
      event.preventDefault();
      // Enter at the bottom of a column goes on to the top of the next one.
      if (!focusCell(row + 1, col) && event.key === "Enter") focusCell(0, col + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusCell(row - 1, col);
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>, row: number, col: number) => {
    const lines = event.clipboardData
      .getData("text")
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim().split(/[\t,; ]+/));
    if (lines.length === 1 && lines[0].length === 1) return;
    event.preventDefault();
    lines.forEach((cells, offset) => {
      const color = colors[row + offset];
      if (!color) return;
      onPieces(color.key, (pieces) => {
        const next = { ...pieces };
        cells.forEach((cell, step) => {
          const size = sizes[col + step];
          if (size !== undefined) next[size] = cell.replace(/\D/g, "").slice(0, 6);
        });
        return next;
      });
    });
  };

  if (sizes.length === 0 || colors.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
        {sizes.length === 0 ? "Choose the sizes first" : "Add a colour first"}: the grid then has a box for every colour and size.
      </p>
    );
  }

  const columnTotals = sizes.map((size) => ({
    now: colors.reduce((sum, color) => sum + (color.stock[size] ?? 0), 0),
    after: colors.reduce((sum, color) => sum + stockAfter(reason, color.stock[size] ?? 0, color.pieces[size]), 0),
  }));

  return (
    <div className="grid gap-4">
      {editing ? (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">What happened?</legend>
          <div className="flex flex-wrap gap-1.5">
            {REASONS.map((option) => (
              <label key={option.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="stock_reason"
                  value={option.value}
                  checked={reason === option.value}
                  onChange={() => onReason(option.value)}
                  className="peer sr-only"
                />
                <span className="inline-flex h-9 items-center rounded-full border border-input bg-white px-3.5 text-sm transition-colors peer-checked:border-denim-900 peer-checked:bg-denim-900 peer-checked:text-white peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40 hover:border-denim-300">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{current.hint} Leave a box empty to keep that size as it is.</p>
        </fieldset>
      ) : null}

      <div className="overflow-x-auto rounded-xl border">
        <table ref={table} className="w-full border-collapse text-sm">
          <thead className="bg-cotton-50">
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-cotton-50 px-3 py-2 text-left font-medium">
                Colour
              </th>
              {sizes.map((size) => (
                <th key={size} scope="col" className="px-1 py-2 text-center font-mono font-medium">
                  {size}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {colors.map((color, row) => {
              const label = color.name.trim() || `Colour ${row + 1}`;
              const now = sizes.reduce((sum, size) => sum + (color.stock[size] ?? 0), 0);
              const after = sizes.reduce((sum, size) => sum + stockAfter(reason, color.stock[size] ?? 0, color.pieces[size]), 0);
              return (
                <tr key={color.key} className="border-t">
                  <th scope="row" className="sticky left-0 z-10 bg-white px-3 py-1.5 text-left align-top font-normal">
                    <span className="flex h-9 items-center gap-2">
                      <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/15" style={{ backgroundColor: color.hex }} />
                      <span className="max-w-28 truncate font-medium">{label}</span>
                      {row > 0 ? (
                        <button
                          type="button"
                          onClick={() => onPieces(color.key, () => ({ ...colors[row - 1].pieces }))}
                          aria-label={`${label}: same pieces as the row above`}
                          title="Same as the row above"
                          className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <CopyIcon className="size-3.5" />
                        </button>
                      ) : null}
                    </span>
                    {color.isActive ? null : <span className="block text-xs text-muted-foreground">Hidden</span>}
                  </th>
                  {sizes.map((size, col) => {
                    const stock = color.stock[size] ?? 0;
                    const entry = color.pieces[size] ?? "";
                    const pieces = entryPieces(entry);
                    const error = state.fields?.[`colors.${row}.pieces.${size}`];
                    const tooMany = editing && reason === "damaged" && pieces !== null && pieces > stock;
                    return (
                      <td key={size} className="px-1 py-1.5 text-center align-top">
                        <input
                          name={`colors.${row}.pieces.${size}`}
                          data-row={row}
                          data-col={col}
                          value={entry}
                          onChange={(event) => {
                            const value = event.target.value.replace(/\D/g, "").slice(0, 6);
                            onPieces(color.key, (current) => ({ ...current, [size]: value }));
                          }}
                          onKeyDown={(event) => onKeyDown(event, row, col)}
                          onPaste={(event) => onPaste(event, row, col)}
                          onFocus={(event) => event.target.select()}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder={editing ? "" : "0"}
                          aria-label={`${label}, size ${size}`}
                          aria-invalid={error || tooMany ? true : undefined}
                          className={cn(inputClass, "h-9 w-14 px-1 text-center tabular-nums")}
                        />
                        {error ? (
                          <span className="mx-auto mt-0.5 block max-w-20 text-[11px] leading-tight text-destructive">{error}</span>
                        ) : editing ? (
                          <span className={cn("mt-0.5 block text-[11px] leading-tight tabular-nums", tooMany ? "text-destructive" : "text-muted-foreground")}>
                            {tooMany ? `only ${stock}` : pieces === null ? `now ${stock}` : `${stock} → ${stockAfter(reason, stock, entry)}`}
                          </span>
                        ) : null}
                      </td>
                    );
                  })}
                  <td className="px-3 py-1.5 text-right align-top font-medium tabular-nums">
                    <span className="flex h-9 items-center justify-end">{editing && after !== now ? `${now} → ${after}` : after}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {colors.length > 1 ? (
            <tfoot className="border-t bg-cotton-50">
              <tr>
                <th scope="row" className="sticky left-0 z-10 bg-cotton-50 px-3 py-2 text-left font-medium">
                  Total
                </th>
                {columnTotals.map((total, col) => (
                  <td key={sizes[col]} className="px-1 py-2 text-center font-medium tabular-nums">
                    {editing && total.after !== total.now ? `${total.now}→${total.after}` : total.after}
                  </td>
                ))}
                <td className="px-3 py-2 text-right font-semibold tabular-nums">
                  {(() => {
                    const now = columnTotals.reduce((sum, total) => sum + total.now, 0);
                    const after = columnTotals.reduce((sum, total) => sum + total.after, 0);
                    return editing && after !== now ? `${now} → ${after}` : after;
                  })()}
                </td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      <div className="grid gap-x-6 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-start">
        <TextField label="Note for the stock history" name="stock_note" maxLength={255} placeholder="Optional, e.g. the delivery or why" />
        <p className="text-xs leading-relaxed text-muted-foreground sm:pt-7">
          Tab moves along a row and Enter goes down. Numbers copied from a spreadsheet fill the boxes to the right and below. The copy button repeats the row above.
        </p>
      </div>

      {history.length > 0 ? (
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium">Latest stock changes</summary>
          <ul className="mt-2 divide-y rounded-xl border text-sm">
            {history.map((movement) => (
              <li key={movement.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3 py-2">
                <span className={cn("w-12 font-mono font-medium tabular-nums", movement.change > 0 ? "text-emerald-700" : "text-destructive")}>
                  {movement.change > 0 ? `+${movement.change}` : movement.change}
                </span>
                <span>
                  {movement.color}, size <span className="font-mono">{movement.size}</span>: {REASON_LABELS[movement.reason] ?? movement.reason}
                  {movement.order_no ? ` (order ${movement.order_no})` : ""}, now {movement.stock_after}
                </span>
                {movement.note ? <span className="text-muted-foreground">“{movement.note}”</span> : null}
                <span className="ml-auto text-xs text-muted-foreground">
                  {formatDateTime(movement.created_at)}
                  {movement.staff ? ` · ${movement.staff}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
