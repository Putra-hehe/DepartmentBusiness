import * as React from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Sonner Toaster wrapper.
 *
 * The original template referenced `next-themes` which is not required for this
 * Vite app and can cause runtime issues if no ThemeProvider is configured.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "border border-border bg-popover text-popover-foreground",
          title: "text-sm font-medium",
          description: "text-sm text-muted-foreground",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-muted text-muted-foreground",
        },
      }}
      {...props}
    />
  );
}
