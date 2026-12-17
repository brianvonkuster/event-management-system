<script setup lang="ts">
import Toast from 'primevue/toast';

import { routes } from '@/router';
</script>

<template>
	<header class="border-b border-surface-200 bg-surface-0">
		<div class="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4">
			<i class="pi pi-calendar text-xl text-primary" aria-hidden="true"></i>
			<RouterLink :to="{ name: routes.eventList }" class="text-lg font-semibold">Event Management</RouterLink>
		</div>
	</header>
	<main class="mx-auto max-w-5xl px-4 py-8">
		<RouterView />
	</main>
	<!-- Draws the toasts that any page adds with useToast. At the bottom they don't cover a page's buttons. -->
	<Toast position="bottom-right" class="max-w-[calc(100vw-2.5rem)]" />
</template>
