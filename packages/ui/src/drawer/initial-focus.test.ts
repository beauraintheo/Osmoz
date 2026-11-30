import { describe, expect, it } from "vite-plus/test";

import { initialFocus } from "./initial-focus";

const popupWith = (html: string): HTMLElement => {
  const popup = document.createElement("div");

  popup.innerHTML = html;

  return popup;
};

describe("initialFocus", () => {
  it("focuses the link of the current page when the keyboard opens the drawer", () => {
    const popup = popupWith('<a href="/">Home</a><a aria-current="page" href="/grid">Grid</a>');

    expect(initialFocus(popup, "keyboard")).toBe(popup.querySelector('[href="/grid"]'));
  });

  it("keeps the default focus when no link is the current page", () => {
    expect(initialFocus(popupWith('<a href="/">Home</a>'), "keyboard")).toBe(true);
  });

  it("ignores a link marked current for another reason", () => {
    expect(initialFocus(popupWith('<a aria-current="step" href="/">Step</a>'), "keyboard")).toBe(
      true,
    );
  });

  it.each(["mouse", "touch", "pen", ""])("focuses the panel itself on a %j open", (openType) => {
    const popup = popupWith('<a aria-current="page" href="/">Home</a>');

    expect(initialFocus(popup, openType)).toBe(popup);
  });

  it("keeps the default focus before the panel is mounted", () => {
    expect(initialFocus(null, "keyboard")).toBe(true);
  });
});
