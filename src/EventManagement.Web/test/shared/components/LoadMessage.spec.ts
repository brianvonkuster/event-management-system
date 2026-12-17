import { mount } from '@vue/test-utils';
import PrimeVue from 'primevue/config';
import { describe, expect, it } from 'vitest';

import LoadMessage from '@/shared/components/LoadMessage.vue';
import type { LoadStatus } from '@/shared/composables/useRemoteData';

const mountMessage = (status: LoadStatus) =>
	mount(LoadMessage, { props: { status, what: 'events' }, global: { plugins: [PrimeVue] } });

describe('LoadMessage', () => {
	it.each<{ status: LoadStatus; text: string }>([
		{ status: 'loading', text: 'Loading events…' },
		{ status: 'failed', text: 'Failed to load events.Try again' },
		{ status: 'loaded', text: '' },
	])('shows "$text" when $status', ({ status, text }) => {
		expect(mountMessage(status).text()).toBe(text);
	});

	it('asks for a retry when the button is clicked', async () => {
		const message = mountMessage('failed');

		await message.get('button').trigger('click');

		expect(message.emitted('retry')).toHaveLength(1);
	});
});
