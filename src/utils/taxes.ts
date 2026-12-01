import type { Order, TaxSettings } from '../types/index.ts';

/**
 * Configurador del cálculo de impuestos.
 *
 * Una sola función (computeTax) decide cuánto impuesto lleva un pedido. La usan el carrito,
 * el checkout (para crear el pedido) y las pantallas de detalle, así que lo que ve el
 * comprador es exactamente lo que se guarda en el pedido y lo que se cobra en Stripe.
 *
 * Módulo sin dependencias de Vite: también lo usa server/payments.ts.
 */

export const DEFAULT_TAX_SETTINGS: TaxSettings = {
  id: 'default',
  taxName: 'IVA',
  rate: 0.16,
  pricesIncludeTax: true,
  applyToShipping: true,
  updatedAt: new Date(0).toISOString(),
};

/** Tasas de uso común en México para elegir rápido en el configurador. */
export const TAX_PRESETS: { label: string; rate: number; description: string }[] = [
  { label: 'IVA general', rate: 0.16, description: 'Tasa general en territorio nacional' },
  { label: 'IVA región fronteriza', rate: 0.08, description: 'Estímulo fiscal en la frontera norte y sur' },
  { label: 'Tasa 0 %', rate: 0, description: 'Sin impuesto trasladado' },
];

export const MAX_TAX_RATE = 0.5;

/** Redondeo a centavos (evita errores de punto flotante como 0.1 + 0.2). */
export const roundMoney = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const formatRate = (rate: number) => `${Number((rate * 100).toFixed(2))} %`;

export const formatMXN = (n: number) =>
  `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface TaxBreakdown {
  taxName: string;
  rate: number;
  included: boolean;
  productsSubtotal: number; // Suma de productos tal como se publican
  deliveryFee: number;
  netAmount: number;        // Total sin impuesto (base + conceptos exentos)
  taxAmount: number;        // Impuesto del pedido
  total: number;            // Lo que paga el comprador
}

/**
 * Calcula el impuesto de un pedido.
 * - Precios con impuesto incluido: el total no cambia; el impuesto se extrae (base = gravable / (1 + tasa)).
 * - Precios sin impuesto: el impuesto se suma al total (impuesto = gravable × tasa).
 * Si applyToShipping es false, el envío no forma parte de la base gravable.
 */
export function computeTax(productsSubtotal: number, deliveryFee: number, settings: TaxSettings): TaxBreakdown {
  const rate = Math.min(Math.max(settings.rate || 0, 0), MAX_TAX_RATE);
  const taxable = productsSubtotal + (settings.applyToShipping ? deliveryFee : 0);
  const gross = productsSubtotal + deliveryFee;

  const taxAmount = settings.pricesIncludeTax
    ? roundMoney(taxable - taxable / (1 + rate))
    : roundMoney(taxable * rate);
  const total = roundMoney(settings.pricesIncludeTax ? gross : gross + taxAmount);

  return {
    taxName: settings.taxName || 'IVA',
    rate,
    included: settings.pricesIncludeTax,
    productsSubtotal: roundMoney(productsSubtotal),
    deliveryFee: roundMoney(deliveryFee),
    netAmount: roundMoney(total - taxAmount),
    taxAmount,
    total,
  };
}

/** Campos de impuesto que se copian al pedido al crearlo. */
export function orderTaxFields(b: TaxBreakdown): Pick<Order, 'taxName' | 'taxRate' | 'taxIncluded' | 'taxAmount'> {
  return { taxName: b.taxName, taxRate: b.rate, taxIncluded: b.included, taxAmount: b.taxAmount };
}

/** Suma de productos del pedido (sin envío ni impuesto agregado). */
export function orderProductsSubtotal(order: Pick<Order, 'items'>): number {
  return roundMoney(order.items.reduce((acc, i) => acc + i.subtotal, 0));
}

/** Desglose guardado en el pedido; null si el pedido es anterior al configurador. */
export function orderTaxBreakdown(order: Order): TaxBreakdown | null {
  if (order.taxRate === undefined || order.taxAmount === undefined) return null;
  const taxAmount = order.taxAmount;
  return {
    taxName: order.taxName || 'IVA',
    rate: order.taxRate,
    included: order.taxIncluded !== false,
    productsSubtotal: orderProductsSubtotal(order),
    deliveryFee: order.deliveryFee,
    netAmount: roundMoney(order.totalAmount - taxAmount),
    taxAmount,
    total: order.totalAmount,
  };
}

/** Valida una configuración antes de guardarla. Devuelve un mensaje de error o null. */
export function validateTaxSettings(s: Pick<TaxSettings, 'taxName' | 'rate'>): string | null {
  if (!s.taxName.trim()) return 'Escribe el nombre del impuesto (ej. IVA).';
  if (!Number.isFinite(s.rate) || s.rate < 0) return 'La tasa debe ser un número mayor o igual a 0.';
  if (s.rate > MAX_TAX_RATE) return `La tasa no puede ser mayor a ${formatRate(MAX_TAX_RATE)}.`;
  return null;
}
