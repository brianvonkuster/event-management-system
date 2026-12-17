import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import { EventDetailPage } from '@test/pages/eventDetail/pageObjects/EventDetailPage';
import { EventListPage } from '@test/pages/eventList/pageObjects/EventListPage';
import { AppPage } from '@test/pageObjects/AppPage';
import {
	EarlierPastDate,
	eventDetails,
	eventListItem,
	LaterUpcomingDate,
	PastDate,
	UpcomingDate,
} from '@test/testData/events';
import { mockGet, mockGetFailure, mockHeldGet } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const listPage = new EventListPage();
const detailPage = new EventDetailPage();

describe('Given past and upcoming events', () => {
	const earlierPastEvent = eventListItem({ title: 'Book swap', startsAt: EarlierPastDate });
	const pastEvent = eventListItem({ title: 'Volunteer orientation', startsAt: PastDate });
	const upcomingEvent = eventListItem({ title: 'Pottery', startsAt: UpcomingDate });
	const laterEvent = eventListItem({ title: 'Clean-up', startsAt: LaterUpcomingDate });

	beforeEach(() => {
		// Arrange
		mockGet('/events', [earlierPastEvent, pastEvent, upcomingEvent, laterEvent]);
	});

	describe('When the event list opens', () => {
		beforeEach(async () => {
			// Act
			await openApp('/');
		});

		it('Then only the upcoming events are listed, the next one first', async () => {
			// Assert
			await expect.element(listPage.titleLinks.first()).toHaveTextContent('Pottery');
			expect(listPage.titleLinks.elements().map((link) => link.textContent)).toEqual(['Pottery', 'Clean-up']);
		});

		it("Then an event's date is shown in the reader's time zone", async () => {
			// Assert
			await expect.element(listPage.titleLinks.first()).toBeVisible();
			await expect.element(listPage.row('Pottery').date).toHaveTextContent('Jun 15, 2099, 6:30 PM');
		});

		describe('And the user chooses past events', () => {
			beforeEach(async () => {
				// Act
				await userEvent.click(listPage.pastButton);
			});

			it('Then only the past events are listed, the latest one first', async () => {
				// Assert
				await expect.element(listPage.titleLinks.first()).toHaveTextContent('Volunteer orientation');
				expect(listPage.titleLinks.elements().map((link) => link.textContent)).toEqual([
					'Volunteer orientation',
					'Book swap',
				]);
			});

			it('Then they are marked as past', async () => {
				// Assert
				await expect.element(listPage.row('Book swap').status).toHaveTextContent('Past');
			});
		});

		describe.each([
			{ part: 'title', clickTarget: () => listPage.row('Pottery').titleLink },
			{ part: 'row, away from its title', clickTarget: () => listPage.row('Pottery').registered },
		])("And the user clicks an event's $part", ({ clickTarget }) => {
			beforeEach(async () => {
				// Arrange
				mockGet(`/events/${upcomingEvent.id}`, eventDetails({ ...upcomingEvent }));
				mockGet(`/events/${upcomingEvent.id}/registrations`, []);
				await expect.element(listPage.titleLinks.first()).toBeVisible();

				// Act
				await userEvent.click(clickTarget());
			});

			it('Then the details page of that event opens', async () => {
				// Assert
				await expect.element(appPage.heading('Pottery')).toBeVisible();
				await expect.element(detailPage.attendeesHeading).toBeVisible();
			});
		});
	});
});

