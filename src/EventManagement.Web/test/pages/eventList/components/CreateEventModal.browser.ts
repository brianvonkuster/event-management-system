import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import { EventListPage } from '@test/pages/eventList/pageObjects/EventListPage';
import { AppPage } from '@test/pageObjects/AppPage';
import { createEventModal as modal, type EventFormInput } from '@test/shared/eventForm/pageObjects/EventFormModal';
import { eventDetails, eventListItem } from '@test/testData/events';
import { apiMock, mockGet } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const listPage = new EventListPage();

const validInput: EventFormInput = {
	title: 'Film night',
	description: 'Blankets provided.',
	startsAt: '2099-02-14T19:30',
	maxCapacity: '40',
};
const createdEvent = eventDetails({ title: 'Film night' });

let sentRequests: unknown[];

/** Answers each request to create an event with `respond`, and keeps what was sent. */
const mockCreate = (respond: () => Response | Promise<Response>) => {
	apiMock.use(
		http.post('/api/events', async ({ request }) => {
			sentRequests.push(await request.json());
			return await respond();
		})
	);
};

describe('Given the new event dialog', () => {
	beforeEach(async () => {
		// Arrange
		sentRequests = [];
		mockGet('/events', []);
		mockGet(`/events/${createdEvent.id}`, createdEvent);
		mockGet(`/events/${createdEvent.id}/registrations`, []);
		await openApp('/events');
		await userEvent.click(listPage.newEventButton);
		await modal.waitUntilOpen();
	});

	it('Then the cursor is in the first field', async () => {
		// Assert
		await expect.element(modal.titleInput).toHaveFocus();
	});

	describe('When the user fills it in and creates the event', () => {
		beforeEach(async () => {
			// Arrange
			mockCreate(() => HttpResponse.json(createdEvent, { status: 201 }));

			// Act
			await modal.fill(validInput);
			await userEvent.click(modal.submitButton);
		});

		it('Then the details page of the new event opens', async () => {
			// Assert
			await expect.element(appPage.heading('Film night')).toBeVisible();
			await expect.element(modal.dialog).not.toBeInTheDocument();
		});

		it('Then what was filled in is sent, with the date in UTC', async () => {
			// Assert
			await expect.element(appPage.heading('Film night')).toBeVisible();
			expect(sentRequests).toEqual([
				{
					title: 'Film night',
					description: 'Blankets provided.',
					startsAt: '2099-02-15T01:30:00.000Z',
					maxCapacity: 40,
				},
			]);
		});
	});

	describe('When the user double-clicks the button', () => {
		beforeEach(async () => {
			// Arrange
			mockCreate(() => HttpResponse.json(createdEvent, { status: 201 }));

			// Act
			await modal.fill(validInput);
			await userEvent.dblClick(modal.submitButton);
		});

		it('Then only one event is created', async () => {
			// Assert
			await expect.element(appPage.heading('Film night')).toBeVisible();
			expect(sentRequests).toHaveLength(1);
		});
	});

	describe('When the user creates it without filling it in', () => {
		beforeEach(async () => {
			// Arrange
			mockCreate(() => HttpResponse.json(createdEvent, { status: 201 }));

			// Act
			await userEvent.click(modal.submitButton);
		});

		it('Then each required field says what it needs', async () => {
			// Assert
			await expect.element(modal.message('Enter a title.')).toBeVisible();
			await expect.element(modal.message('Choose a date and time in the future.')).toBeVisible();
			await expect.element(modal.message('Enter a number from 1 to 100,000.')).toBeVisible();
		});

		describe('And then fills it in, and creates it', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.message('Enter a title.')).toBeVisible();

				// Act
				await modal.fill(validInput);
				await userEvent.click(modal.submitButton);
			});

			it('Then only the complete form was sent', async () => {
				// Assert
				await expect.element(appPage.heading('Film night')).toBeVisible();
				// Without waiting, as a toast goes away by itself
				expect(appPage.toast('The event was not created.').query()).toBeNull();
				expect(sentRequests).toEqual([expect.objectContaining({ title: 'Film night' })]);
			});
		});

		describe('And then corrects a field', () => {
			beforeEach(async () => {
				// Act
				await modal.titleInput.fill('Film night');
			});

			it("Then only that field's message goes away", async () => {
				// Assert
				await expect.element(modal.message('Enter a title.')).not.toBeInTheDocument();
				await expect.element(modal.message('Choose a date and time in the future.')).toBeVisible();
			});
		});
	});

	describe('When the user only fills in a capacity, which is not a number', () => {
		beforeEach(async () => {
			// Act
			await userEvent.click(modal.maxCapacityInput);
			await userEvent.keyboard('-');
			await userEvent.click(modal.submitButton);
		});

		it("Then every field says what it needs, and not just the one that the browser's own check finds", async () => {
			// Assert
			await expect.element(modal.message('Enter a number from 1 to 100,000.')).toBeVisible();
			await expect.element(modal.message('Enter a title.')).toBeVisible();
		});
	});

	describe('When the event is still being created', () => {
		let finishCreating: () => void;

		beforeEach(async () => {
			// Arrange
			const { promise, resolve } = Promise.withResolvers<void>();
			finishCreating = resolve;
			mockCreate(async () => {
				await promise;
				return HttpResponse.json(createdEvent, { status: 201 });
			});

			// Act
			await modal.fill(validInput);
			await userEvent.click(modal.submitButton);
		});

		afterEach(() => finishCreating());

		it('Then it cannot be created a second time', async () => {
			// Assert
			await expect.element(modal.submitButton).toBeDisabled();
		});

		describe('And the user closes the dialog before it is done', () => {
			beforeEach(async () => {
				// Arrange
				await userEvent.click(modal.cancelButton);
				await expect.element(modal.dialog).not.toBeInTheDocument();
				mockGet('/events', [eventListItem({ title: 'Film night' })]);

				// Act
				finishCreating();
			});

			it('Then the user stays on the list, which now has the new event', async () => {
				// Assert
				await expect.element(listPage.row('Film night').titleLink).toBeVisible();
				await expect.element(listPage.heading).toBeVisible();
			});
		});
	});

	describe('When the user closes the dialog, and the API then refuses a field', () => {
		beforeEach(async () => {
			// Arrange
			const { promise, resolve } = Promise.withResolvers<Response>();
			mockCreate(() => promise);
			await modal.fill(validInput);
			await userEvent.click(modal.submitButton);
			await userEvent.click(modal.cancelButton);
			await expect.element(modal.dialog).not.toBeInTheDocument();

			// Act
			resolve(HttpResponse.json({ status: 400, errors: { title: ['Not that title.'] } }, { status: 400 }));
		});

		it('Then a toast says that the event was not created', async () => {
			// Assert
			await expect.element(appPage.toast('The event was not created. Please try again.')).toBeVisible();
		});
	});

	describe('When the API refuses a field', () => {
		const refusal = 'Choose a date and time in the future, please.';

		beforeEach(async () => {
			// Arrange
			mockCreate(() => HttpResponse.json({ status: 400, errors: { startsAt: [refusal] } }, { status: 400 }));

			// Act
			await modal.fill(validInput);
			await userEvent.click(modal.submitButton);
		});

		it('Then its message is shown at that field', async () => {
			// Assert
			await expect.element(modal.message(refusal)).toBeVisible();
		});

		describe('And the user changes that field', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.message(refusal)).toBeVisible();

				// Act
				await modal.startsAtInput.fill('2099-03-01T10:00');
			});

			it('Then the message goes away', async () => {
				// Assert
				await expect.element(modal.message(refusal)).not.toBeInTheDocument();
			});
		});
	});

	describe('When creating the event fails', () => {
		beforeEach(async () => {
			// Arrange
			mockCreate(() => new HttpResponse(null, { status: 500 }));

			// Act
			await modal.fill(validInput);
			await userEvent.click(modal.submitButton);
		});

		it('Then a toast says so', async () => {
			// Assert
			await expect.element(appPage.toast('The event was not created. Please try again.')).toBeVisible();
		});

		it('Then the dialog stays open with what was filled in', async () => {
			// Assert
			await expect.element(appPage.toast('The event was not created.')).toBeVisible();
			await expect.element(modal.titleInput).toHaveValue('Film night');
			await expect.element(modal.submitButton).toBeEnabled();
		});
	});

	describe('When the user cancels, and opens it again', () => {
		beforeEach(async () => {
			// Act
			await modal.titleInput.fill('Film night');
			await userEvent.click(modal.cancelButton);
			await expect.element(modal.dialog).not.toBeInTheDocument();
			await userEvent.click(listPage.newEventButton);
		});

		it('Then it is empty', async () => {
			// Assert
			await expect.element(modal.titleInput).toHaveValue('');
		});
	});
});
