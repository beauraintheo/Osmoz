import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { useRef } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";

import { initialFocus } from "./initial-focus";

interface DrawerProps {
  backdropClassName?: string;
  children: ReactNode;
  className?: string;
  label: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  side?: "left" | "right";
  style?: CSSProperties;
  trigger: ReactElement;
}

export const Drawer = ({
  backdropClassName,
  children,
  className,
  label,
  onOpenChange,
  open,
  side = "left",
  style,
  trigger,
}: DrawerProps): ReactElement => {
  const popup = useRef<HTMLDivElement>(null);

  return (
    <BaseDrawer.Root onOpenChange={onOpenChange} open={open} swipeDirection={side}>
      <BaseDrawer.Trigger render={trigger} />
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={backdropClassName} />
        <BaseDrawer.Viewport>
          <BaseDrawer.Popup
            aria-label={label}
            className={className}
            initialFocus={(openType) => initialFocus(popup.current, openType)}
            ref={popup}
            style={style}
          >
            <BaseDrawer.Content>{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
};
