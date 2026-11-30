import { Drawer as BaseDrawer } from "@osmoz/ui/drawer";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "@/lib/cn";

const POPUP_CLASSES = cn(
  "fixed inset-y-0 left-0 z-50 flex w-70 max-w-full translate-x-(--drawer-swipe-movement-x) flex-col overflow-y-auto overscroll-contain border-r border-border bg-sidebar text-card-foreground shadow-xl",
  "outline-none",
  "data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
  "data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:left-auto data-[swipe-direction=right]:border-r-0 data-[swipe-direction=right]:border-l data-[swipe-direction=right]:data-ending-style:translate-x-full data-[swipe-direction=right]:data-starting-style:translate-x-full",
  "motion-safe:transition-transform motion-safe:duration-240 motion-safe:ease-drawer motion-safe:data-swiping:transition-none",
);

const BACKDROP_CLASSES =
  "fixed inset-0 z-50 bg-scrim transition-opacity duration-240 ease-drawer data-ending-style:opacity-0 data-starting-style:opacity-0";

type DrawerProps = Omit<ComponentProps<typeof BaseDrawer>, "backdropClassName">;

export const Drawer = ({ className, ...props }: DrawerProps): ReactElement => (
  <BaseDrawer
    {...props}
    backdropClassName={BACKDROP_CLASSES}
    className={cn(POPUP_CLASSES, className)}
  />
);
