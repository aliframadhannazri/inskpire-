import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabase';

/**
 * Starts payment for an order or an online issue through the create-payment
 * server function. In demo mode it is marked paid at once; otherwise the
 * ToyyibPay page opens in a browser. Returns when the browser closes.
 */
export async function pay(kind: 'order' | 'issue', id: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke('create-payment', { body: { kind, id } });
  if (error) {
    let msg = error.message;
    try {
      const body = await (error as { context?: Response }).context?.json();
      if (body?.error) msg = body.error;
    } catch {}
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  if (data?.url) await WebBrowser.openBrowserAsync(data.url);
}
