import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import { unregisterDialog } from '@test/pages/eventDetail/pageObjects/ConfirmDialog';
import { EventDetailPage } from '@test/pages/eventDetail/pageObjects/EventDetailPage';
import { RegisterAttendeeForm } from '@test/pages/eventDetail/pageObjects/RegisterAttendeeForm';
import { AppPage } from '@test/pageObjects/AppPage';
import { editEventModal as modal } from '@test/shared/eventForm/pageObjects/EventFormModal';
import { eventDetails, registration, UpcomingDate } from '@test/testData/events';
import { apiMock, mockDelete, mockGet, mockGetFailure } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const detailPage = new EventDetailPage();
const registerForm = new RegisterAttendeeForm();

const respond = vi.fn<() => Response | Promise<Response>>();
let sentRequests: unknown[];

/** Opens an event's page and its edit dialog. The API answers an update with `respond`. */
const openEditDialog = async (event: ReturnType<typeof eventDetails>, registrations = [registration()]) => {
	sentRequests = [];
	respond.mockReset();
	mockGet(`/events/${event.id}`, event);
	mockGet(`/events/${event.id}/registrations`, registrations);
	apiMock.use(
		http.put(`/api/events/${event.id}`, async ({ request }) => {
			sentRequests.push(await request.json());
			return await respond();
		})
	);
	await openApp(`/events/${event.id}`);
	await userEvent.click(detailPage.editButton);
	await modal.waitUntilOpen();
};

