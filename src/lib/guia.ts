/**
 * Guía paso a paso de Nimbo con Driver.js: resalta cada parte de la página y la explica.
 * Se carga solo cuando se pulsa «Guía» (import dinámico), así no pesa en la primera visita.
 */

export interface PasoGuia {
	/** Selector del elemento que se resalta (atributos data-guia, estables aunque cambie el diseño). */
	selector: string;
	titulo: string;
	descripcion: string;
	lado: 'top' | 'bottom' | 'left' | 'right';
}

export const PASOS_GUIA: PasoGuia[] = [
	{
		selector: '[data-guia="buscador"]',
		titulo: 'Busca tu ciudad',
		descripcion:
			'Escribe unas letras y Nimbo te sugiere lugares mientras tecleas, con la comunidad y el país para que elijas el correcto. Las flechas y Enter también valen.',
		lado: 'bottom'
	},
	{
		selector: '[data-guia="ubicacion"]',
		titulo: 'Usa tu ubicación',
		descripcion:
			'Con un toque, tu navegador te pide permiso y Nimbo te enseña el tiempo de donde estás, con el nombre real de tu ciudad.',
		lado: 'bottom'
	},
	{
		selector: '[data-guia="unidades"]',
		titulo: '°C o °F',
		descripcion: 'Cambia la unidad de temperatura. Nimbo se acuerda de tu elección.',
		lado: 'bottom'
	},
	{
		selector: '[data-guia="instalar"]',
		titulo: 'Instálala como app',
		descripcion:
			'Añade Nimbo a tu pantalla de inicio y ábrela como cualquier app, a pantalla completa. Este paso solo aparece si tu dispositivo permite instalarla.',
		lado: 'bottom'
	},
	{
		selector: '[data-guia="actual"]',
		titulo: 'El tiempo ahora',
		descripcion:
			'Temperatura, descripción, máxima, mínima y sensación térmica. La estrella guarda el lugar en tus favoritos (hasta 8) para volver con un clic.',
		lado: 'right'
	},
	{
		selector: '[data-guia="horas"]',
		titulo: 'Próximas horas',
		descripcion: 'Las siguientes horas con su temperatura y la probabilidad de lluvia. Desliza para ver más.',
		lado: 'top'
	},
	{
		selector: '[data-guia="semana"]',
		titulo: 'Siete días',
		descripcion: 'La previsión de la semana, con el rango de temperaturas de cada día.',
		lado: 'left'
	},
	{
		selector: '[data-guia="datos"]',
		titulo: 'Los detalles del día',
		descripcion: 'Viento, humedad, índice UV, presión y la hora del amanecer y del atardecer.',
		lado: 'top'
	}
];

/** Variables de color del tema activo: el globo cuelga de <body>, fuera de .nimbo, y no las hereda. */
const VARIABLES_TEMA = ['--n-bg', '--n-ink', '--n-soft', '--n-line'];

export async function iniciarGuia() {
	const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')]);

	const tema = document.querySelector('.nimbo');
	if (tema) {
		const estilos = getComputedStyle(tema);
		for (const v of VARIABLES_TEMA) document.body.style.setProperty(v, estilos.getPropertyValue(v));
	}
	const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

	// Solo los pasos cuyo elemento existe (p. ej. sin previsión no hay horas ni semana)
	const steps = PASOS_GUIA.filter((p) => document.querySelector(p.selector)).map((p) => ({
		element: p.selector,
		popover: { title: p.titulo, description: p.descripcion, side: p.lado, align: 'center' as const }
	}));
	if (steps.length === 0) return;

	driver({
		steps,
		showProgress: true,
		progressText: '{{current}} de {{total}}',
		nextBtnText: 'Siguiente',
		prevBtnText: 'Anterior',
		doneBtnText: 'Entendido',
		closeBtnLabel: 'Cerrar la guía',
		popoverClass: 'guia-nimbo',
		animate: !sinMovimiento,
		smoothScroll: !sinMovimiento,
		stagePadding: 8,
		stageRadius: 18,
		overlayOpacity: 0.62,
		onDestroyed: () => {
			for (const v of VARIABLES_TEMA) document.body.style.removeProperty(v);
		}
	}).drive();
}
