import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder while an account page, checkout or an order loads. */
export function AccountSkeleton({ label = "Loading your account" }: { label?: string }) {
  return (
    <div className="grid gap-6" aria-busy="true" aria-label={label}>
      <Skeleton className="h-16 w-72 max-w-full md:h-24 md:w-[28rem]" />
      <Skeleton className="h-6 w-80 max-w-full" />
      <div className="mt-4 grid gap-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    </div>
  );
}
