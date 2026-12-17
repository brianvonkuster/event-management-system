<script setup lang="ts">
import Tag from 'primevue/tag';
import { computed } from 'vue';

import { type EventOccupancy, eventStatus } from '@/shared/eventStatus';

const props = defineProps<{ event: EventOccupancy }>();

// Worked out when the event loads. It does not change by itself while the page stays open.
const status = computed(() => eventStatus(props.event, new Date()));
</script>

<template>
	<Tag :value="status.label" :severity="status.severity" class="whitespace-nowrap" />
</template>
