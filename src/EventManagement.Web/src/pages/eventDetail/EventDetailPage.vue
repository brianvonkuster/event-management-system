<script setup lang="ts">
import Button from 'primevue/button';
import Column from 'primevue/column';
import ConfirmDialog from 'primevue/confirmdialog';
import DataTable from 'primevue/datatable';
import { computed } from 'vue';
import { useRouter } from 'vue-router';

import DeleteEventButton from '@/pages/eventDetail/components/DeleteEventButton.vue';
import EditEventButton from '@/pages/eventDetail/components/EditEventButton.vue';
import RegisterAttendeeForm from '@/pages/eventDetail/components/RegisterAttendeeForm.vue';
import { registrationClosedReason } from '@/pages/eventDetail/registrationClosedReason';
import type { Registration } from '@/pages/eventDetail/types';
import { useConfirmRemoval } from '@/pages/eventDetail/useConfirmRemoval';
import { useEventDetails } from '@/pages/eventDetail/useEventDetails';
import { routes } from '@/router';
import EventStatusTag from '@/shared/components/EventStatusTag.vue';
import LoadMessage from '@/shared/components/LoadMessage.vue';
import NotFound from '@/shared/components/NotFound.vue';
import { formatDateTime } from '@/shared/dateTime';

const props = defineProps<{ eventId: string }>();

const router = useRouter();
const confirmRemoval = useConfirmRemoval();
const { event, registrations, status, reload, setEvent, addRegistration, unregister } = useEventDetails(
	() => props.eventId
);

const closedReason = computed(() => event.value && registrationClosedReason(event.value, new Date()));

const confirmUnregister = (registration: Registration) =>
	confirmRemoval({
		header: 'Unregister attendee',
		message: `Unregister ${registration.name} (${registration.email}) from this event?`,
		buttonLabel: 'Unregister',
		remove: () => unregister(registration),
	});

// Replaces this page in the browser's history, so that Back doesn't lead to an event that is gone
const leaveDeletedEvent = () => router.replace({ name: routes.eventList });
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
		<LoadMessage v-if="!event" :status="status" what="the event" @retry="reload" />
		<template v-else>
			<div class="mb-2 flex flex-wrap items-center gap-3">
				<h1 class="min-w-0 text-2xl font-semibold wrap-break-word">{{ event.title }}</h1>
				<EventStatusTag :event="event" />
				<div class="flex gap-2 sm:ml-auto">
					<EditEventButton :event="event" @updated="setEvent" @event-outdated="reload" />
					<DeleteEventButton :event="event" @deleted="leaveDeletedEvent" />
				</div>
			</div>
			<p class="mb-4 text-muted-color">{{ formatDateTime(event.startsAt) }}</p>
			<!-- pre-line keeps the line breaks that were typed into the description -->
			<p v-if="event.description" class="mb-8 max-w-prose wrap-break-word whitespace-pre-line">
				{{ event.description }}
			</p>
			<h2 id="attendeesHeading" class="mb-3 text-xl font-semibold">
				Attendees
				<span class="text-base font-normal text-muted-color">
					{{ event.registeredCount.toLocaleString() }} of {{ event.maxCapacity.toLocaleString() }}
				</span>
			</h2>
			<p v-if="closedReason" class="mb-6">{{ closedReason }}</p>
			<RegisterAttendeeForm
				v-else
				:event-id="event.id"
				class="mb-6"
				@registered="addRegistration"
				@event-outdated="reload"
			/>
			<!-- Long names and emails are cut short, with the full text on hover -->
			<DataTable
				:value="registrations"
				data-key="id"
				:table-props="{ 'aria-labelledby': 'attendeesHeading' }"
				pt:table:class="min-w-180 table-fixed"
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
				<Column header="Actions" class="w-36">
					<template #body="{ data: registration }">
						<Button
							label="Unregister"
							:aria-label="`Unregister ${registration.name}`"
							size="small"
							severity="secondary"
							variant="outlined"
							@click="confirmUnregister(registration)"
						/>
					</template>
				</Column>
			</DataTable>
			<!-- Part of the loaded page, so that a question about this event goes away with it -->
			<ConfirmDialog class="mx-4 max-w-lg wrap-anywhere" />
		</template>
	</template>
</template>
