import { RiLayoutColumnLine, RiHome5Line, RiLayoutGridLine, RiPaletteLine } from "@remixicon/react";
import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { useState } from "react";
import type { ComponentProps, ReactElement } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Button } from "./button";
import { Drawer } from "./drawer";
import { Icon } from "./icon";
import { Link } from "./link";
import { Stack } from "./stack";
import { Text } from "./text";

const TEXTS = {
  label: "Navigation",
  open: "Open menu",
  tools: "Tools",
} as const;

interface NavEntry {
  icon: ComponentProps<typeof Icon>["icon"];
  name: string;
}

const ENTRIES: readonly NavEntry[] = [
  { icon: RiHome5Line, name: "Home" },
  { icon: RiLayoutColumnLine, name: "Flexbox" },
  { icon: RiLayoutGridLine, name: "Grid" },
  { icon: RiPaletteLine, name: "Colors" },
];

const LONG_ENTRIES: readonly NavEntry[] = Array.from({ length: 30 }, (_, index) => ({
  icon: RiLayoutColumnLine,
  name: `Tool ${index + 1}`,
}));

const router = createRouter({ history: createMemoryHistory(), routeTree: createRootRoute() });

const withRouter: Decorator = (Story) => (
  <RouterContextProvider router={router}>
    <Story />
  </RouterContextProvider>
);

const NavDemo = ({ entries }: { entries: readonly NavEntry[] }): ReactElement => (
  <Stack className="p-3" gap={1}>
    <Text as="span" className="px-2 py-1" tone="muted" variant="overline">
      {TEXTS.tools}
    </Text>

    {entries.map((entry) => (
      <Link className="flex items-center gap-3 px-2 py-2" key={entry.name} to="/" variant="quiet">
        <Icon icon={entry.icon} />
        {entry.name}
      </Link>
    ))}
  </Stack>
);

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
    children: <NavDemo entries={ENTRIES} />,
    label: TEXTS.label,
    onOpenChange: fn(),
    open: false,
    trigger: <Button variant="secondary">{TEXTS.open}</Button>,
  },
  argTypes: {
    children: { control: false, description: "See Osmoz/Drawer." },
    className: { table: { disable: true } },
    label: { description: "See Osmoz/Drawer." },
    onOpenChange: { description: "See Osmoz/Drawer." },
    open: { control: false, description: "See Osmoz/Drawer." },
    side: {
      control: "select",
      description:
        "See Osmoz/Drawer. The panel sits against that edge, its border on the inner side.",
      options: ["left", "right"],
      table: {
        defaultValue: { summary: '"left"' },
        type: { summary: '"left" | "right"' },
      },
    },
    style: { table: { disable: true } },
    trigger: {
      control: false,
      description: "See Osmoz/Drawer. Usually the app's `Button` or `IconButton`.",
      table: { type: { summary: "ReactElement" } },
    },
  },
  component: Drawer,
  decorators: [withRouter],
  parameters: {
    app: "osmoz-css",
    layout: "fullscreen",
    tokens: {
      border: "Inner edge of the panel.",
      "card-foreground": "Text of the panel.",
      scrim: "Backdrop over the page behind the panel.",
      sidebar: "Background of the panel, the accent mixed into the card.",
    },
  },
  render: (args): ReactElement => <DrawerDemo {...args} />,
  tags: ["autodocs"],
  title: "Navigation/Drawer",
} satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { actions: { disable: false }, controls: { disable: false } },
};

export const RightSide: Story = {
  args: { side: "right" },
  parameters: {
    docs: {
      description: {
        story: "Against the right edge, for a panel that does not hold the main navigation.",
      },
    },
  },
  play: async ({ canvas, userEvent }): Promise<void> => {
    await userEvent.click(canvas.getByRole("button", { name: TEXTS.open }));

    const drawer = await screen.findByRole("dialog", { name: TEXTS.label });

    await waitFor(() =>
      expect(drawer.getBoundingClientRect().right).toBe(document.documentElement.clientWidth),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

export const LongContentScrolls: Story = {
  args: { children: <NavDemo entries={LONG_ENTRIES} /> },
  parameters: {
    docs: {
      description: {
        story:
          "With more entries than the screen holds, the panel keeps the height of the screen and scrolls on its own: the page behind does not move.",
      },
    },
  },
  play: async ({ canvas, userEvent }): Promise<void> => {
    await userEvent.click(canvas.getByRole("button", { name: TEXTS.open }));

    const drawer = await screen.findByRole("dialog", { name: TEXTS.label });

    await expect(drawer.getBoundingClientRect().height).toBe(window.innerHeight);
    await expect(drawer.scrollHeight).toBeGreaterThan(drawer.clientHeight);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
  tags: ["edge-case"],
};
