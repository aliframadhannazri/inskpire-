import { $$ } from '../ui/dom';

/**
 * Things that must stay above the page. Nothing outside an open dialog can be
 * seen or pressed, so the layer moves into whichever dialog is open.
 */
export const layer = document.createElement('div');
layer.className = 'oku-layer';

export const initLayer = (): void => {
  const dialogs = $$<HTMLDialogElement>('dialog');
  const settle = (): void => {
    const home = dialogs.find((d) => d.open) ?? document.body;
    if (layer.parentElement !== home) home.append(layer);
  };
  settle();
  new MutationObserver(settle).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
};
