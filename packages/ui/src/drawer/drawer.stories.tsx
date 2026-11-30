import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { ComponentProps, ReactElement } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Button } from "../button/button.tsx";
import { Link } from "../link/link.tsx";
import { Drawer } from "./drawer.tsx";

const TEXTS = {
  about: "About",
  home: "Home",
  label: "Navigation",
  open: "Open navigation",
} as const;

const DrawerDemo = ({
  onOpenChange,
  open: initialOpen,
  ...props
}: ComponentProps<typeof Drawer>): ReactElement => {
  const [open, setOpen] = useState(initialOpen);

  const change = (next: boolean): void => {
    setOpen(next);
    onOpenChange(next);
  };

  return <Drawer {...props} onOpenChange={change} open={open} />;
};

const meta = {
  args: {
    children: (
      <>
        <Link href="#home">{TEXTS.home}</Link>
        <Link href="#about">{TEXTS.about}</Link>
      </>
    ),
    label: TEXTS.label,
    onOpenChange: fn(),
    open: false,
    trigger: <Button>{TEXTS.open}</Button>,
  },
  argTypes: {
    backdropClassName: {
      control: false,
      description: "The app's classes for the backdrop that covers the page behind the drawer.",
    },
    children: {
      control: false,
      description: "The drawer's content, usually the app's navigation.",
    },
    className: {
      control: false,
      description: "The app's classes for the drawer panel.",
    },
    label: {
      description:
        "The accessible name of the drawer, read when it opens. From the app's catalog: the drawer shows no title of its own.",
    },
    onOpenChange: {
      description:
        "Called with `true` when the trigger is pressed, with `false` when Escape, a press on the backdrop or a swipe asks to close the drawer. The app updates `open` from it, and closes the drawer itself when a link inside it navigates.",
    },
    open: {
      control: false,
      description:
        "Whether the drawer is open. The app owns the state, so it can close the drawer when the page changes.",
    },
    side: {
      control: "select",
      description:
        "The edge the drawer slides from, and the direction a swipe dismisses it towards.",
      options: ["left", "right"],
      table: {
        defaultValue: { summary: '"left"' },
        type: { summary: '"left" | "right"' },
      },
    },
    style: { table: { disable: true } },
    trigger: {
      control: false,
      description:
        "The app's button that opens the drawer. It receives `aria-expanded`, `aria-controls` and `aria-haspopup`, and gets the focus back when the drawer closes. It must spread the props and the ref it is given onto a `button`.",
      table: { type: { summary: "ReactElement" } },
    },
  },
  component: Drawer,
  render: (args): ReactElement => <DrawerDemo {...args} />,
  title: "Navigation/Drawer",
} satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { actions: { disable: false }, controls: { disable: false } },
  play: async ({ args, canvas, userEvent }): Promise<void> => {
    const trigger = canvas.getByRole("button", { name: TEXTS.open });

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");

    await userEvent.click(trigger);

    const drawer = await screen.findByRole("dialog", { name: TEXTS.label });

    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("aria-controls", drawer.id);
    await expect(drawer).toHaveAttribute("data-open");
    await expect(drawer).toHaveAttribute("data-swipe-direction", "left");
    await waitFor(() => expect(drawer).toHaveFocus());

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const RightSide: Story = {
  args: { side: "right" },
  play: async ({ canvas, userEvent }): Promise<void> => {
    await userEvent.click(canvas.getByRole("button", { name: TEXTS.open }));

    const drawer = await screen.findByRole("dialog", { name: TEXTS.label });

    await expect(drawer).toHaveAttribute("data-swipe-direction", "right");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
  tags: ["!dev"],
};

export const FocusesTheCurrentPage: Story = {
  args: {
    children: (
      <>
        <Link href="#home">{TEXTS.home}</Link>
        <Link aria-current="page" href="#about">
          {TEXTS.about}
        </Link>
      </>
    ),
  },
  play: async ({ canvas, userEvent }): Promise<void> => {
    canvas.getByRole("button", { name: TEXTS.open }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("dialog", { name: TEXTS.label });

    await waitFor(() => expect(screen.getByRole("link", { name: TEXTS.about })).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
  tags: ["!dev"],
};

export const FocusesTheFirstLinkWithoutCurrentPage: Story = {
  name: "Focuses the first link without a current page",
  play: async ({ canvas, userEvent }): Promise<void> => {
    canvas.getByRole("button", { name: TEXTS.open }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("dialog", { name: TEXTS.label });

    await waitFor(() => expect(screen.getByRole("link", { name: TEXTS.home })).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
  tags: ["!dev", "edge-case"],
};

export const TrapsTheFocus: Story = {
  play: async ({ canvas, userEvent }): Promise<void> => {
    await userEvent.click(canvas.getByRole("button", { name: TEXTS.open }));

    const drawer = await screen.findByRole("dialog", { name: TEXTS.label });
    const home = screen.getByRole("link", { name: TEXTS.home });
    const about = screen.getByRole("link", { name: TEXTS.about });

    await waitFor(() => expect(drawer).toHaveFocus());

    await userEvent.tab();
    await expect(home).toHaveFocus();

    await userEvent.tab();
    await expect(about).toHaveFocus();

    await userEvent.tab();
    await waitFor(() => expect(home).toHaveFocus());

    await userEvent.tab({ shift: true });
    await waitFor(() => expect(about).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
  tags: ["!dev", "edge-case"],
};

export const ClosesFromTheBackdrop: Story = {
  play: async ({ args, canvas, userEvent }): Promise<void> => {
    await userEvent.click(canvas.getByRole("button", { name: TEXTS.open }));
    await screen.findByRole("dialog", { name: TEXTS.label });

    const backdrop = document.querySelector<HTMLElement>('[role="presentation"][data-open]');

    await expect(backdrop).not.toBeNull();

    if (backdrop !== null) {
      await userEvent.click(backdrop);
    }

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
  tags: ["!dev", "edge-case"],
};
