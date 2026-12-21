<script lang="ts">
	import 'bootstrap/dist/css/bootstrap.min.css';
	import '@fontsource-variable/bricolage-grotesque';
	import '@fontsource-variable/dm-sans';
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { vigilarInstalacion } from '$lib/instalar.svelte';

	let { children } = $props();

	onMount(vigilarInstalacion);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