describe('Given events with different numbers of places left', () => {
	beforeEach(() => {
		// Arrange
		mockGet('/events', [
			eventListItem({ title: 'Baking', registeredCount: 8, maxCapacity: 8 }),
			eventListItem({ title: 'Chess', registeredCount: 11, maxCapacity: 12 }),
			eventListItem({ title: 'Marathon', registeredCount: 500, maxCapacity: 20_000 }),
		]);
	});

	describe.each([
		{ title: 'Baking', registered: '8 of 8', status: 'Full' },
		{ title: 'Chess', registered: '11 of 12', status: '1 place left' },
		{ title: 'Marathon', registered: '500 of 20,000', status: '19,500 places left' },
	])('When $registered places are taken', ({ title, registered, status }) => {
		beforeEach(async () => {
			// Act
			await openApp('/events');
			await expect.element(listPage.titleLinks.first()).toBeVisible();
		});

		it(`Then the event shows that, and '${status}'`, async () => {
			// Assert
			await expect.element(listPage.row(title).registered).toHaveTextContent(registered);
			await expect.element(listPage.row(title).status).toHaveTextContent(status);
		});
	});
});

describe('Given an event with a very long title', () => {
	const longTitle = 'An evening of short talks about very long titles and the tables they have to fit into, part two';

	beforeEach(async () => {
		// Arrange
		mockGet('/events', [eventListItem({ title: longTitle })]);

		// Act
		await openApp('/events');
	});

	it('Then it is cut off, with the full title in a tooltip', async () => {
		// Assert
		await expect.element(listPage.titleLinks.first()).toHaveAttribute('title', longTitle);
		const link = listPage.titleLinks.first().element();
		expect(link.scrollWidth).toBeGreaterThan(link.clientWidth);
	});
});

describe.each([
	{ given: 'no events', events: [], message: 'No events yet.' },
	{ given: 'only past events', events: [eventListItem({ startsAt: PastDate })], message: 'No upcoming events.' },
])('Given $given', ({ events, message }) => {
	beforeEach(async () => {
		// Arrange
		mockGet('/events', events);

		// Act
		await openApp('/events');
	});

	it(`Then the list says '${message}'`, async () => {
		// Assert
		await expect.element(listPage.message(message)).toBeVisible();
	});
});

describe('Given only upcoming events', () => {
	beforeEach(async () => {
		// Arrange
		mockGet('/events', [eventListItem()]);
		await openApp('/events');
	});

	describe('When the user chooses past events', () => {
		beforeEach(async () => {
			// Act
			await userEvent.click(listPage.pastButton);
		});

		it('Then the list says that there are none', async () => {
			// Assert
			await expect.element(listPage.message('No past events.')).toBeVisible();
		});
	});
});

describe('Given events that take a while to load', () => {
	let heldEvents: ReturnType<typeof mockHeldGet>;

	beforeEach(async () => {
		// Arrange
		heldEvents = mockHeldGet('/events', [eventListItem({ title: 'Pottery' })]);

		// Act
		await openApp('/events');
	});

	afterEach(() => heldEvents.release());

	it('Then the list says that it is loading', async () => {
		// Assert
		await expect.element(listPage.message('Loading events…')).toBeVisible();
	});

	describe('When they have loaded', () => {
		beforeEach(() => {
			// Act
			heldEvents.release();
		});

		it('Then the events replace the message', async () => {
			// Assert
			await expect.element(listPage.row('Pottery').titleLink).toBeVisible();
			await expect.element(listPage.message('Loading events…')).not.toBeInTheDocument();
		});
	});
});

describe('Given events that fail to load', () => {
	beforeEach(async () => {
		// Arrange
		mockGetFailure('/events', 500);

		// Act
		await openApp('/events');
	});

	it('Then the list says so', async () => {
		// Assert
		await expect.element(listPage.message('Failed to load events.')).toBeVisible();
	});

	describe('When the user tries again, and it works', () => {
		beforeEach(async () => {
			// Arrange
			await expect.element(listPage.tryAgainButton).toBeVisible();
			mockGet('/events', [eventListItem({ title: 'Pottery' })]);

			// Act
			await userEvent.click(listPage.tryAgainButton);
		});

		it('Then the events are listed', async () => {
			// Assert
			await expect.element(listPage.row('Pottery').titleLink).toBeVisible();
		});
	});
});
