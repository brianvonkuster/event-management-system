<script setup lang="ts">
import Button from 'primevue/button';
import { useToast } from 'primevue/usetoast';
import { ref } from 'vue';

import { eventDetailHttpClient } from '@/pages/eventDetail/eventDetailHttpClient';
import type { EventDetails } from '@/pages/eventDetail/types';
import { useConfirmRemoval } from '@/pages/eventDetail/useConfirmRemoval';
import { DeleteEventFailedToast, eventDeletedToast } from '@/shared/toasts';

const props = defineProps<{ event: EventDetails }>();
const emit = defineEmits<{
	/** Not sent once the user has left the page, so that they aren't taken away from where they went. */
	deleted: [];
}>();

const toast = useToast();
const confirmRemoval = useConfirmRemoval();
const isDeleting = ref(false);

const deleteEvent = async () => {
	const { id, title } = props.event;

	isDeleting.value = true;
	try {
		await eventDetailHttpClient.deleteEvent(id);
	} catch {
		toast.add(DeleteEventFailedToast);
		isDeleting.value = false;
		return;
	}

	toast.add(eventDeletedToast(title));
	emit('deleted');
};

const confirmDelete = () =>
	confirmRemoval({
		header: 'Delete event',
		message: `Delete ${props.event.title} and its list of attendees? This can't be undone.`,
		buttonLabel: 'Delete',
		remove: deleteEvent,
	});
</script>

<template>
	<Button
		label="Delete event"
		icon="pi pi-trash"
		severity="danger"
		variant="outlined"
		:loading="isDeleting"
		@click="confirmDelete"
	/>
</template>
