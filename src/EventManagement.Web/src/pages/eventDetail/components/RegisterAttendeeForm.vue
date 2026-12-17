<script setup lang="ts">
import { Form, type FormInstance, type FormSubmitEvent } from '@primevue/forms';
import { yupResolver } from '@primevue/forms/resolvers/yup';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { type ComponentPublicInstance, ref, useTemplateRef } from 'vue';

import { fieldErrorsOf, isNotFound } from '@/http/apiErrors';
import { eventDetailHttpClient } from '@/pages/eventDetail/eventDetailHttpClient';
import { registerAttendeeSchema } from '@/pages/eventDetail/registerAttendeeSchema';
import type { RegisterAttendeeRequest, Registration } from '@/pages/eventDetail/types';
import LabeledField from '@/shared/forms/LabeledField.vue';
import { useRefusedValues } from '@/shared/forms/useRefusedValues';
import { attendeeRegisteredToast, RegisterFailedToast, registrationRefusedToast } from '@/shared/toasts';

const props = defineProps<{ eventId: string }>();
const emit = defineEmits<{
	registered: [registration: Registration];
	/** The event filled up, started or was deleted after the page loaded it. */
	eventOutdated: [];
}>();

const toast = useToast();
const form = useTemplateRef<FormInstance>('form');
const nameInput = useTemplateRef<ComponentPublicInstance>('nameInput');
const isSaving = ref(false);
// Off until the first try, so that an email address isn't called invalid while it is still being typed
const validateWhileTyping = ref(false);

const { refuse, forgetRefusals, withRefusedValues } = useRefusedValues();
const resolver = withRefusedValues(yupResolver(registerAttendeeSchema));
const initialValues = { name: '', email: '' };

const showFailure = async (error: unknown, values: Record<string, unknown>) => {
	const { eventId: eventRefusal, ...fieldErrors } = fieldErrorsOf(error);
	if (eventRefusal) {
		toast.add(registrationRefusedToast(eventRefusal));
		emit('eventOutdated');
	} else if (isNotFound(error)) {
		emit('eventOutdated');
	} else if (Object.keys(fieldErrors).length > 0) {
		refuse(fieldErrors, values);
		await form.value?.validate();
	} else {
		toast.add(RegisterFailedToast);
	}
};

const register = async ({ valid, values, reset }: FormSubmitEvent) => {
	validateWhileTyping.value = true;
	if (!valid) return;

	isSaving.value = true;
	try {
		const registration = await eventDetailHttpClient.registerAttendee(
			props.eventId,
			values as RegisterAttendeeRequest
		);
		toast.add(attendeeRegisteredToast(registration.name));
		emit('registered', registration);

		// Ready for the next person
		validateWhileTyping.value = false;
		reset();
		nameInput.value?.$el.focus();
	} catch (error) {
		await showFailure(error, values);
	} finally {
		isSaving.value = false;
	}
};
</script>

<template>
	<Form
		ref="form"
		:initial-values="initialValues"
		:resolver="resolver"
		:validate-on-value-update="validateWhileTyping"
		aria-label="Register an attendee"
		class="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
		@submit="register"
	>
		<LabeledField name="name" label="Name" input-id="attendeeName">
			<InputText id="attendeeName" ref="nameInput" autocomplete="off" fluid />
		</LabeledField>
		<LabeledField name="email" label="Email" input-id="attendeeEmail">
			<InputText id="attendeeEmail" inputmode="email" autocomplete="off" fluid />
		</LabeledField>
		<!-- Pressing Enter clicks this too. Someone who was already registered may have been unregistered since. -->
		<Button type="submit" label="Register" :loading="isSaving" class="sm:mt-7" @click="forgetRefusals" />
	</Form>
</template>
