"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { AddressFields } from "@/components/account/address-fields";
import { ActionForm, CheckboxInput, FormMessage, SubmitButton } from "@/components/forms/action-form";
import { sectionTitleClass } from "@/components/forms/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteAddress, saveAddress } from "@/lib/account/actions/profile";
import type { Address } from "@/lib/account/types";

/** The customer's delivery addresses: add, edit, make default, delete. */
export function AddressBook({ addresses }: { addresses: Address[] }) {
  // null: closed · "new": add an address · a number: edit that address
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const current = typeof editing === "number" ? addresses.find((address) => address.id === editing) : undefined;

  return (
    <>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
        {addresses.map((address) => (
          <AddressCard key={address.id} address={address} onEdit={() => setEditing(address.id)} />
        ))}
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="flex min-h-48 items-end gap-2 border border-edge p-5 text-lg font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper sm:p-6"
        >
          <Plus aria-hidden className="mb-0.5 size-5" /> Add an address
        </button>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[92svh] overflow-y-auto p-5 text-base sm:max-w-2xl sm:p-7">
          <DialogHeader>
            <DialogTitle className={sectionTitleClass}>{editing === "new" ? "Add an address" : "Edit address"}</DialogTitle>
            <DialogDescription>Where we deliver your order.</DialogDescription>
          </DialogHeader>
          {editing !== null ? (
            <ActionForm
              key={String(editing)}
              action={saveAddress.bind(null, typeof editing === "number" ? editing : null)}
              onSuccess={() => setEditing(null)}
              className="grid grid-cols-1 gap-5"
            >
              <AddressFields address={current} />
              {!current?.is_default ? <CheckboxInput name="is_default" label="Use this as my default delivery address" defaultChecked={addresses.length === 0} /> : null}
              <FormMessage />
              <div className="flex gap-2">
                <SubmitButton pendingLabel="Saving…">Save address</SubmitButton>
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              </div>
            </ActionForm>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddressCard({ address, onEdit }: { address: Address; onEdit: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-48 flex-col bg-tile p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-lg font-medium">{address.name}</p>
        {address.is_default ? <span className="shrink-0 bg-pop px-2.5 py-1 text-sm font-medium text-on-pop">Default</span> : null}
      </div>
      <address className="mt-2 flex-1 leading-relaxed not-italic">
        {address.line1}
        {address.line2 ? `, ${address.line2}` : ""}
        <br />
        {[address.city, address.postal_code].filter(Boolean).join(" ")}
        <br />
        {address.phone}
      </address>
      {error ? <p className="mt-2 text-bad">{error}</p> : null}
      <div className="mt-4 flex gap-6 font-medium">
        <button type="button" onClick={onEdit} className="min-h-11 underline underline-offset-4 hover:text-key">
          Edit
        </button>
        <button
          type="button"
          disabled={pending}
          className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4 hover:text-key disabled:opacity-60"
          onClick={() => {
            if (!window.confirm(`Delete this address (${address.line1})?`)) return;
            startTransition(async () => {
              const result = await deleteAddress(address.id);
              if (result.status === "error") setError(result.message ?? "The address could not be deleted.");
            });
          }}
        >
          {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null} Delete
        </button>
      </div>
    </div>
  );
}
