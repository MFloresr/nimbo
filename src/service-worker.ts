/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
// Service worker de Nimbo: guarda la aplicación (código, estilos, iconos) para que abra al instante y sin red.
// Los datos del tiempo NO se guardan: siempre se piden a Open-Meteo para no enseñar una previsión vieja.
import { build, files, version } from '$service-worker';

const sw = self as unknown as ServiceWorkerGlobalScope;
const CACHE = `nimbo-${version}`;
const ACTIVOS = [...build, ...files];

sw.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((c) => c.addAll(ACTIVOS))
			.then(() => sw.skipWaiting())
	);
});

sw.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
			.then(() => sw.clients.claim())
	);
});

sw.addEventListener('fetch', (event) => {
	const { request } = event;
	if (request.method !== 'GET') return;
	const url = new URL(request.url);
	if (url.origin !== sw.location.origin || url.pathname.startsWith('/api/')) return; // el tiempo, siempre en vivo

	// Código y recursos versionados: de la caché primero
	if (ACTIVOS.includes(url.pathname)) {
		event.respondWith(caches.match(request).then((r) => r ?? fetch(request)));
		return;
	}

	// Páginas: red primero; sin red, la última copia de esa página o la portada guardada
	if (request.mode === 'navigate') {
		event.respondWith(
			fetch(request)
				.then((respuesta) => {
					if (respuesta.ok) {
						const copia = respuesta.clone();
						caches.open(CACHE).then((c) => c.put(request, copia));
					}
					return respuesta;
				})
				.catch(async () => (await caches.match(request)) ?? (await caches.match('/')) ?? Response.error())
		);
	}
});
