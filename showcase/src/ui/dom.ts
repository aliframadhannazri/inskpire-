export const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
};

export const $$ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T[] =>
  [...root.querySelectorAll<T>(selector)];

export const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Wires close buttons and clicks on the backdrop. Escape is native to <dialog>. */
export const closable = (dialog: HTMLDialogElement): void => {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as Element).closest('[data-close]')) dialog.close();
  });
};
