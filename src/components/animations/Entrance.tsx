import { cn } from "@/lib/utils";

/**
 * Above-the-fold entrance animation implemented in CSS, so content renders
 * without waiting for JavaScript (better LCP) and honors reduced motion.
 */
export function Entrance({
  children,
  delay = 0,
  dir = "up",
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  dir?: "up" | "left" | "right";
  className?: string;
}) {
  return (
    <div className={cn(dir === "right" ? "enter-right" : dir === "left" ? "enter-left" : "enter-up", className)} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}
