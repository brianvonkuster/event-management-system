import { page } from 'vitest/browser';

export class AppPage {
	get homeLink() {
		return page.getByRole('link', { name: 'Event Management' });
	}

	heading(name: string) {
		return page.getByRole('heading', { level: 1, name, exact: true });
	}

	toast(text: string) {
		return page.getByRole('alert').filter({ hasText: text });
	}
}
