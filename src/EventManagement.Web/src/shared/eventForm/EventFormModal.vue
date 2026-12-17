<script setup lang="ts">
import { Form, type FormInstance, type FormSubmitEvent } from '@primevue/forms';
import { yupResolver } from '@primevue/forms/resolvers/yup';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import type { ToastMessageOptions } from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { computed, ref, useTemplateRef } from 'vue';

import { fieldErrorsOf } from '@/http/apiErrors';
import { eventFormSchema } from '@/shared/eventForm/eventFormSchema';
import { type EventFormValues, type EventInput, toEventInput, toFormValues } from '@/shared/eventForm/eventFormValues';
import LabeledField from '@/shared/forms/LabeledField.vue';
import { useRefusedValues } from '@/shared/forms/useRefusedValues';

const visible = defineModel<boolean>('visible', { required: true });
const props = defineProps<{
	header: string;
	submitLabel: string;
	/** What to start with. Leave it out for a new event. */
	event?: EventInput;
	/** Sends the event to the API. When it fails, the dialog shows why and stays open. */
	save: (event: EventInput) => Promise<void>;
	/** For a failure that isn't about a field, such as a lost connection. */
	failedToast: ToastMessageOptions;
}>();

const toast = useToast();
const form = useTemplateRef<FormInstance>('form');
const isSaving = ref(false);

const { refuse, forgetRefusals, withRefusedValues } = useRefusedValues();
const initialValues = computed(() => toFormValues(props.event));
const resolver = computed(() => withRefusedValues(yupResolver(eventFormSchema(initialValues.value.startsAt))));

const submit = async ({ valid, values }: FormSubmitEvent) => {
	if (!valid) return;

	isSaving.value = true;
	try {
		await props.save(toEventInput(values as EventFormValues, props.event));
	} catch (error) {
		const fieldErrors = fieldErrorsOf(error);
		// Once the user has closed the dialog, there are no fields left to show a message at
		if (visible.value && Object.keys(fieldErrors).length > 0) {
			// Validating again shows the messages next to their fields
			refuse(fieldErrors, values);
			await form.value?.validate();
		} else {
			toast.add(props.failedToast);
		}
	} finally {
		isSaving.value = false;
	}
};
</script>

<template>
	<Dialog v-model:visible="visible" modal :header="header" class="mx-4 w-full max-w-lg">
		<!-- With novalidate, the messages of the schema show instead of the browser's own -->
		<Form
			id="eventForm"
			ref="form"
			novalidate
			:initial-values="initialValues"
			:resolver="resolver"
			class="flex flex-col gap-4"
			@submit="submit"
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
				<!-- Not PrimeVue's InputNumber: inside a Form, its value keeps changing between a number and text -->
				<InputText id="eventMaxCapacity" type="number" fluid />
			</LabeledField>
		</Form>
		<template #footer>
			<Button label="Cancel" severity="secondary" @click="visible = false" />
			<!-- The footer is outside the form, so the button names the form that it submits. Enter clicks it too. -->
			<Button type="submit" form="eventForm" :label="submitLabel" :loading="isSaving" @click="forgetRefusals" />
		</template>
	</Dialog>
</template>
