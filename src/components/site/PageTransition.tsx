import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Soft fade-and-rise when a page mounts. It runs from CSS, so server-rendered content is visible
 * without waiting for JavaScript. Reduced-motion users get no motion (global rule in styles.css).
 */
export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("animate-page-in", className)}>{children}</div>;
}
