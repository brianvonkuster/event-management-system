import 'primeicons/primeicons.css';
import '@/styles.css';

import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import { afterEach, beforeAll } from 'vitest';
import { config } from 'vitest-browser-vue';

import { primeVueOptions } from '@/primeVueOptions';
import { router } from '@/router';
import { apiMock, startApiMock } from '@test/testUtils/apiMock';

config.global.plugins = [[PrimeVue, primeVueOptions], ToastService, ConfirmationService, router];
// Transitions are stubbed by default, and then PrimeVue's dialogs never finish closing
config.global.stubs = { transition: false };

beforeAll(startApiMock);
afterEach(() => apiMock.resetHandlers());
