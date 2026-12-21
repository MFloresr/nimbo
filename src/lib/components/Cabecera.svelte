<!-- Barra superior: marca, buscador de lugares, ubicación del navegador y unidades. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import { onDestroy } from 'svelte';
	import { enlaceLugar, buscarLugares, type Lugar } from '$lib/meteo';
	import { moverIndice } from '$lib/sugerencias';
	import { iniciarGuia } from '$lib/guia';
	import { preferencias, cambiarUnidad } from '$lib/unidad.svelte';
	import BotonInstalar from './BotonInstalar.svelte';

	let { busqueda = '', onAviso }: { busqueda?: string; onAviso: (texto: string) => void } =
		$props();

	let texto = $derived(busqueda);
	let localizando = $state(false);
	let cargando = $derived(navigating.to !== null || localizando);

	// Autocompletado: sugerencias de Open-Meteo mientras se escribe (combobox accesible).
	// Sin JavaScript, el formulario sigue funcionando como una búsqueda normal.
	const ID_LISTA = 'sugerencias';
	const PAUSA_MS = 250;
	let sugerencias = $state<Lugar[]>([]);
	let activo = $state(-1);
	let abierto = $state(false);
	let espera: ReturnType<typeof setTimeout> | undefined;
	let peticion: AbortController | undefined;

	function cerrar() {
		clearTimeout(espera);
		peticion?.abort();
		abierto = false;
		activo = -1;
	}

	function alEscribir(valor: string) {
		clearTimeout(espera);
		peticion?.abort();
		activo = -1;
		const q = valor.trim();
		if (q.length < 2) {
			sugerencias = [];
			abierto = false;
			return;
		}
		// Se espera a que la persona haga una pausa: una petición por palabra, no por letra
		espera = setTimeout(async () => {
			const control = new AbortController();
			peticion = control;
			try {
				const encontrados = await buscarLugares(fetch, q, control.signal);
				if (control.signal.aborted) return;
				sugerencias = encontrados;
				abierto = encontrados.length > 0;
			} catch {
				// Sin red o cancelada: no se muestra nada y queda el botón Buscar
				if (!control.signal.aborted) {
					sugerencias = [];
					abierto = false;
				}
			}
		}, PAUSA_MS);
	}

	function alTeclear(e: KeyboardEvent) {
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			if (sugerencias.length === 0) return;
			e.preventDefault();
			abierto = true;
			activo = moverIndice(activo, e.key === 'ArrowDown' ? 1 : -1, sugerencias.length);
		} else if (e.key === 'Enter' && abierto && activo >= 0) {
			e.preventDefault();
			elegir(sugerencias[activo]);
		} else if (e.key === 'Escape' && abierto) {
			e.preventDefault(); // evita que el navegador vacíe el campo
			cerrar();
		}
	}

	function elegir(lugar: Lugar) {
		cerrar();
		goto(enlaceLugar(lugar));
	}

	onDestroy(cerrar);

	function usarUbicacion() {
		if (!('geolocation' in navigator)) {
			onAviso('Tu navegador no permite obtener la ubicación. Busca tu ciudad por su nombre.');
			return;
		}
		localizando = true;
		navigator.geolocation.getCurrentPosition(
			async (pos) => {
				const { latitude: lat, longitude: lon } = pos.coords;
				// Si no se puede averiguar el nombre, se queda "Tu ubicación" con las coordenadas
				let lugar = {
					nombre: 'Tu ubicación',
					detalle: `${lat.toFixed(2)}, ${lon.toFixed(2)}`
				};
				try {
					const res = await fetch(`/api/lugar?lat=${lat}&lon=${lon}`, {
						signal: AbortSignal.timeout(5000)
					});
					if (res.ok) lugar = await res.json();
				} catch {
					/* sin red o demasiado lento: se usa el nombre genérico */
				}
				await goto(enlaceLugar({ ...lugar, lat, lon }));
				localizando = false;
			},
			() => {
				localizando = false;
				onAviso('No se ha podido obtener tu ubicación. Revisa el permiso del navegador o busca tu ciudad.');
			},
			{ timeout: 10000, maximumAge: 600000 }
		);
	}
</script>

