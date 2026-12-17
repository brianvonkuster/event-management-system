<script setup lang="ts">
import Button from 'primevue/button';

import type { LoadStatus } from '@/shared/composables/useRemoteData';

defineProps<{
	status: LoadStatus;
	/** What is loading, as it reads in "Loading the event…". */
	what: string;
}>();
defineEmits<{ retry: [] }>();
</script>

<template>
	<p v-if="status === 'loading'" role="status">Loading {{ what }}…</p>
	<div v-else-if="status === 'failed'" role="alert" class="flex items-center gap-4">
		<span>Failed to load {{ what }}.</span>
		<Button label="Try again" size="small" severity="secondary" @click="$emit('retry')" />
	</div>
</template>
