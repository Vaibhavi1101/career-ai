
import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-xl border border-input bg-background px-3 py-3 text-sm text-foreground font-sans shadow-sm",
        "placeholder:text-muted-foreground",
        "transition-all duration-200 outline-none",
        "hover:border-blue-400",
        "focus-visible:border-blue-500 focus-visible:ring-3 focus-visible:ring-blue-500/15",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };