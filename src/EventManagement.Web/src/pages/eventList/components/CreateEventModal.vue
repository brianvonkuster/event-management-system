<script setup lang="ts">
import { Form, type FormInstance, type FormSubmitEvent } from '@primevue/forms';
import { yupResolver } from '@primevue/forms/resolvers/yup';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import { useToast } from 'primevue/usetoast';
import { ref, useTemplateRef } from 'vue';

import { fieldErrorsOf } from '@/http/apiErrors';
import { createEventSchema } from '@/pages/eventList/createEventSchema';
import { eventListHttpClient } from '@/pages/eventList/eventListHttpClient';
import type { CreateEventForm } from '@/pages/eventList/types';
import { CreateEventFailedToast } from '@/shared/errorToasts';
import LabeledField from '@/shared/forms/LabeledField.vue';
import { useRefusedValues } from '@/shared/forms/useRefusedValues';

const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ created: [eventId: string] }>();

const toast = useToast();
const form = useTemplateRef<FormInstance>('form');
const isSaving = ref(false);

const { refuse, withRefusedValues } = useRefusedValues();
const resolver = withRefusedValues(yupResolver(createEventSchema));
const initialValues = { title: '', description: '', startsAt: '', maxCapacity: null };

const toRequest = (values: CreateEventForm) => ({ ...values, startsAt: new Date(values.startsAt) });

const createEvent = async ({ valid, values }: FormSubmitEvent) => {
	if (!valid || isSaving.value) return;

	isSaving.value = true;
	try {
		emit('created', await eventListHttpClient.createEvent(toRequest(values as CreateEventForm)));
	} catch (error) {
		const fieldErrors = fieldErrorsOf(error);
		if (Object.keys(fieldErrors).length === 0) {
			toast.add(CreateEventFailedToast);
		} else {
			refuse(fieldErrors, values);
			await form.value?.validate();
		}
	} finally {
		isSaving.value = false;
	}
};
</script>

<template>
	<Dialog v-model:visible="visible" modal header="New event" class="mx-4 w-full max-w-lg">
		<Form
			id="createEventForm"
			ref="form"
			:initial-values="initialValues"
			:resolver="resolver"
			class="flex flex-col gap-4"
			@submit="createEvent"
		>
			<LabeledField name="title" label="Title" input-id="eventTitle">
				<InputText id="eventTitle" autofocus autocomplete="off" fluid />
			</LabeledField>
			<LabeledField name="description" label="Description" input-id="eventDescription" optional>
				<Textarea id="eventDescription" rows="3" fluid />
			</LabeledField>
			<LabeledField name="startsAt" label="Date and time" input-id="eventStartsAt">
				<!-- Not PrimeVue's DatePicker: inside a Form, text typed into it replaces the date with a string -->
				<InputText id="eventStartsAt" type="datetime-local" fluid />
			</LabeledField>
			<LabeledField name="maxCapacity" label="Max capacity" input-id="eventMaxCapacity">
				<InputNumber input-id="eventMaxCapacity" :min="0" fluid />
			</LabeledField>
		</Form>
		<template #footer>
			<Button label="Cancel" severity="secondary" @click="visible = false" />
			<Button type="submit" form="createEventForm" label="Create event" :loading="isSaving" />
		</template>
	</Dialog>
</template>
