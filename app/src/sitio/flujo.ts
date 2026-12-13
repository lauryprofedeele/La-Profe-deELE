/**
 * Flujo comercial (registro, prueba y contratación) — PREPARADO, SIN ACTIVAR.
 *
 * Hoy todos los botones («Comenzar gratis», «Comenzar prueba gratis», «Elegir plan …») llaman a `iniciarFlujo`,
 * que solo abre un aviso «muy pronto». No hay registro, cobros, credenciales ni cambios en la base de datos.
 *
 * Etapas posteriores (con autorización):
 *  - Prueba: `iniciarFlujo({ tipo: 'prueba' })` → /registro (cuenta + 14 días de prueba creados en el servidor).
 *  - Plan:   `iniciarFlujo({ tipo: 'plan', plan, periodo })` → /pago?plan=…&periodo=… → país → proveedor →
 *            función del servidor crea el pago → el proveedor confirma por webhook firmado → plan activo →
 *            vuelta a /pago/resultado (confirmado, pendiente, cancelado o fallido).
 * Las claves privadas de los proveedores irán solo como secretos del servidor (Supabase Edge Functions).
 */
import type { IdPlan, Periodo } from './contenido';

export type Proveedor = 'paypal' | 'wompi' | 'mercadopago';

export const PROVEEDORES: Record<Proveedor, { nombre: string; mercado: string }> = {
  paypal: { nombre: 'PayPal', mercado: 'Pagos internacionales' },
  wompi: { nombre: 'Wompi', mercado: 'Colombia' },
  mercadopago: { nombre: 'Mercado Pago', mercado: 'Latinoamérica (países disponibles)' },
};

/** Países (ISO 3166-1 alfa-2) con Mercado Pago. PROVISIONAL: confirmar con la cuenta antes de activar. */
const PAISES_MERCADOPAGO = new Set(['AR', 'BR', 'CL', 'MX', 'PE', 'UY']);

/** Proveedor sugerido por país; la persona podrá cambiarlo en el pago. */
export function proveedorSugerido(pais: string | null | undefined): Proveedor {
  const p = (pais || '').toUpperCase();
  if (p === 'CO') return 'wompi';
  if (PAISES_MERCADOPAGO.has(p)) return 'mercadopago';
  return 'paypal';
}

/** Estados previstos de una suscripción (referencia para la etapa de pagos). */
export type EstadoSuscripcion = 'prueba' | 'activa' | 'pendiente' | 'fallida' | 'cancelada' | 'vencida';

export type Intencion = { tipo: 'prueba' } | { tipo: 'plan'; plan: Exclude<IdPlan, 'prueba'>; periodo: Periodo };

/** Mientras el registro y los pagos no existan, se muestra un aviso (lo abre SitioPublico). */
export type AbrirAviso = (i: Intencion) => void;
let abrir: AbrirAviso = () => {};
export const registrarAviso = (f: AbrirAviso) => { abrir = f; };
export function iniciarFlujo(i: Intencion) { abrir(i); }
