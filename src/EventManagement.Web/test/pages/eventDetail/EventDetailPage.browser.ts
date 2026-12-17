import { HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import { router } from '@/router';
import { unregisterDialog } from '@test/pages/eventDetail/pageObjects/ConfirmDialog';
import { EventDetailPage } from '@test/pages/eventDetail/pageObjects/EventDetailPage';
import { RegisterAttendeeForm } from '@test/pages/eventDetail/pageObjects/RegisterAttendeeForm';
import { EventListPage } from '@test/pages/eventList/pageObjects/EventListPage';
import { AppPage } from '@test/pageObjects/AppPage';
import { eventDetails, eventListItem, PastDate, registration, UpcomingDate } from '@test/testData/events';
import { mockDelete, mockGet, mockGetFailure, mockHeldGet } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const listPage = new EventListPage();
const detailPage = new EventDetailPage();
const registerForm = new RegisterAttendeeForm();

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
	const event = eventDetails({ startsAt: PastDate, maxCapacity: 10 });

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

	it('Then it says why nobody can register, instead of asking for a name', async () => {
		// Assert
		await expect
			.element(detailPage.text('Registration is closed, because this event has already started.'))
			.toBeVisible();
		await expect.element(registerForm.form).not.toBeInTheDocument();
	});
});

describe('Given a full event', () => {
	const event = eventDetails({ startsAt: UpcomingDate, maxCapacity: 2, registeredCount: 2 });
	const maya = registration({ name: 'Maya Patel', email: 'maya@example.com' });
	const tom = registration({ name: 'Tom Becker', email: 'tom@example.com' });

	beforeEach(async () => {
		// Arrange
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, [maya, tom]);
		await router.push('/previous-page');
		await openApp(`/events/${event.id}`);
		await expect.element(detailPage.attendees).toBeVisible();
	});

	it('Then it says why nobody can register, instead of asking for a name', async () => {
		// Assert
		await expect.element(detailPage.text('Registration is closed, because this event is full.')).toBeVisible();
		await expect.element(registerForm.form).not.toBeInTheDocument();
	});

	describe('When the user chooses to unregister someone', () => {
		const unregister = vi.fn<() => Response | Promise<Response>>();

		beforeEach(async () => {
			// Arrange
			unregister.mockReset();
			mockDelete(`/events/${event.id}/registrations/${maya.id}`, unregister);

			// Act
			await userEvent.click(detailPage.attendeeNamed('Maya Patel').unregisterButton);
		});

		it('Then the app first asks whether that is the right person', async () => {
			// Assert
			await expect
				.element(unregisterDialog.question('Unregister Maya Patel (maya@example.com) from this event?'))
				.toBeVisible();
			await expect.element(unregisterDialog.cancelButton).toHaveFocus();
		});

		describe('And then cancels', () => {
			beforeEach(async () => {
				// Act
				await userEvent.click(unregisterDialog.cancelButton);
			});

			it('Then that person stays registered', async () => {
				// Assert
				await expect.element(unregisterDialog.dialog).not.toBeInTheDocument();
				await expect.element(detailPage.attendeeNamed('Maya Patel').row).toBeVisible();
				expect(unregister).not.toHaveBeenCalled();
			});
		});

		describe('And confirms it', () => {
			let finishUnregistering: (response: Response) => void;

			beforeEach(async () => {
				// Arrange
				const { promise, resolve } = Promise.withResolvers<Response>();
				finishUnregistering = resolve;
				unregister.mockReturnValue(promise);

				// Act
				await userEvent.click(unregisterDialog.confirmButton);
			});

			afterEach(() => finishUnregistering(new HttpResponse(null, { status: 204 })));

			it('Then that person is gone without waiting for the API', async () => {
				// Assert
				await expect.element(detailPage.attendeeNamed('Maya Patel').row).not.toBeInTheDocument();
				await expect.element(detailPage.attendeeNamed('Tom Becker').row).toBeVisible();
				await expect.poll(() => unregister.mock.calls.length).toBe(1);
			});

			it('Then their place is free for someone else', async () => {
				// Assert
				await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 1 of 2');
				await expect.element(detailPage.text('1 place left')).toBeVisible();
				await expect.element(registerForm.form).toBeVisible();
			});
		});

		describe('And confirms it, but it fails', () => {
			beforeEach(async () => {
				// Arrange
				unregister.mockReturnValue(new HttpResponse(null, { status: 500 }));

				// Act
				await userEvent.click(unregisterDialog.confirmButton);
			});

			it('Then a toast says who is still registered', async () => {
				// Assert
				await expect.element(appPage.toast('Maya Patel was not unregistered. Please try again.')).toBeVisible();
			});

			it('Then that person is back in the same place', async () => {
				// Assert
				await expect.element(appPage.toast('Maya Patel was not unregistered.')).toBeVisible();
				await expect.element(detailPage.attendee(0).name).toHaveTextContent('Maya Patel');
				await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 2 of 2');
			});
		});

		describe("And presses the browser's Back button instead", () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(unregisterDialog.dialog).toBeVisible();

				// Act
				router.back();
			});

			it('Then the question goes away', async () => {
				// Assert
				await expect.element(appPage.heading('Page not found')).toBeVisible();
				await expect.element(unregisterDialog.dialog).not.toBeInTheDocument();
			});
		});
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
