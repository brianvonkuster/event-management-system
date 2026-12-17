import 'primeicons/primeicons.css';
import './styles.css';

import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import { createApp } from 'vue';

import App from '@/App.vue';
import { primeVueOptions } from '@/primeVueOptions';
import { router } from '@/router';

createApp(App).use(PrimeVue, primeVueOptions).use(ToastService).use(ConfirmationService).use(router).mount('#app');
