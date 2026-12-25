import { MERCH, PRINT } from '../data/content';
import type { Checkout } from './checkout';
import { $ } from './dom';
import { bi } from './i18n';

export const initMerch = (checkout: Checkout): void => {
  const shelf = $('.shelf-row');
  shelf.innerHTML = MERCH.map(
    (m) => `<li class="ware">
      <figure class="turn" data-model="${m.id}" data-ink tabindex="0" role="img" data-label-ms="${m.name.ms}, boleh dipusing" data-label-en="${m.name.en}, can be turned around"><img src="${m.image}" alt="" loading="lazy"></figure>
      <h3>${bi(m.name)}</h3><p>${bi(m.text)}</p>
      <div class="ware-buy"><strong>${m.price}</strong><button type="button" class="link" data-buy="${m.id}">${bi({ ms: 'Dapatkan Sekarang', en: 'Order Now' })}</button></div>
    </li>`,
  ).join('');
  shelf.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-buy]')?.dataset.buy;
    const item = MERCH.find((m) => m.id === id);
    if (item) checkout.open({ kind: 'merch', name: item.name, price: item.price });
  });
  $('#buy-print').addEventListener('click', () => checkout.open({ kind: 'merch', ...PRINT }));
};
