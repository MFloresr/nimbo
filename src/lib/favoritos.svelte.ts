/**
 * Lugares favoritos, compartidos por toda la página y recordados en el navegador
 * (localStorage, nada se envía a ningún servidor). En el servidor la lista está vacía.
 */
import { alternarFavorito, leerFavoritos } from './favoritos';
import type { Lugar } from './meteo';

const CLAVE = 'nimbo-favoritos';

export const favoritos = $state<{ lista: Lugar[] }>({ lista: [] });

export function cargarFavoritos() {
	try {
		favoritos.lista = leerFavoritos(localStorage.getItem(CLAVE));
	} catch {
		// Navegador sin almacenamiento: empieza vacía
	}
}

export function alternar(lugar: Lugar) {
	favoritos.lista = alternarFavorito(favoritos.lista, lugar);
	try {
		localStorage.setItem(CLAVE, JSON.stringify(favoritos.lista));
	} catch {
		// Sin almacenamiento: los favoritos duran hasta recargar
	}
}
