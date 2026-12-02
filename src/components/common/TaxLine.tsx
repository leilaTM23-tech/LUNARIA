import React from 'react';
import { Receipt } from 'lucide-react';
import { formatMXN, formatRate, TaxBreakdown } from '../../utils/taxes';

/** Suma los desgloses de varios pedidos (carrito con varias florerías). */
export function sumTaxBreakdowns(list: TaxBreakdown[]): TaxBreakdown | null {
  if (list.length === 0) return null;
  const add = (k: 'productsSubtotal' | 'deliveryFee' | 'netAmount' | 'taxAmount' | 'total') =>
    Math.round(list.reduce((acc, b) => acc + b[k], 0) * 100) / 100;
  return {
    ...list[0],
    productsSubtotal: add('productsSubtotal'),
    deliveryFee: add('deliveryFee'),
    netAmount: add('netAmount'),
    taxAmount: add('taxAmount'),
    total: add('total'),
  };
}

/**
 * Renglón del impuesto en los resúmenes de compra.
 * - Incluido: se informa cuánto del total corresponde al impuesto (no se suma de nuevo).
 * - Agregado: es un cargo más que se suma al total.
 */
export const TaxLine: React.FC<{ tax: TaxBreakdown | null }> = ({ tax }) => {
  if (!tax || (tax.rate === 0 && tax.taxAmount === 0)) return null;
  return (
    <>
      <div className="flex items-center justify-between text-[#665E58]">
        <span className="flex items-center gap-1">
          <Receipt className="w-3.5 h-3.5 text-[#8C3D38]" />
          <span>
            {tax.taxName} ({formatRate(tax.rate)}){tax.included ? ' incluido' : ''}:
          </span>
        </span>
        <span className="font-semibold text-[#2C2825] tabular-nums">
          {tax.included ? '' : '+ '}
          {formatMXN(tax.taxAmount)} MXN
        </span>
      </div>
      {tax.included && (
        <p className="text-[11px] text-[#8A8179] -mt-1">
          Subtotal sin {tax.taxName}: {formatMXN(tax.netAmount)} MXN. Los precios ya incluyen el impuesto.
        </p>
      )}
    </>
  );
};
