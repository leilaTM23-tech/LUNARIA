-- ==============================================================================
-- LUNARIA · Migración 004: configurador del cálculo de impuestos
--
-- Ejecuta este script UNA vez en el SQL Editor de Supabase si tu base se creó
-- con una versión anterior de supabase/schema.sql. (schema.sql ya lo incluye.)
-- No borra datos.
-- ==============================================================================

-- 1. Configuración global (una sola fila, id = 'default'), editable en /admin/impuestos
CREATE TABLE IF NOT EXISTS public.tax_settings (
    id                  TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
    tax_name            TEXT NOT NULL DEFAULT 'IVA',
    rate                NUMERIC(5,4) NOT NULL DEFAULT 0.16 CHECK (rate >= 0 AND rate <= 0.5),
    prices_include_tax  BOOLEAN NOT NULL DEFAULT TRUE,
    apply_to_shipping   BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by          TEXT
);

INSERT INTO public.tax_settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.tax_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Acceso abierto demo" ON public.tax_settings;
CREATE POLICY "Acceso abierto demo" ON public.tax_settings
    FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 2. Impuesto aplicado a cada pedido (copia de la configuración al momento de crearlo)
ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS tax_name     TEXT,
    ADD COLUMN IF NOT EXISTS tax_rate     NUMERIC(5,4),
    ADD COLUMN IF NOT EXISTS tax_included BOOLEAN,
    ADD COLUMN IF NOT EXISTS tax_amount   NUMERIC(10,2);
