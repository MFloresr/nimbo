import { json } from '@sveltejs/kit';
import { lugarDeNominatim, type RespuestaNominatim } from '$lib/meteo';
import type { RequestHandler } from './$types';

/**
 * Nombre del lugar a partir de unas coordenadas (geocodificación inversa).
 * Open-Meteo no la ofrece, así que se consulta Nominatim (OpenStreetMap) desde el
 * servidor: al proveedor solo le llegan las coordenadas redondeadas a ~1 km, nunca
 * la IP ni el navegador de la persona. Datos © colaboradores de OpenStreetMap (ODbL).
 */
const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse';

export const GET: RequestHandler = async ({ url, fetch, setHeaders }) => {
	const lat = Number(url.searchParams.get('lat'));
	const lon = Number(url.searchParams.get('lon'));
	const valido =
		url.searchParams.has('lat') &&
		url.searchParams.has('lon') &&
		Number.isFinite(lat) &&
		Number.isFinite(lon) &&
		Math.abs(lat) <= 90 &&
		Math.abs(lon) <= 180;
	if (!valido) return json({ error: 'coordenadas' }, { status: 400 });

	// 2 decimales ≈ 1 km: suficiente para el nombre de la ciudad y mejor para la caché
	const q = new URLSearchParams({
		format: 'jsonv2',
		lat: lat.toFixed(2),
		lon: lon.toFixed(2),
		zoom: '10',
		addressdetails: '1',
		'accept-language': 'es'
	});

	try {
		const res = await fetch(`${NOMINATIM}?${q}`, {
			headers: { 'User-Agent': 'Nimbo-app (+https://nimbo-mflores.vercel.app)' },
			signal: AbortSignal.timeout(4000)
		});
		if (!res.ok) throw new Error(`Nominatim respondió ${res.status}`);
		const lugar = lugarDeNominatim((await res.json()) as RespuestaNominatim);
		// La política de Nominatim pide guardar los resultados: un día en la CDN
		setHeaders({ 'cache-control': 'public, max-age=3600, s-maxage=86400' });
		return lugar ? json(lugar) : json({ error: 'sin-nombre' }, { status: 404 });
	} catch {
		return json({ error: 'no-disponible' }, { status: 502 });
	}
};
