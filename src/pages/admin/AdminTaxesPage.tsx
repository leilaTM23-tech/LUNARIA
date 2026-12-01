import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { repository } from '../../services/repository';
import { useRequiredUser } from '../../context/AuthContext';
import { TaxSettings } from '../../types';
import {
  computeTax,
  DEFAULT_TAX_SETTINGS,
  formatMXN,
  formatRate,
  MAX_TAX_RATE,
  TAX_PRESETS,
  validateTaxSettings,
} from '../../utils/taxes';
import { Percent, Save, Calculator, CheckCircle2, AlertTriangle, ArrowLeft, Info } from 'lucide-react';

/** Interruptor simple (sí/no) con descripción. */
const Toggle: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  description: string;
}> = ({ checked, onChange, title, description }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="w-full flex items-start justify-between gap-4 p-4 rounded-2xl border border-[#EAE3D9] hover:bg-[#FAF8F5] text-left cursor-pointer"
  >
    <div>
      <div className="text-xs font-semibold text-[#2C2825]">{title}</div>
      <div className="text-[11px] text-[#7A736E] mt-0.5 leading-relaxed">{description}</div>
    </div>
    <span
      className={`shrink-0 mt-0.5 w-10 h-6 rounded-full p-0.5 transition-colors ${checked ? 'bg-[#8C3D38]' : 'bg-[#D9D1C7]'}`}
    >
      <span
        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : ''}`}
      />
    </span>
  </button>
);

export const AdminTaxesPage: React.FC = () => {
  const currentUser = useRequiredUser();
  const [saved, setSaved] = useState<TaxSettings>(DEFAULT_TAX_SETTINGS);
  const [taxName, setTaxName] = useState(DEFAULT_TAX_SETTINGS.taxName);
  const [ratePercent, setRatePercent] = useState('16');
  const [pricesIncludeTax, setPricesIncludeTax] = useState(true);
  const [applyToShipping, setApplyToShipping] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Simulador
  const [sampleProducts, setSampleProducts] = useState('720');
  const [sampleShipping, setSampleShipping] = useState('95');

  const loadInto = (s: TaxSettings) => {
    setSaved(s);
    setTaxName(s.taxName);
    setRatePercent(String(Number((s.rate * 100).toFixed(2))));
    setPricesIncludeTax(s.pricesIncludeTax);
    setApplyToShipping(s.applyToShipping);
  };

  useEffect(() => {
    repository
      .getTaxSettings()
      .then(loadInto)
      .finally(() => setLoading(false));
  }, []);

  const draft: TaxSettings = useMemo(
    () => ({
      ...saved,
      taxName: taxName.trim(),
      rate: Number(ratePercent) / 100,
      pricesIncludeTax,
      applyToShipping,
    }),
    [saved, taxName, ratePercent, pricesIncludeTax, applyToShipping]
  );

  const validationError = ratePercent.trim() === '' ? 'Escribe la tasa del impuesto.' : validateTaxSettings(draft);
  const isDirty =
    draft.taxName !== saved.taxName ||
    draft.rate !== saved.rate ||
    draft.pricesIncludeTax !== saved.pricesIncludeTax ||
    draft.applyToShipping !== saved.applyToShipping;

  const preview = useMemo(
    () =>
      validationError
        ? null
        : computeTax(Math.max(0, Number(sampleProducts) || 0), Math.max(0, Number(sampleShipping) || 0), draft),
    [draft, sampleProducts, sampleShipping, validationError]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError) return;
    setSaving(true);
    setMessage(null);
    try {
      const result = await repository.saveTaxSettings({ ...draft, updatedBy: currentUser.fullName });
      loadInto(result);
      setMessage({ type: 'ok', text: 'Configuración guardada. Se aplica a los pedidos nuevos.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'No se pudo guardar la configuración.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-[#8A8179]">Cargando configuración de impuestos...</div>;
  }

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#EAE3D9] rounded-xl text-xs text-[#2C2825] focus:outline-none focus:border-[#8C3D38]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-6 border-b border-[#EAE3D9]">
        <Link to="/admin" className="inline-flex items-center gap-1 text-[11px] text-[#8A8179] hover:text-[#8C3D38] mb-3">
          <ArrowLeft className="w-3 h-3" /> Panel de administración
        </Link>
        <div className="text-xs font-semibold uppercase tracking-wider text-[#8C3D38] mb-1">Finanzas</div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2C2825]">Configurador de impuestos</h1>
        <p className="text-xs text-[#7A736E] mt-1">
          Define cómo se calcula el impuesto de cada pedido. Los cambios aplican a pedidos nuevos; los anteriores
          conservan el impuesto con el que se crearon.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Formulario */}
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D9] shadow-xs space-y-6">
          <h2 className="font-serif text-lg font-semibold text-[#2C2825] flex items-center gap-2">
            <Percent className="w-4 h-4 text-[#8C3D38]" /> Parámetros
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tax-name" className="block text-xs font-medium text-[#2C2825] mb-1">
                Nombre del impuesto
              </label>
              <input
                id="tax-name"
                type="text"
                maxLength={20}
                value={taxName}
                onChange={(e) => setTaxName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="tax-rate" className="block text-xs font-medium text-[#2C2825] mb-1">
                Tasa (%)
              </label>
              <input
                id="tax-rate"
                type="number"
                min={0}
                max={MAX_TAX_RATE * 100}
                step={0.01}
                value={ratePercent}
                onChange={(e) => setRatePercent(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[#2C2825] mb-2">Tasas frecuentes</div>
            <div className="flex flex-wrap gap-2">
              {TAX_PRESETS.map((p) => {
                const active = Math.abs(Number(ratePercent) / 100 - p.rate) < 1e-9;
                return (
                  <button
                    key={p.label}
                    type="button"
                    title={p.description}
                    onClick={() => setRatePercent(String(p.rate * 100))}
                    className={`px-3 py-1.5 rounded-full border text-[11px] cursor-pointer ${
                      active
                        ? 'border-[#8C3D38] bg-[#FAF0ED] text-[#8C3D38] font-semibold'
                        : 'border-[#EAE3D9] text-[#4A443F] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    {p.label} · {formatRate(p.rate)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <Toggle
              checked={pricesIncludeTax}
              onChange={setPricesIncludeTax}
              title="Los precios publicados ya incluyen el impuesto"
              description={
                pricesIncludeTax
                  ? 'El comprador paga el precio que ve; el impuesto se desglosa dentro del total. Es lo que exige la PROFECO para precios al público.'
                  : 'El impuesto se suma al final, sobre los precios publicados por las florerías.'
              }
            />
            <Toggle
              checked={applyToShipping}
              onChange={setApplyToShipping}
              title="El costo de envío también causa impuesto"
              description={
                applyToShipping
                  ? 'La base del impuesto incluye productos y envío.'
                  : 'La base del impuesto solo incluye los productos; el envío queda exento.'
              }
            />
          </div>

          {validationError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {validationError}
            </div>
          )}
          {message && (
            <div
              role="status"
              className={`p-3 rounded-xl border text-[11px] flex items-start gap-2 ${
                message.type === 'ok'
                  ? 'bg-[#F2F6F3] border-[#CFDDD2] text-[#3E5241]'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {message.type === 'ok' ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              {message.text}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#F2ECE4]">
            <div className="text-[11px] text-[#8A8179]">
              {saved.updatedBy
                ? `Última modificación: ${saved.updatedBy} · ${new Date(saved.updatedAt).toLocaleString('es-MX')}`
                : 'Usando la configuración por defecto (IVA 16 % incluido).'}
            </div>
            <button
              type="submit"
              disabled={!!validationError || !isDirty || saving}
              className="px-5 py-2.5 bg-[#2C2825] hover:bg-black text-white text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>

        {/* Simulador */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D9] shadow-xs space-y-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-lg font-semibold text-[#2C2825] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#8C3D38]" /> Vista previa de un pedido
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sample-products" className="block text-[11px] font-medium text-[#2C2825] mb-1">
                Productos (MXN)
              </label>
              <input
                id="sample-products"
                type="number"
                min={0}
                value={sampleProducts}
                onChange={(e) => setSampleProducts(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="sample-shipping" className="block text-[11px] font-medium text-[#2C2825] mb-1">
                Envío (MXN)
              </label>
              <input
                id="sample-shipping"
                type="number"
                min={0}
                value={sampleShipping}
                onChange={(e) => setSampleShipping(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          {preview ? (
            <dl className="text-xs space-y-2 tabular-nums">
              <div className="flex justify-between text-[#4A443F]">
                <dt>Productos</dt>
                <dd>{formatMXN(preview.productsSubtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#4A443F]">
                <dt>Envío</dt>
                <dd>{formatMXN(preview.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between text-[#4A443F] pt-2 border-t border-[#F2ECE4]">
                <dt>Subtotal sin {preview.taxName}</dt>
                <dd>{formatMXN(preview.netAmount)}</dd>
              </div>
              <div className="flex justify-between text-[#8C3D38] font-semibold">
                <dt>
                  {preview.taxName} {formatRate(preview.rate)} {preview.included ? '(incluido)' : '(se suma)'}
                </dt>
                <dd>{formatMXN(preview.taxAmount)}</dd>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#F2ECE4]">
                <dt className="font-semibold text-[#2C2825]">Total que paga el comprador</dt>
                <dd className="text-xl font-bold text-[#2C2825]">{formatMXN(preview.total)}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-[11px] text-[#8A8179]">Corrige los parámetros para ver la vista previa.</p>
          )}

          <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3D9] text-[11px] text-[#665E58] leading-relaxed flex gap-2">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8C3D38]" />
            <span>
              {draft.pricesIncludeTax
                ? `Fórmula: base = monto gravable ÷ (1 + tasa); ${draft.taxName || 'impuesto'} = monto gravable − base.`
                : `Fórmula: ${draft.taxName || 'impuesto'} = monto gravable × tasa, y se suma al total.`}{' '}
              El resultado se redondea a centavos y es exactamente lo que se cobra en Stripe.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