describe('Given the edit dialog of an upcoming event that is full', () => {
	const event = eventDetails({
		title: 'Pottery',
		description: 'No experience needed.',
		startsAt: UpcomingDate,
		maxCapacity: 1,
		registeredCount: 1,
	});
	const maya = registration({ name: 'Maya Patel' });

	beforeEach(async () => {
		// Arrange
		await openEditDialog(event, [maya]);
	});

	it('Then it starts with what the event is now, and the cursor in the first field', async () => {
		// Assert
		await expect.element(modal.titleInput).toHaveValue('Pottery');
		await expect.element(modal.descriptionInput).toHaveValue('No experience needed.');
		await expect.element(modal.startsAtInput).toHaveValue('2099-06-15T18:30');
		await expect.element(modal.maxCapacityInput).toHaveValue(1);
		await expect.element(modal.titleInput).toHaveFocus();
	});

	describe('When the user changes everything and saves', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(
				HttpResponse.json({
					...event,
					title: 'Glazing',
					description: 'Bring your pots.',
					startsAt: '2099-02-15T01:30:00Z',
					maxCapacity: 5,
				})
			);

			// Act
			await modal.fill({
				title: 'Glazing',
				description: 'Bring your pots.',
				startsAt: '2099-02-14T19:30',
				maxCapacity: '5',
			});
			await userEvent.click(modal.submitButton);
		});

		it('Then the dialog closes, and the page shows the changes', async () => {
			// Assert
			await expect.element(modal.dialog).not.toBeInTheDocument();
			await expect.element(appPage.heading('Glazing')).toBeVisible();
			await expect.element(detailPage.text('Bring your pots.')).toBeVisible();
			await expect.element(detailPage.text('Feb 14, 2099, 7:30 PM')).toBeVisible();
			await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 1 of 5');
		});

		it('Then people can register for the places that were added', async () => {
			// Assert
			await expect.element(detailPage.text('4 places left')).toBeVisible();
			await expect.element(registerForm.form).toBeVisible();
		});

		it('Then every field is sent, with the date in UTC', async () => {
			// Assert
			await expect.element(appPage.heading('Glazing')).toBeVisible();
			expect(sentRequests).toEqual([
				{
					title: 'Glazing',
					description: 'Bring your pots.',
					startsAt: '2099-02-15T01:30:00.000Z',
					maxCapacity: 5,
				},
			]);
		});

		describe('And then edits it again', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.dialog).not.toBeInTheDocument();

				// Act
				await userEvent.click(detailPage.editButton);
			});

			it('Then the dialog starts with the changes', async () => {
				// Assert
				await expect.element(modal.titleInput).toHaveValue('Glazing');
				await expect.element(modal.startsAtInput).toHaveValue('2099-02-14T19:30');
			});
		});
	});

	describe('When the user changes something, but cancels', () => {
		beforeEach(async () => {
			// Act
			await modal.titleInput.fill('Glazing');
			await userEvent.click(modal.cancelButton);
		});

		it('Then the event stays as it was', async () => {
			// Assert
			await expect.element(modal.dialog).not.toBeInTheDocument();
			await expect.element(appPage.heading('Pottery')).toBeVisible();
			expect(sentRequests).toEqual([]);
		});

		describe('And opens the dialog again', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.dialog).not.toBeInTheDocument();

				// Act
				await userEvent.click(detailPage.editButton);
			});

			it('Then it starts with what the event is now', async () => {
				// Assert
				await expect.element(modal.titleInput).toHaveValue('Pottery');
			});
		});
	});

	describe('When the user empties a field and saves', () => {
		beforeEach(async () => {
			// Act
			await modal.titleInput.fill('');
			await userEvent.click(modal.submitButton);
		});

		it('Then the field says what it needs', async () => {
			// Assert
			await expect.element(modal.message('Enter a title.')).toBeVisible();
		});

		describe('And then fills it in, and saves again', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.message('Enter a title.')).toBeVisible();
				respond.mockReturnValue(HttpResponse.json({ ...event, title: 'Glazing' }));

				// Act
				await modal.titleInput.fill('Glazing');
				await userEvent.click(modal.submitButton);
			});

			it('Then only the complete form was sent', async () => {
				// Assert
				await expect.element(appPage.heading('Glazing')).toBeVisible();
				// Without waiting, as a toast goes away by itself
				expect(appPage.toast('The event was not updated.').query()).toBeNull();
				expect(sentRequests).toEqual([expect.objectContaining({ title: 'Glazing' })]);
			});
		});
	});

	describe('When the API refuses the capacity, as more people are registered', () => {
		const refusal = 'Enter 2 or more, as that many people are registered.';

		beforeEach(async () => {
			// Arrange
			respond.mockImplementation(() =>
				HttpResponse.json({ status: 400, errors: { maxCapacity: [refusal] } }, { status: 400 })
			);

			// Act
			await userEvent.click(modal.submitButton);
		});

		it('Then its message is shown at that field', async () => {
			// Assert
			await expect.element(modal.message(refusal)).toBeVisible();
		});

		describe('And the user types another capacity that is refused', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.message(refusal)).toBeVisible();

				// Act
				await userEvent.tripleClick(modal.maxCapacityInput);
				await userEvent.keyboard('0{Backspace}1{Enter}');
				await expect.poll(() => sentRequests.length).toBe(2);
				await expect.element(modal.submitButton).toBeEnabled();
				await userEvent.keyboard('{Tab}');
			});

			it('Then its message is shown, also after leaving the field', async () => {
				// Assert
				await expect.element(modal.maxCapacityInput).not.toHaveFocus();
				await expect.element(modal.message(refusal)).toBeVisible();
			});
		});

		describe('And the user unregisters someone, then saves the same capacity', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(modal.message(refusal)).toBeVisible();
				await userEvent.click(modal.cancelButton);
				await expect.element(modal.dialog).not.toBeInTheDocument();
				mockDelete(
					`/events/${event.id}/registrations/${maya.id}`,
					() => new HttpResponse(null, { status: 204 })
				);
				await userEvent.click(detailPage.attendeeNamed('Maya Patel').unregisterButton);
				await userEvent.click(unregisterDialog.confirmButton);
				await expect.element(unregisterDialog.dialog).not.toBeInTheDocument();
				await userEvent.click(detailPage.editButton);
				respond.mockReturnValue(HttpResponse.json({ ...event, title: 'Pottery for one' }));

				// Act
				await userEvent.click(modal.submitButton);
			});

			it('Then the event is saved', async () => {
				// Assert
				await expect.element(appPage.heading('Pottery for one')).toBeVisible();
			});
		});
	});

	describe('When the changes are still being saved', () => {
		let finishSaving: (response: Response) => void;

		beforeEach(async () => {
			// Arrange
			const { promise, resolve } = Promise.withResolvers<Response>();
			finishSaving = resolve;
			respond.mockReturnValue(promise);

			// Act
			await modal.titleInput.fill('Glazing');
			await userEvent.click(modal.submitButton);
		});

		afterEach(() => finishSaving(HttpResponse.json(event)));

		it('Then they cannot be saved a second time', async () => {
			// Assert
			await expect.element(modal.submitButton).toBeDisabled();
		});

		describe('And the user closes the dialog before it is done', () => {
			beforeEach(async () => {
				// Arrange
				await userEvent.click(modal.cancelButton);
				await expect.element(modal.dialog).not.toBeInTheDocument();

				// Act
				finishSaving(HttpResponse.json({ ...event, title: 'Glazing' }));
			});

			it('Then the page still shows the changes', async () => {
				// Assert
				await expect.element(appPage.heading('Glazing')).toBeVisible();
			});
		});
	});

	describe('When the event has been deleted since the page opened', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(new HttpResponse(null, { status: 404 }));
			mockGetFailure(`/events/${event.id}`, 404);
			mockGetFailure(`/events/${event.id}/registrations`, 404);

			// Act
			await userEvent.click(modal.submitButton);
		});

		it('Then the page says that it was not found', async () => {
			// Assert
			await expect.element(appPage.heading('Event not found')).toBeVisible();
			await expect.element(modal.dialog).not.toBeInTheDocument();
		});
	});

	describe('When saving fails', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(new HttpResponse(null, { status: 500 }));

			// Act
			await modal.titleInput.fill('Glazing');
			await userEvent.click(modal.submitButton);
		});

		it('Then a toast says so, and the dialog keeps what was filled in', async () => {
			// Assert
			await expect.element(appPage.toast('The event was not updated. Please try again.')).toBeVisible();
			await expect.element(modal.titleInput).toHaveValue('Glazing');
			await expect.element(modal.submitButton).toBeEnabled();
		});
	});
});

describe('Given the edit dialog of a past event', () => {
	// The form shows no seconds, so these are lost unless the original date is sent
	const startsAt = '2001-03-10T18:00:42.000Z';
	const event = eventDetails({ title: 'Potery', startsAt, maxCapacity: 10 });

	beforeEach(async () => {
		// Arrange
		await openEditDialog(event);
		respond.mockReturnValue(HttpResponse.json({ ...event, title: 'Pottery' }));
	});

	describe('When the user corrects the title', () => {
		beforeEach(async () => {
			// Act
			await modal.titleInput.fill('Pottery');
			await userEvent.click(modal.submitButton);
		});

		it('Then it is saved, with exactly the same date', async () => {
			// Assert
			await expect.element(appPage.heading('Pottery')).toBeVisible();
			expect(sentRequests).toEqual([expect.objectContaining({ startsAt })]);
		});
	});

	describe('When the user changes the date to another one in the past', () => {
		beforeEach(async () => {
			// Act
			await modal.startsAtInput.fill('2001-03-11T12:00');
			await userEvent.click(modal.submitButton);
		});

		it('Then the date field says what it needs, and nothing is sent', async () => {
			// Assert
			await expect.element(modal.message('Choose a date and time in the future.')).toBeVisible();
			expect(sentRequests).toEqual([]);
		});
	});
});
