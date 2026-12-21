<!-- Botón «Instalar»: siempre a la vista mientras no esté instalada. Si el navegador no ofrece instalarla, explica el paso a paso según el dispositivo. -->
<script lang="ts">
	import { instalacion, instalar, puedeInstalar } from '$lib/instalar.svelte';

	let dialogo = $state<HTMLDialogElement>();

	async function pulsar() {
		if (instalacion.evento) await instalar();
		else dialogo?.showModal();
	}
</script>

{#if puedeInstalar()}
	<button
		type="button"
		class="btn btn-suave instalar-boton rounded-pill d-flex align-items-center gap-2 px-3"
		aria-label="Instalar Nimbo"
		onclick={pulsar}
		title="Instalar Nimbo en tu dispositivo"
		data-guia="instalar"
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
			aria-hidden="true"><path d="M12 3v12" /><path d="M7 11l5 5 5-5" /><path d="M5 20h14" /></svg
		>
		<span class="d-none d-sm-inline">Instalar</span>
	</button>
{/if}

<dialog bind:this={dialogo} class="instalar-dialogo" aria-labelledby="instalar-titulo">
	<h2 id="instalar-titulo" class="display fs-5 fw-bold">Instala Nimbo como app</h2>
	{#if instalacion.ios}
		<ol class="ps-3 mb-3">
			<li>Abre esta página en <strong>Safari</strong>.</li>
			<li>Pulsa el botón <strong>Compartir</strong> (el cuadrado con la flecha hacia arriba).</li>
			<li>Elige <strong>«Añadir a pantalla de inicio»</strong> y confirma.</li>
		</ol>
	{:else if instalacion.android}
		<ol class="ps-3 mb-3">
			<li>Abre esta página en <strong>Chrome</strong> (no desde dentro de WhatsApp, Instagram u otra app).</li>
			<li>Pulsa el menú <strong>⋮</strong> de arriba a la derecha.</li>
			<li>Elige <strong>«Instalar aplicación»</strong> o <strong>«Añadir a la pantalla de inicio»</strong>.</li>
		</ol>
	{:else}
		<ol class="ps-3 mb-3">
			<li>Usa <strong>Chrome</strong> o <strong>Edge</strong>.</li>
			<li>Pulsa el icono de instalar que sale a la derecha de la barra de direcciones, o el menú <strong>⋮</strong> y <strong>«Instalar…»</strong>.</li>
		</ol>
	{/if}
	<p class="small mb-3">Se abrirá como una app, a pantalla completa y sin barra del navegador.</p>
	<form method="dialog">
		<button class="btn btn-nimbo rounded-pill px-4">Entendido</button>
	</form>
</dialog>

<style>
	.instalar-boton {
		min-height: 44px;
		font-weight: 600;
	}
	.instalar-dialogo {
		max-width: min(420px, calc(100vw - 32px));
		padding: 24px;
		border: 1px solid var(--n-line);
		border-radius: 24px;
		/* El diálogo vive en la capa superior: se apoya en el color del tema para no verse translúcido */
		background: var(--n-bg);
		color: var(--n-ink);
	}
	.instalar-dialogo::backdrop {
		background: rgba(0, 0, 0, 0.5);
	}
</style>
