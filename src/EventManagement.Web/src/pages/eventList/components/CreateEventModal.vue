<script setup lang="ts">
import { eventListHttpClient } from '@/pages/eventList/eventListHttpClient';
import EventFormModal from '@/shared/eventForm/EventFormModal.vue';
import type { EventInput } from '@/shared/eventForm/eventFormValues';
import { CreateEventFailedToast } from '@/shared/toasts';

const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{
	/** Also sent when the user closes the dialog before the event is saved. */
	created: [eventId: string];
}>();

const createEvent = async (event: EventInput) => emit('created', await eventListHttpClient.createEvent(event));
</script>

<template>
	<EventFormModal
		v-model:visible="visible"
		header="New event"
		submit-label="Create event"
		:save="createEvent"
		:failed-toast="CreateEventFailedToast"
	/>
</template>
