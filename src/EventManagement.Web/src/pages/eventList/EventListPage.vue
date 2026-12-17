<script setup lang="ts">
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable, { type DataTableRowClickEvent } from 'primevue/datatable';
import SelectButton from 'primevue/selectbutton';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import CreateEventModal from '@/pages/eventList/components/CreateEventModal.vue';
import { eventListHttpClient } from '@/pages/eventList/eventListHttpClient';
import { eventsInView } from '@/pages/eventList/eventsInView';
import type { EventView } from '@/pages/eventList/types';
import { routes } from '@/router';
import EventStatusTag from '@/shared/components/EventStatusTag.vue';
import LoadMessage from '@/shared/components/LoadMessage.vue';
import { useRemoteData } from '@/shared/composables/useRemoteData';
import { formatDateTime } from '@/shared/dateTime';

const router = useRouter();
const { data: events, status, reload } = useRemoteData(eventListHttpClient.getEvents);

const viewOptions: { label: string; value: EventView }[] = [
	{ label: 'Upcoming', value: 'upcoming' },
	{ label: 'Past', value: 'past' },
];
const view = ref<EventView>('upcoming');
const listedEvents = computed(() => eventsInView(events.value ?? [], view.value, new Date()));
const emptyMessage = computed(() => (events.value?.length === 0 ? 'No events yet.' : `No ${view.value} events.`));

const openEvent = (eventId: string) => router.push({ name: routes.eventDetail, params: { eventId } });

// Whether the dialog for a new event is open
const isCreating = ref(false);
const showCreatedEvent = (eventId: string) => {
	// After closing the dialog early, the user has moved on, so the event only joins the list
	if (isCreating.value) openEvent(eventId);
	else reload();
};
</script>

<template>
	<div class="mb-6 flex flex-wrap items-center justify-between gap-4">
		<h1 class="text-2xl font-semibold">Events</h1>
		<Button label="New event" icon="pi pi-plus" @click="isCreating = true" />
	</div>
	<SelectButton
		v-model="view"
		:options="viewOptions"
		option-label="label"
		option-value="value"
		:allow-empty="false"
		aria-label="Events to show"
		class="mb-4"
	/>
	<DataTable
		:value="listedEvents"
		data-key="id"
		row-hover
		:row-class="() => 'cursor-pointer'"
		pt:table:class="min-w-160 table-fixed"
		@row-click="({ data }: DataTableRowClickEvent) => openEvent(data.id)"
	>
		<template #empty>
			<!-- The table is also empty while the events load, or when loading them fails -->
			<LoadMessage v-if="status !== 'loaded'" :status="status" what="events" @retry="reload" />
			<p v-else>{{ emptyMessage }}</p>
		</template>
		<Column header="Event" class="w-5/12">
			<template #body="{ data: event }">
				<!-- Clicking the row does the same, but only a link works by keyboard and opens in a new tab -->
				<RouterLink
					:to="{ name: routes.eventDetail, params: { eventId: event.id } }"
					:title="event.title"
					class="block truncate font-medium text-primary hover:underline"
				>
					{{ event.title }}
				</RouterLink>
			</template>
		</Column>
		<Column header="Date" class="w-3/12">
			<template #body="{ data: event }">{{ formatDateTime(event.startsAt) }}</template>
		</Column>
		<Column header="Registered" class="w-2/12">
			<template #body="{ data: event }">
				{{ event.registeredCount.toLocaleString() }} of {{ event.maxCapacity.toLocaleString() }}
			</template>
		</Column>
		<Column header="Status" class="w-2/12">
			<template #body="{ data: event }"><EventStatusTag :event="event" /></template>
		</Column>
	</DataTable>
	<CreateEventModal v-model:visible="isCreating" @created="showCreatedEvent" />
</template>
