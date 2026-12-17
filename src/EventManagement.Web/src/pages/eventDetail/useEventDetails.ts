import { useToast } from 'primevue/usetoast';
import { computed, ref } from 'vue';

import { eventDetailHttpClient } from '@/pages/eventDetail/eventDetailHttpClient';
import type { EventDetails, Registration } from '@/pages/eventDetail/types';
import { useRemoteData } from '@/shared/composables/useRemoteData';
import { unregisterFailedToast } from '@/shared/toasts';

/** Loads an event and its registrations, and keeps both up to date while the user changes them. */
export const useEventDetails = (eventId: () => string) => {
	const toast = useToast();

	// Going to another event changes eventId, which loads the page again
	const { data, status, reload } = useRemoteData(async (signal) => {
		const [event, registrations] = await Promise.all([
			eventDetailHttpClient.getEvent(eventId(), signal),
			eventDetailHttpClient.getRegistrations(eventId(), signal),
		]);

		return { event, registrations };
	});

	// Hides people as soon as they are unregistered. The API never uses an id twice, so they can stay in here.
	const unregisteredIds = ref(new Set<string>());

	const registrations = computed(
		() => data.value?.registrations.filter((registration) => !unregisteredIds.value.has(registration.id)) ?? []
	);

	// Counted from the list, so that the two always agree
	const event = computed(() => data.value && { ...data.value.event, registeredCount: registrations.value.length });

	const setEvent = (updatedEvent: EventDetails) => {
		if (!data.value) return;

		data.value = { ...data.value, event: updatedEvent };
	};

	const addRegistration = (registration: Registration) => {
		if (!data.value) return;

		data.value = { ...data.value, registrations: [...data.value.registrations, registration] };
	};

	const unregister = async (registration: Registration) => {
		unregisteredIds.value.add(registration.id);
		try {
			await eventDetailHttpClient.unregisterAttendee(eventId(), registration.id);
		} catch {
			unregisteredIds.value.delete(registration.id);
			toast.add(unregisterFailedToast(registration.name));
		}
	};

	return { event, registrations, status, reload, setEvent, addRegistration, unregister };
};
