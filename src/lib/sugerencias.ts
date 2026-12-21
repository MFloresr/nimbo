/**
 * Navegación con el teclado por la lista de sugerencias del buscador.
 * -1 significa "ninguna sugerencia marcada" (el texto escrito manda).
 */

/** Siguiente índice al pulsar flecha abajo (delta 1) o arriba (delta -1), dando la vuelta. */
export function moverIndice(actual: number, delta: 1 | -1, total: number): number {
	if (total <= 0) return -1;
	if (actual < 0) return delta > 0 ? 0 : total - 1;
	return (((actual + delta) % total) + total) % total;
}
