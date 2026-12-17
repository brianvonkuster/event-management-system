import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import { unregisterDialog } from '@test/pages/eventDetail/pageObjects/ConfirmDialog';
import { EventDetailPage } from '@test/pages/eventDetail/pageObjects/EventDetailPage';
import { RegisterAttendeeForm } from '@test/pages/eventDetail/pageObjects/RegisterAttendeeForm';
import { AppPage } from '@test/pageObjects/AppPage';
import { eventDetails, registration, UpcomingDate } from '@test/testData/events';
import { apiMock, mockDelete, mockGet, mockGetFailure } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const detailPage = new EventDetailPage();
const registerForm = new RegisterAttendeeForm();

const event = eventDetails({ title: 'Pottery', startsAt: UpcomingDate, maxCapacity: 3, registeredCount: 1 });
const maya = registration({ name: 'Maya Patel', email: 'maya@example.com' });
const tom = registration({ name: 'Tom Becker', email: 'tom@example.com', registeredAt: '2025-05-02T02:00:00Z' });
const aisha = registration({ name: 'Aisha Khan', email: 'aisha@example.com' });

const respond = vi.fn<() => Response | Promise<Response>>();
let sentRequests: unknown[];

const refusal = (errors: Record<string, string[]>) => HttpResponse.json({ status: 400, errors }, { status: 400 });

