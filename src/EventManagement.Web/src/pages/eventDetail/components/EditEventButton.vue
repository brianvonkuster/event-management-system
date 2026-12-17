<script setup lang="ts">
import Button from 'primevue/button';
import { ref } from 'vue';

import { isNotFound } from '@/http/apiErrors';
import { eventDetailHttpClient } from '@/pages/eventDetail/eventDetailHttpClient';
import type { EventDetails } from '@/pages/eventDetail/types';
import EventFormModal from '@/shared/eventForm/EventFormModal.vue';
import type { EventInput } from '@/shared/eventForm/eventFormValues';
import { UpdateEventFailedToast } from '@/shared/toasts';

const props = defineProps<{ event: EventDetails }>();
const emit = defineEmits<{
	/** Also sent when the user closes the dialog before the event is saved. */
	updated: [event: EventDetails];
	/** The event was deleted after the page loaded it. */
	eventOutdated: [];
}>();

const isEditing = ref(false);

const updateEvent = async (changes: EventInput) => {
	try {
		emit('updated', await eventDetailHttpClient.updateEvent(props.event.id, changes));
	} catch (error) {
		if (!isNotFound(error)) throw error;

		emit('eventOutdated');
	}
	isEditing.value = false;
};
</script>

<template>
	<Button label="Edit event" icon="pi pi-pencil" severity="secondary" variant="outlined" @click="isEditing = true" />
	<EventFormModal
		v-model:visible="isEditing"
		header="Edit event"
		submit-label="Save changes"
		:event="event"
		:save="updateEvent"
		:failed-toast="UpdateEventFailedToast"
	/>
</template>
