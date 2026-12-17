import type { ToastMessageOptions } from 'primevue/toast';

import {
	CreateEventFailedMessage,
	DeleteEventFailedMessage,
	RegisterFailedMessage,
	unregisterFailedMessage,
	UpdateEventFailedMessage,
} from '@/shared/errorMessages';

// Long enough to read a short message
const ToastLifeMilliseconds = 5_000;

const errorToast = (summary: string, detail: string): ToastMessageOptions => ({
	severity: 'error',
	summary,
	detail,
	life: ToastLifeMilliseconds,
});

const successToast = (summary: string, detail: string): ToastMessageOptions => ({
	severity: 'success',
	summary,
	detail,
	life: ToastLifeMilliseconds,
});

export const CreateEventFailedToast = errorToast('Create Failed', CreateEventFailedMessage);

export const UpdateEventFailedToast = errorToast('Update Failed', UpdateEventFailedMessage);

export const eventDeletedToast = (title: string) => successToast('Event Deleted', `${title} was deleted.`);
export const DeleteEventFailedToast = errorToast('Delete Failed', DeleteEventFailedMessage);

export const attendeeRegisteredToast = (name: string) => successToast('Attendee Registered', `${name} is registered.`);
export const RegisterFailedToast = errorToast('Registration Failed', RegisterFailedMessage);
/** For a refusal that is about the event, so that no field can fix it. The reason comes from the API. */
export const registrationRefusedToast = (reason: string) => errorToast('Registration Failed', reason);
export const unregisterFailedToast = (name: string) => errorToast('Unregister Failed', unregisterFailedMessage(name));
