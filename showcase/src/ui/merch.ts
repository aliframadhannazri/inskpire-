import { MERCH, PRINT } from '../data/content';
import type { Checkout } from './checkout';
import { $ } from './dom';
import { bi } from './i18n';

export const initMerch = (checkout: Checkout): void => {
  const shelf = $('.shelf-row');
  shelf.innerHTML = MERCH.map(
    (m) => `<li class="ware"><i class="ware-glow" aria-hidden="true"></i>
      <figure class="turn" data-model="${m.id}" data-ink tabindex="0" role="img" data-label-ms="${m.name.ms}, boleh dipusing" data-label-en="${m.name.en}, can be turned around"><img src="${m.image}" alt="" loading="lazy"></figure>
      <div class="ware-view" role="group" data-label-ms="Paparan ${m.name.ms}" data-label-en="View of ${m.name.en}">
        <button type="button" data-view="studio" aria-pressed="true">${bi({ ms: 'Paparan Studio', en: 'Studio View' })}</button>
        <button type="button" data-view="use" aria-pressed="false">${bi({ ms: 'Cara Guna / Pakai', en: 'How to Use / Wear' })}</button>
      </div>
      <p class="ware-tip">${bi(m.tip)}</p>
      <h3>${bi(m.name)}</h3><p>${bi(m.text)}</p>
      <div class="ware-buy"><strong>${m.price}</strong><button type="button" class="link" data-buy="${m.id}">${bi({ ms: 'Dapatkan Sekarang', en: 'Order Now' })}</button></div>
    </li>`,
  ).join('');
  const show = (ware: Element, using: boolean) => {
    const figure = $('.turn', ware);
    figure.dataset.using = String(using);
    ware.querySelectorAll<HTMLElement>('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.view === 'use') === using)));
    figure.dispatchEvent(new Event('use'));
  };
  shelf.querySelectorAll('.ware').forEach((ware) => {
    const figure = $('.turn', ware);
    // A tap on the piece does the same as the switch; a drag only turns it.
    figure.addEventListener('tap', () => show(ware, figure.dataset.using !== 'true'));
    figure.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') show(ware, figure.dataset.using !== 'true');
    });
  });
  shelf.addEventListener('click', (e) => {
    const view = (e.target as Element).closest<HTMLElement>('[data-view]');
    if (view) return show(view.closest('.ware')!, view.dataset.view === 'use');
    const id = (e.target as Element).closest<HTMLElement>('[data-buy]')?.dataset.buy;
    const item = MERCH.find((m) => m.id === id);
    if (item) checkout.open({ kind: 'merch', name: item.name, price: item.price });
  });
  $('#buy-print').addEventListener('click', () => checkout.open({ kind: 'merch', ...PRINT }));
};
