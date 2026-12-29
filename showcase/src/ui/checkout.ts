import { pulse } from '../a11y/cues';
import { set } from '../state/store';
import type { Bilingual } from '../types';
import { $, $$, closable } from './dom';
import { bi } from './i18n';
import { enterRoom } from './issue';

interface Order {
  kind: 'issue' | 'merch';
  name: Bilingual;
  price: string;
  /** Set where the price depends on where it is sent. */
  regions?: { west: string; east: string };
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
  /** Where the reading room should open once the issue is paid for. */
  private page: number | undefined;

  constructor() {
    closable(this.dialog);
    this.dialog.addEventListener('close', () => clearTimeout(this.timer));
    this.form.addEventListener('change', () => {
      $('.pay-bank', this.dialog).hidden = new FormData(this.form).get('method') !== 'fpx';
      this.quote();
    });
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.step('busy');
      this.timer = window.setTimeout(() => this.finish(), 1500);
    });
    $('[data-done]', this.dialog).addEventListener('click', () => {
      this.dialog.close();
      if (this.order?.kind === 'issue') void enterRoom(this.page);
    });
  }

  open(order: Order, page?: number): void {
    this.order = order;
    this.page = page;
    $('[data-step-name="form"] h2', this.dialog).innerHTML = bi(order.name);
    const { regions } = order;
    $('.pay-region', this.dialog).hidden = !regions;
    if (regions) {
      $<HTMLInputElement>('[name="region"][value="west"]', this.form).checked = true;
      $$('.pay-region b', this.dialog).forEach((el, i) => (el.textContent = i ? regions.east : regions.west));
    }
    this.quote();
    this.step('form');
    this.dialog.showModal();
  }

  /** Shows the price for the place chosen. */
  private quote(): void {
    if (!this.order) return;
    const { regions, price } = this.order;
    const east = new FormData(this.form).get('region') === 'east';
    $('.pay-price', this.dialog).textContent = regions ? regions[east ? 'east' : 'west'] : price;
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
      ? bi({ ms: 'Kesemua 72 halaman menanti di Bilik Baca, dan boleh dibacakan kepada anda.', en: 'All 72 pages are waiting in the Reading Room, and can be read aloud to you.' })
      : bi({ ms: 'Tiada caj dikenakan dan tiada barang akan dihantar.', en: 'You were not charged and nothing will be shipped.' });
    $('[data-done] span', done).innerHTML = issue ? bi({ ms: 'Masuk Bilik Baca', en: 'Enter the Reading Room' }) : bi({ ms: 'Selesai', en: 'Done' });
    this.step('done');
    pulse();
    if (issue) set('unlocked', true);
  }
}
