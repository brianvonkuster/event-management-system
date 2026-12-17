import { page } from 'vitest/browser';

import { EventListRow } from '@test/pages/eventList/pageObjects/EventListRow';

export class EventListPage {
	get heading() {
		return page.getByRole('heading', { name: 'Events', exact: true });
	}

	get newEventButton() {
		return page.getByRole('button', { name: 'New event' });
	}

	get pastButton() {
		return page.getByRole('button', { name: 'Past' });
	}

	get tryAgainButton() {
		return page.getByRole('button', { name: 'Try again' });
	}

	get table() {
		return page.getByRole('table');
	}

	get titleLinks() {
		return this.table.getByRole('link');
	}

	/** The row of the event with this title. */
	row(title: string) {
		return new EventListRow(this.table, this.table.getByRole('row').filter({ hasText: title }));
	}

	message(text: string) {
		return this.table.getByText(text, { exact: true });
	}
}
