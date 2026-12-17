import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import { EventDetailPage } from '@test/pages/eventDetail/pageObjects/EventDetailPage';
import { EventListPage } from '@test/pages/eventList/pageObjects/EventListPage';
import { AppPage } from '@test/pageObjects/AppPage';
import { eventDetails, eventListItem, PastDate, registration, UpcomingDate } from '@test/testData/events';
import { mockGet, mockGetFailure, mockHeldGet } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const listPage = new EventListPage();
const detailPage = new EventDetailPage();

describe('Given an upcoming event with attendees', () => {
	const event = eventDetails({
		title: 'Pottery',
		description: 'No experience needed.',
		startsAt: UpcomingDate,
		maxCapacity: 10,
		registeredCount: 2,
	});

	beforeEach(() => {
		// Arrange
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, [
			registration({ name: 'Maya Patel', email: 'maya@example.com', registeredAt: '2025-05-01T14:15:00Z' }),
			registration({ name: 'Tom Becker', email: 'tom@example.com', registeredAt: '2025-05-02T02:00:00Z' }),
		]);
	});

	describe('When its page opens', () => {
		beforeEach(async () => {
			// Act
			await openApp(`/events/${event.id}`);
		});

		it('Then it shows what the event is, and when', async () => {
			// Assert
			await expect.element(appPage.heading('Pottery')).toBeVisible();
			await expect.element(detailPage.text('No experience needed.')).toBeVisible();
			await expect.element(detailPage.text('Jun 15, 2099, 6:30 PM')).toBeVisible();
		});

		it('Then it shows how many places are taken and left', async () => {
			// Assert
			await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 2 of 10');
			await expect.element(detailPage.text('8 places left')).toBeVisible();
		});

		it('Then it lists who registered, and when', async () => {
			// Assert
			await expect.element(detailPage.attendees).toBeVisible();
			await expect.element(detailPage.attendee(0).name).toHaveTextContent('Maya Patel');
			await expect.element(detailPage.attendee(0).email).toHaveTextContent('maya@example.com');
			await expect.element(detailPage.attendee(0).registeredOn).toHaveTextContent('May 1, 2025, 9:15 AM');
			await expect.element(detailPage.attendee(1).name).toHaveTextContent('Tom Becker');
		});

		describe('And the user goes back to all events', () => {
			beforeEach(async () => {
				// Arrange
				mockGet('/events', [eventListItem({ title: 'Pottery' })]);

				// Act
				await userEvent.click(detailPage.allEventsLink);
			});

			it('Then the event list opens', async () => {
				// Assert
				await expect.element(listPage.row('Pottery').titleLink).toBeVisible();
			});
		});
	});
});

describe('Given an event that nobody has registered for', () => {
	const event = eventDetails({ registeredCount: 0 });

	beforeEach(async () => {
		// Arrange
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, []);

		// Act
		await openApp(`/events/${event.id}`);
	});

	it('Then the attendee list says so', async () => {
		// Assert
		await expect.element(detailPage.text('Nobody has registered yet.')).toBeVisible();
	});
});

describe('Given a past event', () => {
	const event = eventDetails({ startsAt: PastDate });

	beforeEach(async () => {
		// Arrange
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, []);

		// Act
		await openApp(`/events/${event.id}`);
	});

	it('Then it is marked as past', async () => {
		// Assert
		await expect.element(detailPage.text('Past')).toBeVisible();
	});
});

describe('Given an event that does not exist', () => {
	const event = eventDetails();

	beforeEach(async () => {
		// Arrange
		mockGetFailure(`/events/${event.id}`, 404);
		mockGetFailure(`/events/${event.id}/registrations`, 404);

		// Act
		await openApp(`/events/${event.id}`);
	});

	it('Then the page says that it was not found', async () => {
		// Assert
		await expect.element(appPage.heading('Event not found')).toBeVisible();
	});
});

describe('Given an event that takes a while to load', () => {
	const event = eventDetails();
	let heldEvent: ReturnType<typeof mockHeldGet>;

	beforeEach(async () => {
		// Arrange
		heldEvent = mockHeldGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, []);

		// Act
		await openApp(`/events/${event.id}`);
	});

	afterEach(() => heldEvent.release());

	it('Then the page says that it is loading', async () => {
		// Assert
		await expect.element(detailPage.text('Loading the event…')).toBeVisible();
	});
});

describe.each([
	{ part: 'event', failingPath: (eventId: string) => `/events/${eventId}` },
	{ part: 'attendee list', failingPath: (eventId: string) => `/events/${eventId}/registrations` },
])('Given an $part that fails to load', ({ failingPath }) => {
	const event = eventDetails({ title: 'Pottery' });

	beforeEach(async () => {
		// Arrange
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, []);
		mockGetFailure(failingPath(event.id), 500);

		// Act
		await openApp(`/events/${event.id}`);
	});

	it('Then the page says so', async () => {
		// Assert
		await expect.element(detailPage.text('Failed to load the event.')).toBeVisible();
	});

	describe('When the user tries again, and it works', () => {
		beforeEach(async () => {
			// Arrange
			await expect.element(detailPage.tryAgainButton).toBeVisible();
			mockGet(`/events/${event.id}`, event);
			mockGet(`/events/${event.id}/registrations`, []);

			// Act
			await userEvent.click(detailPage.tryAgainButton);
		});

		it('Then the event is shown', async () => {
			// Assert
			await expect.element(appPage.heading('Pottery')).toBeVisible();
		});
	});
});