<nav class="navbar py-3">
	<div class="container-xxl gap-3 flex-wrap">
		<a class="navbar-brand d-flex align-items-center gap-2 display fw-bold fs-3 m-0" href="/">
			<svg
				width="32"
				height="32"
				viewBox="0 0 200 200"
				fill="none"
				stroke="currentColor"
				stroke-width="14"
				stroke-linecap="round"
				aria-hidden="true"
			>
				<path d="M58 150h88a34 34 0 0 0 4-67.8a46 46 0 0 0-88.6 8.6A30 30 0 0 0 58 150z" />
			</svg>
			Nimbo
		</a>

		<form
			class="buscador-form flex-grow-1 order-last order-md-0"
			data-guia="buscador"
			role="search"
			method="GET"
			action="/"
		>
			<div class="input-group buscador">
				<span class="input-group-text">
					<svg
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg
					>
				</span>
				<label for="q" class="visually-hidden">Buscar ciudad</label>
				<input
					id="q"
					name="q"
					type="search"
					class="form-control"
					placeholder="Buscar ciudad…"
					autocomplete="off"
					required
					minlength="2"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={abierto}
					aria-controls={ID_LISTA}
					aria-activedescendant={activo >= 0 ? `sug-${activo}` : undefined}
					bind:value={texto}
					oninput={(e) => alEscribir(e.currentTarget.value)}
					onkeydown={alTeclear}
					onfocus={() => {
						if (sugerencias.length > 0 && texto.trim().length >= 2) abierto = true;
					}}
					onblur={cerrar}
				/>
				<button class="btn btn-nimbo px-3" type="submit" disabled={cargando}>
					{#if navigating.to && !localizando}
						<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
						<span class="visually-hidden">Buscando…</span>
					{:else}
						Buscar
					{/if}
				</button>
			</div>

			{#if abierto}
				<ul id={ID_LISTA} class="sugerencias" role="listbox" aria-label="Sugerencias de lugares">
					{#each sugerencias as s, i (s.lat + ',' + s.lon)}
						<!-- El teclado se maneja desde el campo (aria-activedescendant), no desde cada opción -->
						<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
						<li
							id={`sug-${i}`}
							role="option"
							aria-selected={i === activo}
							class:activa={i === activo}
							onmousedown={(e) => e.preventDefault()}
							onmousemove={() => (activo = i)}
							onclick={() => elegir(s)}
						>
							<span class="nombre">{s.nombre}</span>
							{#if s.detalle}<span class="detalle">{s.detalle}</span>{/if}
						</li>
					{/each}
				</ul>
			{/if}
			<div class="visually-hidden" role="status" aria-live="polite">
				{abierto ? `${sugerencias.length} sugerencias. Usa las flechas para elegir.` : ''}
			</div>
		</form>

		<div class="d-flex align-items-center gap-2 ms-auto ms-md-0">
			<button
				type="button"
				class="btn btn-suave rounded-circle d-flex align-items-center justify-content-center p-0"
				aria-label="Usar mi ubicación"
				title="Usar mi ubicación"
				data-guia="ubicacion"
				onclick={usarUbicacion}
				disabled={localizando}
			>
				{#if localizando}
					<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
				{:else}
					<svg
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
						><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" /><circle
							cx="12"
							cy="10"
							r="2"
						/></svg
					>
				{/if}
			</button>
			<button
				type="button"
				class="btn btn-suave guia-boton rounded-pill d-flex align-items-center gap-2 px-3"
				onclick={iniciarGuia}
				title="Guía paso a paso"
			>
				<svg
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7" /><path d="M12 17h.01" /></svg
				>
				Guía
			</button>
			<BotonInstalar />
			<div class="btn-group unidades" role="group" aria-label="Unidad de temperatura" data-guia="unidades">
				{#each ['C', 'F'] as const as u (u)}
					<button
						type="button"
						class="btn"
						class:active={preferencias.unidad === u}
						aria-pressed={preferencias.unidad === u}
						onclick={() => cambiarUnidad(u)}>°{u}</button
					>
				{/each}
			</div>
		</div>
	</div>
</nav>

<style>
	.buscador-form {
		max-width: 560px;
		position: relative;
	}
	.sugerencias {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 30;
		margin: 0;
		padding: 6px;
		list-style: none;
		/* --n-card es translúcido: se apoya sobre el fondo del tema para que no se transparente */
		background: linear-gradient(var(--n-card), var(--n-card)), var(--n-bg);
		border: 1px solid var(--n-line);
		border-radius: 20px;
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
		color: var(--n-ink);
	}
	.sugerencias li {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 48px;
		padding: 6px 14px;
		border-radius: 14px;
		cursor: pointer;
	}
	.sugerencias li.activa {
		background: color-mix(in srgb, var(--n-ink) 10%, transparent);
	}
	.sugerencias .nombre {
		font-weight: 600;
	}
	.sugerencias .detalle {
		font-size: 0.85rem;
		color: var(--n-soft);
	}
	.buscador {
		background: var(--n-card);
		border: 1px solid var(--n-line);
		border-radius: 999px;
		padding: 4px 4px 4px 16px;
		align-items: center;
	}
	.buscador .input-group-text {
		background: transparent;
		border: 0;
		color: var(--n-ink);
		padding: 0 4px 0 0;
	}
	.buscador .form-control {
		background: transparent;
		border: 0;
		color: var(--n-ink);
		box-shadow: none;
		font-size: 16px;
	}
	.buscador .form-control::placeholder {
		color: var(--n-soft);
	}
	.buscador .btn {
		min-width: 88px;
		min-height: 40px;
	}
	.guia-boton {
		min-height: 44px;
		font-weight: 600;
	}
	.unidades {
		background: var(--n-card);
		border: 1px solid var(--n-line);
		border-radius: 999px;
		padding: 3px;
		gap: 3px;
	}
	.unidades .btn {
		border: 0;
		border-radius: 999px !important;
		min-width: 44px;
		min-height: 38px;
		font-weight: 600;
		--bs-btn-color: var(--n-ink);
		--bs-btn-hover-color: var(--n-ink);
		--bs-btn-active-bg: var(--n-ink);
		--bs-btn-active-color: var(--n-bg);
	}
	.unidades .btn.active {
		background: var(--n-ink);
		color: var(--n-bg);
	}
</style>
