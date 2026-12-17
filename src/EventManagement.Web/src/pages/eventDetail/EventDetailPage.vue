<script setup lang="ts">
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';

import { eventDetailHttpClient } from '@/pages/eventDetail/eventDetailHttpClient';
import { routes } from '@/router';
import EventStatusTag from '@/shared/components/EventStatusTag.vue';
import LoadMessage from '@/shared/components/LoadMessage.vue';
import NotFound from '@/shared/components/NotFound.vue';
import { useRemoteData } from '@/shared/composables/useRemoteData';
import { formatDateTime } from '@/shared/dateTime';

const props = defineProps<{ eventId: string }>();

// Going to another event changes eventId, which loads the page again
const { data, status, reload } = useRemoteData(async (signal) => {
	const [event, registrations] = await Promise.all([
		eventDetailHttpClient.getEvent(props.eventId, signal),
		eventDetailHttpClient.getRegistrations(props.eventId, signal),
	]);

	return { event, registrations };
});
</script>

<template>
	<NotFound v-if="status === 'notFound'" what="Event" />
	<template v-else>
		<RouterLink
			:to="{ name: routes.eventList }"
			class="mb-4 inline-flex items-center gap-2 text-primary hover:underline"
		>
			<i class="pi pi-arrow-left text-sm" aria-hidden="true"></i>All events
		</RouterLink>
		<LoadMessage v-if="!data" :status="status" what="the event" @retry="reload" />
		<template v-else>
			<div class="mb-2 flex flex-wrap items-center gap-3">
				<h1 class="min-w-0 text-2xl font-semibold wrap-break-word">{{ data.event.title }}</h1>
				<EventStatusTag :event="data.event" />
			</div>
			<p class="mb-4 text-muted-color">{{ formatDateTime(data.event.startsAt) }}</p>
			<!-- pre-line keeps the line breaks that were typed into the description -->
			<p v-if="data.event.description" class="mb-8 max-w-prose wrap-break-word whitespace-pre-line">
				{{ data.event.description }}
			</p>
			<h2 id="attendeesHeading" class="mb-3 text-xl font-semibold">
				Attendees
				<span class="text-base font-normal text-muted-color">
					{{ data.event.registeredCount.toLocaleString() }} of {{ data.event.maxCapacity.toLocaleString() }}
				</span>
			</h2>
			<!-- Long names and emails are cut short, with the full text on hover -->
			<DataTable
				:value="data.registrations"
				data-key="id"
				:table-props="{ 'aria-labelledby': 'attendeesHeading' }"
				pt:table:class="min-w-160 table-fixed"
			>
				<template #empty>Nobody has registered yet.</template>
				<Column header="Name">
					<template #body="{ data: registration }">
						<span :title="registration.name" class="block truncate">{{ registration.name }}</span>
					</template>
				</Column>
				<Column header="Email">
					<template #body="{ data: registration }">
						<span :title="registration.email" class="block truncate">{{ registration.email }}</span>
					</template>
				</Column>
				<Column header="Registered on">
					<template #body="{ data: registration }">{{ formatDateTime(registration.registeredAt) }}</template>
				</Column>
			</DataTable>
		</template>
	</template>
</template>
