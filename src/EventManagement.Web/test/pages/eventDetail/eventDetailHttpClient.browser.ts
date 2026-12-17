import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { eventDetailHttpClient } from '@/pages/eventDetail/eventDetailHttpClient';
import { mockDelete } from '@test/testUtils/apiMock';

describe.each([
	{ what: 'an event', path: '/events/1', remove: () => eventDetailHttpClient.deleteEvent('1') },
	{
		what: 'a registration',
		path: '/events/1/registrations/2',
		remove: () => eventDetailHttpClient.unregisterAttendee('1', '2'),
	},
])('Removing $what', ({ path, remove }) => {
	it.each([204, 404])('succeeds when the API answers %i', async (status) => {
		mockDelete(path, () => new HttpResponse(null, { status }));

		await expect(remove()).resolves.toBeUndefined();
	});

	it.each([400, 500])('fails when the API answers %i', async (status) => {
		mockDelete(path, () => new HttpResponse(null, { status }));

		await expect(remove()).rejects.toThrow(String(status));
	});
});
