import { get, set, watch } from '../state/store';
import type { Bilingual } from '../types';
import { $, $$, closable } from './dom';
import { bi } from './i18n';
import type { Scroll } from './scroll';

interface Order {
  kind: 'issue' | 'merch';
  name: Bilingual;
  price: string;
}

type Step = 'form' | 'busy' | 'done';

/**
 * A walkthrough of the checkout, for showing the idea. It never asks for card
 * or bank details, and nothing leaves the page.
 */
export class Checkout {
  private readonly dialog = $<HTMLDialogElement>('#pay');
  private readonly form = $<HTMLFormElement>('form', this.dialog);
  private order: Order | null = null;
  private timer = 0;

  constructor(scroll: Scroll) {
    closable(this.dialog);
    this.dialog.addEventListener('close', () => clearTimeout(this.timer));
    this.form.addEventListener('change', () => {
      $('.pay-bank', this.dialog).hidden = new FormData(this.form).get('method') !== 'fpx';
    });
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.step('busy');
      this.timer = window.setTimeout(() => this.finish(), 1500);
    });
    $('[data-done]', this.dialog).addEventListener('click', () => {
      this.dialog.close();
      if (this.order?.kind === 'issue') scroll.to($('#stories'));
    });

    const button = $('#buy-issue');
    button.addEventListener('click', () => {
      if (get('unlocked')) scroll.to($('#stories'));
      else this.open({ kind: 'issue', name: { ms: 'SIRAT Isu 01, edisi penuh', en: 'SIRAT Issue 01, full issue' }, price: 'RM13.90' });
    });
    watch('unlocked', (unlocked) => {
      $('span', button).innerHTML = unlocked
        ? bi({ ms: 'Edisi penuh sudah dibuka. Pilih nukilan', en: 'Your issue is unlocked. Pick a chronicle' })
        : bi({ ms: 'Buka Edisi Penuh • RM13.90', en: 'Read Full Issue • RM13.90' });
    });
  }

  open(order: Order): void {
    this.order = order;
    $('[data-step-name="form"] h2', this.dialog).innerHTML = bi(order.name);
    $('.pay-price', this.dialog).textContent = order.price;
    this.step('form');
    this.dialog.showModal();
  }

  private step(name: Step): void {
    $$('[data-step-name]', this.dialog).forEach((el) => (el.hidden = el.dataset.stepName !== name));
  }

  private finish(): void {
    if (!this.order) return;
    const issue = this.order.kind === 'issue';
    const done = $('[data-step-name="done"]', this.dialog);
    $('h2', done).innerHTML = issue ? bi({ ms: 'Edisi penuh kini terbuka', en: 'Issue 01 is unlocked' }) : bi({ ms: 'Tempahan demo selesai', en: 'Demo order complete' });
    $('p', done).innerHTML = issue
      ? bi({ ms: 'Kesemua 25 nukilan kini boleh dibaca pada peranti ini.', en: 'All 25 chronicles can now be read on this device.' })
      : bi({ ms: 'Tiada caj dikenakan dan tiada barang akan dihantar.', en: 'You were not charged and nothing will be shipped.' });
    $('[data-done] span', done).innerHTML = issue ? bi({ ms: 'Pilih nukilan', en: 'Pick a chronicle' }) : bi({ ms: 'Selesai', en: 'Done' });
    this.step('done');
    if (issue) set('unlocked', true);
  }
}
