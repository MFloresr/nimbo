/**
 * Lógica pura de los lugares favoritos (sin navegador ni estado): comparar lugares,
 * añadir o quitar uno y validar lo que viene del almacenamiento del navegador.
 */
import type { Lugar } from './meteo';

/** Máximo de favoritos: más haría la barra inmanejable en móvil. */
export const MAX_FAVORITOS = 8;

/** Dos lugares son el mismo si caen en la misma casilla de ~1 km (2 decimales). */
export function mismoLugar(a: Pick<Lugar, 'lat' | 'lon'>, b: Pick<Lugar, 'lat' | 'lon'>): boolean {
	return a.lat.toFixed(2) === b.lat.toFixed(2) && a.lon.toFixed(2) === b.lon.toFixed(2);
}

export function esFavorito(lista: Lugar[], lugar: Pick<Lugar, 'lat' | 'lon'>): boolean {
	return lista.some((f) => mismoLugar(f, lugar));
}

/**
 * Añade el lugar si no estaba y lo quita si ya estaba. Devuelve una lista nueva.
 * Al llegar al máximo no añade más (la lista queda igual).
 */
export function alternarFavorito(lista: Lugar[], lugar: Lugar): Lugar[] {
	if (esFavorito(lista, lugar)) return lista.filter((f) => !mismoLugar(f, lugar));
	if (lista.length >= MAX_FAVORITOS) return lista;
	return [...lista, lugar];
}

/** Lee lo guardado: descarta cualquier cosa que no sea un lugar válido. */
export function leerFavoritos(texto: string | null): Lugar[] {
	if (!texto) return [];
	try {
		const datos: unknown = JSON.parse(texto);
		if (!Array.isArray(datos)) return [];
		const lista: Lugar[] = [];
		for (const d of datos) {
			const v = d as Partial<Lugar> | null;
			if (
				v &&
				typeof v.nombre === 'string' &&
				v.nombre.length > 0 &&
				typeof v.lat === 'number' &&
				typeof v.lon === 'number' &&
				Math.abs(v.lat) <= 90 &&
				Math.abs(v.lon) <= 180 &&
				!esFavorito(lista, v as Lugar)
			) {
				lista.push({
					nombre: v.nombre.slice(0, 80),
					detalle: typeof v.detalle === 'string' ? v.detalle.slice(0, 120) : '',
					lat: v.lat,
					lon: v.lon
				});
			}
		}
		return lista.slice(0, MAX_FAVORITOS);
	} catch {
		return [];
	}
}
