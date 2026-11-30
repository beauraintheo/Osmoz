export const initialFocus = (popup: HTMLElement | null, openType: string): HTMLElement | true => {
  if (popup === null) {
    return true;
  }

  if (openType !== "keyboard") {
    return popup;
  }

  return popup.querySelector<HTMLElement>('[aria-current="page"]') ?? true;
};
