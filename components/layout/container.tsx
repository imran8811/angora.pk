import { cn } from "@/lib/utils";

/** The whole page width with the shop's side margins, so everything starts under the header's first link. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("w-full px-(--gutter)", className)} {...props} />;
}
