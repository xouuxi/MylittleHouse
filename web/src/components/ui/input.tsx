import * as React from "react";
import { cn } from "@/lib/utils";

/** Champ : pilule de verre. Focus = anneau blanc + fond un peu plus clair. */
export function Champ({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "champ-verre h-10 w-full rounded-full px-[18px] text-[13.5px] text-white outline-none",
        "aria-[invalid=true]:shadow-[0_0_0_3px_rgba(255,179,188,.55)]",
        className,
      )}
      {...props}
    />
  );
}
