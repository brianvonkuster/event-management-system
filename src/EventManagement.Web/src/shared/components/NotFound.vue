<script setup lang="ts">
import { routes } from '@/router';

defineProps<{
	/** What is missing, as it reads in "Event not found". */
	what: string;
}>();
</script>

<template>
	<h1 class="mb-2 text-2xl font-semibold">{{ what }} not found</h1>
	<RouterLink :to="{ name: routes.eventList }" class="text-primary underline">Go to all events</RouterLink>
</template>
