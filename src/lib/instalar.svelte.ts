/**
 * Instalación de Nimbo como aplicación en el móvil o el ordenador.
 * Chrome, Edge y Android avisan con «beforeinstallprompt» (se guarda para lanzarlo desde nuestro botón).
 * iPhone y iPad no lo tienen: allí el botón enseña cómo hacerlo desde «Compartir».
 */
interface EventoInstalacion extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const instalacion = $state({
	evento: null as EventoInstalacion | null,
	instalada: false,
	ios: false
});

let vigilando = false;

/** Se llama una vez desde el navegador (onMount del layout). */
export function vigilarInstalacion() {
	if (vigilando) return;
	vigilando = true;
	instalacion.instalada =
		matchMedia('(display-mode: standalone)').matches ||
		(navigator as Navigator & { standalone?: boolean }).standalone === true;
	instalacion.ios =
		/iphone|ipad|ipod/i.test(navigator.userAgent) ||
		(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

	// El aviso puede llegar antes de que cargue la aplicación: app.html lo guarda en window.__instalacion
	const guardado = (window as Window & { __instalacion?: Event }).__instalacion;
	if (guardado) instalacion.evento = guardado as EventoInstalacion;
	addEventListener('beforeinstallprompt', (e) => {
		e.preventDefault();
		instalacion.evento = e as EventoInstalacion;
	});
	addEventListener('appinstalled', () => {
		instalacion.instalada = true;
		instalacion.evento = null;
	});
}

/** Si hay algo que ofrecer: el aviso del navegador o, en iPhone/iPad, las instrucciones. */
export const puedeInstalar = () => !instalacion.instalada && (instalacion.evento !== null || instalacion.ios);

/** Lanza el cuadro de instalación del navegador. Devuelve true si la persona aceptó. */
export async function instalar(): Promise<boolean> {
	const evento = instalacion.evento;
	if (!evento) return false;
	await evento.prompt();
	const { outcome } = await evento.userChoice;
	instalacion.evento = null; // el aviso solo se puede usar una vez
	return outcome === 'accepted';
}
