import { beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import { EventListPage } from '@test/pages/eventList/pageObjects/EventListPage';
import { AppPage } from '@test/pageObjects/AppPage';
import { mockGet } from '@test/testUtils/apiMock';
import { openApp } from '@test/testUtils/openApp';

const appPage = new AppPage();
const listPage = new EventListPage();

describe('Given an address that the app does not have', () => {
	beforeEach(async () => {
		// Arrange
		mockGet('/events', []);

		// Act
		await openApp('/nothing/here');
	});

	it('Then the page says that it was not found', async () => {
		// Assert
		await expect.element(appPage.heading('Page not found')).toBeVisible();
	});

	describe('When the user clicks the app name', () => {
		beforeEach(async () => {
			// Act
			await userEvent.click(appPage.homeLink);
		});

		it('Then the event list opens', async () => {
			// Assert
			await expect.element(listPage.heading).toBeVisible();
		});
	});
});
