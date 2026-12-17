import { HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import { router } from '@/router';
import { deleteEventDialog } from '@test/pages/eventDetail/pageObjects/ConfirmDialog';
import { EventDetailPage } from '@test/pages/eventDetail/pageObjects/EventDetailPage';
import { EventListPage } from '@test/pages/eventList/pageObjects/EventListPage';
import { AppPage } from '@test/pageObjects/AppPage';
import { eventDetails, eventListItem } from '@test/testData/events';
import { mockDelete, mockGet, mockGetFailure } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const listPage = new EventListPage();
const detailPage = new EventDetailPage();

const event = eventDetails({ title: 'Pottery' });
const otherEvent = eventDetails({ title: 'Film night' });

const respond = vi.fn<() => Response | Promise<Response>>();

describe('Given an event, when the user chooses to delete it', () => {
	beforeEach(async () => {
		// Arrange
		respond.mockReset();
		mockDelete(`/events/${event.id}`, respond);
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, []);
		mockGet('/events', [eventListItem({ id: otherEvent.id, title: 'Film night' })]);
		await router.push('/previous-page');
		await openApp(`/events/${event.id}`);

		// Act
		await userEvent.click(detailPage.deleteButton);
	});

	it('Then the app first asks whether to delete it', async () => {
		// Assert
		await expect
			.element(deleteEventDialog.question("Delete Pottery and its list of attendees? This can't be undone."))
			.toBeVisible();
		await expect.element(deleteEventDialog.cancelButton).toHaveFocus();
	});

	describe('And then cancels', () => {
		beforeEach(async () => {
			// Act
			await userEvent.click(deleteEventDialog.cancelButton);
		});

		it('Then nothing is deleted', async () => {
			// Assert
			await expect.element(deleteEventDialog.dialog).not.toBeInTheDocument();
			await expect.element(appPage.heading('Pottery')).toBeVisible();
			expect(respond).not.toHaveBeenCalled();
		});
	});

	describe('And confirms it', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(new HttpResponse(null, { status: 204 }));

			// Act
			await userEvent.click(deleteEventDialog.confirmButton);
		});

		it('Then the list of the other events opens, and a toast says what was deleted', async () => {
			// Assert
			await expect.element(listPage.row('Film night').titleLink).toBeVisible();
			await expect.element(appPage.toast('Pottery was deleted.')).toBeVisible();
		});

		describe("And presses the browser's Back button", () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(listPage.heading).toBeVisible();
				mockGetFailure(`/events/${event.id}`, 404);

				// Act
				router.back();
			});

			it('Then the page from before the deleted event opens', async () => {
				// Assert
				await expect.element(appPage.heading('Page not found')).toBeVisible();
			});
		});
	});

	describe('And confirms it, but it takes a while', () => {
		let finishDeleting: (response: Response) => void;

		beforeEach(async () => {
			// Arrange
			const { promise, resolve } = Promise.withResolvers<Response>();
			finishDeleting = resolve;
			respond.mockReturnValue(promise);

			// Act
			await userEvent.click(deleteEventDialog.confirmButton);
		});

		afterEach(() => finishDeleting(new HttpResponse(null, { status: 204 })));

		it('Then it cannot be deleted a second time', async () => {
			// Assert
			await expect.element(detailPage.deleteButton).toBeDisabled();
		});

		describe('And the user opens another event before it is done', () => {
			beforeEach(async () => {
				// Arrange
				mockGet(`/events/${otherEvent.id}`, otherEvent);
				mockGet(`/events/${otherEvent.id}/registrations`, []);
				await expect.element(deleteEventDialog.dialog).not.toBeInTheDocument();
				await userEvent.click(detailPage.allEventsLink);
				await userEvent.click(listPage.row('Film night').titleLink);
				await expect.element(appPage.heading('Film night')).toBeVisible();

				// Act
				finishDeleting(new HttpResponse(null, { status: 204 }));
			});

			it('Then a toast says that it was deleted, and the user stays where they are', async () => {
				// Assert
				await expect.element(appPage.toast('Pottery was deleted.')).toBeVisible();
				await expect.element(appPage.heading('Film night')).toBeVisible();
			});
		});
	});

	describe('And confirms it, but it fails', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(new HttpResponse(null, { status: 500 }));

			// Act
			await userEvent.click(deleteEventDialog.confirmButton);
		});

		it('Then a toast says so, and the user can try again', async () => {
			// Assert
			await expect.element(appPage.toast('The event was not deleted. Please try again.')).toBeVisible();
			await expect.element(appPage.heading('Pottery')).toBeVisible();
			await expect.element(detailPage.deleteButton).toBeEnabled();
		});
	});
});
