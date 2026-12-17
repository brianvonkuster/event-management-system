import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-vue';

import App from '@/App.vue';
import { AppPage } from '@test/pageObjects/AppPage';

describe('Given the app', () => {
	const appPage = new AppPage();

	describe('When it opens', () => {
		beforeEach(async () => {
			// Act
			await render(App);
		});

		it('Then the product name is the page heading', async () => {
			// Assert
			await expect.element(appPage.heading).toHaveTextContent('Event Management');
		});
	});
});
