import type { ReactNode } from "react";
import { RouteTransition } from "@/components/motion/route-transition";

export default function AppTemplate({ children }: { children: ReactNode }) {
  return <RouteTransition>{children}</RouteTransition>;
}
