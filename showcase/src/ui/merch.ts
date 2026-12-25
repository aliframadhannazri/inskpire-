import { MERCH, type Merch } from '../data/content';
import { set, watch } from '../state/store';
import type { Stage } from '../three/Stage';
import type { HotspotView } from '../three/Turntable';
import type { Checkout } from './checkout';
import { $, $$ } from './dom';
import { bi } from './i18n';

const STAGED = MERCH.filter((m) => m.hotspots);

const price = (m: Merch): string => m.price ?? '';
const soon = { ms: 'Harga akan diumumkan', en: 'Price to be announced' };

export const initMerch = (checkout: Checkout): { attach: (stage: Stage) => void; place: (views: HotspotView[]) => void } => {
  const tabs = $('.merch-tabs');
  const info = $('.merch-info');
  const spots = $('.spots');
  const still = $<HTMLImageElement>('.table-still');
  let stage: Stage | null = null;
  let open = -1;

  tabs.innerHTML = STAGED.map((m) => `<button type="button" role="tab" id="tab-${m.id}" aria-controls="info-${m.id}" data-item="${m.id}">${bi(m.name)}</button>`).join('');
  info.innerHTML = STAGED.map(
    (m) => `<article role="tabpanel" id="info-${m.id}" aria-labelledby="tab-${m.id}">
      <p>${bi(m.text)}</p>
      ${m.price
        ? `<p class="merch-price">${price(m)}</p><button type="button" class="btn btn-gold" data-buy="${m.id}" data-magnetic><span>${bi({ ms: 'Beli sekarang', en: 'Buy now' })}</span></button>`
        : `<p class="merch-price soon">${bi(soon)}</p>`}
      <div class="notes">${m.hotspots!.map((h, i) => `<button type="button" aria-expanded="false" data-note="${i}"><i>${i + 1}</i><b>${bi(h.title)}</b><span class="t"><span>${bi(h.text)}</span></span></button>`).join('')}</div>
    </article>`,
  ).join('');
  spots.innerHTML = [0, 1, 2].map((i) => `<div class="spot"><button type="button" tabindex="-1" data-n="${i + 1}" data-note="${i}"></button></div>`).join('');
  const pins = $$('.spot', spots);
  const buttons = $$<HTMLButtonElement>('button', tabs);

  let current = STAGED[0];
  const show = (index: number, turn: boolean): void => {
    open = index === open ? -1 : index;
    $$(`#info-${current.id} [data-note]`).forEach((b, i) => b.setAttribute('aria-expanded', String(i === open)));
    pins.forEach((p, i) => p.classList.toggle('open', i === open));
    if (open >= 0 && turn) stage?.showSide(current.hotspots![open].side);
  };

  watch('item', (id) => {
    current = STAGED.find((m) => m.id === id) ?? STAGED[0];
    open = -1;
    $$('[data-note]', info).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    pins.forEach((p) => p.classList.remove('open', 'on'));
    buttons.forEach((b) => {
      const on = b.dataset.item === current.id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $$('article', info).forEach((a) => a.classList.toggle('on', a.id === `info-${current.id}`));
    still.src = current.image;
    stage?.loadItem(current.id);
  });

  tabs.addEventListener('click', (e) => {
    const item = (e.target as Element).closest<HTMLElement>('[data-item]')?.dataset.item;
    if (item) set('item', item as Merch['id']);
  });
  tabs.addEventListener('keydown', (e) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const i = (STAGED.indexOf(current) + by + STAGED.length) % STAGED.length;
    set('item', STAGED[i].id);
    buttons[i].focus();
  });
  for (const root of [info, spots]) {
    root.addEventListener('click', (e) => {
      const note = (e.target as Element).closest<HTMLElement>('[data-note]');
      if (note) show(Number(note.dataset.note), root === info);
    });
  }

  $('.shelf-row').innerHTML = [...MERCH]
    .sort((a, b) => Number(!!a.hotspots) - Number(!!b.hotspots))
    .map(
      (m) => `<li class="ware">
        <figure><img src="${m.image}" alt="" loading="lazy"></figure>
        <div><h3>${bi(m.name)}</h3><p>${bi(m.text)}</p>
        <div class="ware-buy">${m.price
          ? `<strong>${price(m)}</strong><button type="button" class="link" data-buy="${m.id}">${bi({ ms: 'Beli sekarang', en: 'Buy now' })}</button>`
          : `<em>${bi(soon)}</em>`}</div></div>
      </li>`,
    )
    .join('');
  document.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-buy]')?.dataset.buy;
    const item = MERCH.find((m) => m.id === id);
    if (item?.price) checkout.open({ kind: 'merch', name: item.name, price: item.price });
  });

  return {
    attach: (s) => (stage = s),
    place: (views) => {
      pins.forEach((pin, i) => {
        const v = views[i];
        pin.classList.toggle('on', Boolean(v?.visible));
        if (v) pin.style.transform = `translate(${(v.x * innerWidth).toFixed(1)}px, ${(v.y * spots.clientHeight).toFixed(1)}px)`;
      });
    },
  };
};
