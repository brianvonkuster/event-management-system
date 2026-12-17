import type { ToastMessageOptions } from 'primevue/toast';

import { CreateEventFailedMessage } from '@/shared/errorMessages';

// Long enough to read a short message
const ToastLifeMilliseconds = 5_000;

export const CreateEventFailedToast: ToastMessageOptions = {
	severity: 'error',
	summary: 'Create Failed',
	detail: CreateEventFailedMessage,
	life: ToastLifeMilliseconds,
};