describe('Given an event with places left', () => {
	beforeEach(async () => {
		// Arrange
		sentRequests = [];
		respond.mockReset();
		mockGet(`/events/${event.id}`, event);
		mockGet(`/events/${event.id}/registrations`, [maya]);
		apiMock.use(
			http.post(`/api/events/${event.id}/registrations`, async ({ request }) => {
				sentRequests.push(await request.json());
				return await respond();
			})
		);
		await openApp(`/events/${event.id}`);
		await expect.element(registerForm.form).toBeVisible();
	});

	describe('When the user registers someone', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(HttpResponse.json(tom, { status: 201 }));

			// Act
			await registerForm.fill({ name: 'Tom Becker', email: 'tom@example.com' });
			await userEvent.click(registerForm.registerButton);
		});

		it('Then that person is last in the list, and has taken a place', async () => {
			// Assert
			await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 2 of 3');
			await expect.element(detailPage.text('1 place left')).toBeVisible();
			await expect.element(detailPage.attendee(1).name).toHaveTextContent('Tom Becker');
			await expect.element(detailPage.attendee(1).registeredOn).toHaveTextContent('May 1, 2025, 9:00 PM');
		});

		it('Then a toast says so', async () => {
			// Assert
			await expect.element(appPage.toast('Tom Becker is registered.')).toBeVisible();
		});

		it('Then what was filled in is sent', async () => {
			// Assert
			await expect.element(appPage.toast('Tom Becker is registered.')).toBeVisible();
			expect(sentRequests).toEqual([{ name: 'Tom Becker', email: 'tom@example.com' }]);
		});

		it('Then the form is ready for the next person', async () => {
			// Assert
			await expect.element(registerForm.nameInput).toHaveValue('');
			await expect.element(registerForm.emailInput).toHaveValue('');
			await expect.element(registerForm.nameInput).toHaveFocus();
			await expect.element(registerForm.registerButton).toBeEnabled();
			await expect.element(registerForm.message('Enter a name.')).not.toBeInTheDocument();
		});

		describe("And starts typing the next person's email address", () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(registerForm.emailInput).toHaveValue('');

				// Act
				await registerForm.emailInput.fill('aisha');
			});

			it('Then it is not called invalid yet', async () => {
				// Assert
				await expect.element(registerForm.emailInput).toHaveValue('aisha');
				await expect
					.element(registerForm.message('Enter a valid email address, such as name@example.com.'))
					.not.toBeInTheDocument();
			});
		});

		describe('And then someone for the last place', () => {
			beforeEach(async () => {
				// Arrange
				await expect.element(registerForm.nameInput).toHaveValue('');
				respond.mockReturnValue(HttpResponse.json(aisha, { status: 201 }));

				// Act
				await registerForm.fill({ name: 'Aisha Khan', email: 'aisha@example.com' });
				await userEvent.click(registerForm.registerButton);
			});

			it('Then the form makes way for the reason that nobody else can register', async () => {
				// Assert
				await expect
					.element(detailPage.text('Registration is closed, because this event is full.'))
					.toBeVisible();
				await expect.element(registerForm.form).not.toBeInTheDocument();
			});
		});
	});

	describe('When the user double-clicks Register', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(HttpResponse.json(tom, { status: 201 }));

			// Act
			await registerForm.fill({ name: 'Tom Becker', email: 'tom@example.com' });
			await userEvent.dblClick(registerForm.registerButton);
		});

		it('Then that person is sent only once', async () => {
			// Assert
			await expect.element(appPage.toast('Tom Becker is registered.')).toBeVisible();
			expect(sentRequests).toHaveLength(1);
		});
	});

	describe('When the user starts typing an email address', () => {
		beforeEach(async () => {
			// Act
			await registerForm.emailInput.fill('tom');
		});

		it('Then it is not called invalid yet', async () => {
			// Assert
			await expect.element(registerForm.emailInput).toHaveValue('tom');
			await expect.element(registerForm.message('Enter a name.')).not.toBeInTheDocument();
			await expect
				.element(registerForm.message('Enter a valid email address, such as name@example.com.'))
				.not.toBeInTheDocument();
		});

		describe('And registers before it is finished', () => {
			beforeEach(async () => {
				// Act
				await userEvent.click(registerForm.registerButton);
			});

			it('Then each field says what it needs', async () => {
				// Assert
				await expect.element(registerForm.message('Enter a name.')).toBeVisible();
				await expect
					.element(registerForm.message('Enter a valid email address, such as name@example.com.'))
					.toBeVisible();
			});

			describe('And then finishes it, and registers again', () => {
				beforeEach(async () => {
					// Arrange
					await expect.element(registerForm.message('Enter a name.')).toBeVisible();
					respond.mockReturnValue(HttpResponse.json(tom, { status: 201 }));

					// Act
					await registerForm.fill({ name: 'Tom Becker', email: 'tom@example.com' });
					await userEvent.click(registerForm.registerButton);
				});

				it('Then only the finished form was sent', async () => {
					// Assert
					await expect.element(appPage.toast('Tom Becker is registered.')).toBeVisible();
					// Without waiting, as a toast goes away by itself
					expect(appPage.toast('The attendee was not registered.').query()).toBeNull();
					expect(sentRequests).toEqual([{ name: 'Tom Becker', email: 'tom@example.com' }]);
				});
			});

			describe('And corrects the email address', () => {
				beforeEach(async () => {
					// Arrange
					await expect.element(registerForm.message('Enter a name.')).toBeVisible();

					// Act
					await registerForm.emailInput.fill('tom@example.com');
				});

				it('Then only that message goes away, without registering again', async () => {
					// Assert
					await expect
						.element(registerForm.message('Enter a valid email address, such as name@example.com.'))
						.not.toBeInTheDocument();
					await expect.element(registerForm.message('Enter a name.')).toBeVisible();
				});
			});
		});
	});

	describe('When someone is still being registered', () => {
		let finishRegistering: (response: Response) => void;

		beforeEach(async () => {
			// Arrange
			const { promise, resolve } = Promise.withResolvers<Response>();
			finishRegistering = resolve;
			respond.mockReturnValue(promise);

			// Act
			await registerForm.fill({ name: 'Tom Becker', email: 'tom@example.com' });
			await userEvent.click(registerForm.registerButton);
		});

		afterEach(() => finishRegistering(HttpResponse.json(tom, { status: 201 })));

		it('Then they cannot be registered a second time', async () => {
			// Assert
			await expect.element(registerForm.registerButton).toBeDisabled();
		});
	});

	describe('When the user registers someone who already is', () => {
		const alreadyRegistered = 'This person is already registered.';

		beforeEach(async () => {
			// Arrange
			respond.mockImplementation(() => refusal({ email: [alreadyRegistered] }));

			// Act
			await registerForm.fill({ name: 'Maya Patel', email: 'maya@example.com' });
			await userEvent.click(registerForm.registerButton);
			await expect.element(registerForm.message(alreadyRegistered)).toBeVisible();
		});

		it('Then the form keeps what was filled in', async () => {
			// Assert
			await expect.element(registerForm.nameInput).toHaveValue('Maya Patel');
			await expect.element(registerForm.emailInput).toHaveValue('maya@example.com');
		});

		describe('And does it again, with spaces around the email address', () => {
			beforeEach(async () => {
				// Act
				await registerForm.emailInput.fill(' maya@example.com ');
				await userEvent.click(registerForm.registerButton);
			});

			it('Then the message is shown again, and the spaces were not sent', async () => {
				// Assert
				await expect.poll(() => sentRequests.length).toBe(2);
				await expect.element(registerForm.message(alreadyRegistered)).toBeVisible();
				expect(sentRequests[1]).toEqual({ name: 'Maya Patel', email: 'maya@example.com' });
			});
		});

		describe('And changes the email address', () => {
			beforeEach(async () => {
				// Act
				await registerForm.emailInput.fill('tom@example.com');
			});

			it('Then the message goes away', async () => {
				// Assert
				await expect.element(registerForm.message(alreadyRegistered)).not.toBeInTheDocument();
			});
		});

		describe('And unregisters that person, then registers them again', () => {
			beforeEach(async () => {
				// Arrange
				mockDelete(
					`/events/${event.id}/registrations/${maya.id}`,
					() => new HttpResponse(null, { status: 204 })
				);
				await userEvent.click(detailPage.attendeeNamed('Maya Patel').unregisterButton);
				await userEvent.click(unregisterDialog.confirmButton);
				await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 0 of 3');
				await expect.element(unregisterDialog.dialog).not.toBeInTheDocument();
				respond.mockReturnValue(HttpResponse.json(registration({ name: 'Maya Patel' }), { status: 201 }));

				// Act
				await userEvent.click(registerForm.registerButton);
			});

			it('Then they are registered', async () => {
				// Assert
				await expect.element(appPage.toast('Maya Patel is registered.')).toBeVisible();
				await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 1 of 3');
			});
		});
	});

	describe('When the event has filled up since the page opened', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(refusal({ eventId: ['This event is full.'] }));
			mockGet(`/events/${event.id}/registrations`, [maya, tom, aisha]);

			// Act
			await registerForm.fill({ name: 'Lucas Moreau', email: 'lucas@example.com' });
			await userEvent.click(registerForm.registerButton);
		});

		it('Then a toast says so', async () => {
			// Assert
			await expect.element(appPage.toast('This event is full.')).toBeVisible();
		});

		it('Then the page shows who took the other places', async () => {
			// Assert
			await expect.element(detailPage.attendeesHeading).toHaveTextContent('Attendees 3 of 3');
			await expect.element(detailPage.attendeeNamed('Aisha Khan').row).toBeVisible();
		});
	});

	describe('When the event has been deleted since the page opened', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(new HttpResponse(null, { status: 404 }));
			mockGetFailure(`/events/${event.id}`, 404);
			mockGetFailure(`/events/${event.id}/registrations`, 404);

			// Act
			await registerForm.fill({ name: 'Tom Becker', email: 'tom@example.com' });
			await userEvent.click(registerForm.registerButton);
		});

		it('Then the page says that it was not found', async () => {
			// Assert
			await expect.element(appPage.heading('Event not found')).toBeVisible();
		});
	});

	describe('When registering fails', () => {
		beforeEach(async () => {
			// Arrange
			respond.mockReturnValue(new HttpResponse(null, { status: 500 }));

			// Act
			await registerForm.fill({ name: 'Tom Becker', email: 'tom@example.com' });
			await userEvent.click(registerForm.registerButton);
		});

		it('Then a toast says so, and the form keeps what was filled in', async () => {
			// Assert
			await expect.element(appPage.toast('The attendee was not registered. Please try again.')).toBeVisible();
			await expect.element(registerForm.nameInput).toHaveValue('Tom Becker');
			await expect.element(registerForm.emailInput).toHaveValue('tom@example.com');
			await expect.element(registerForm.registerButton).toBeEnabled();
		});
	});
});
