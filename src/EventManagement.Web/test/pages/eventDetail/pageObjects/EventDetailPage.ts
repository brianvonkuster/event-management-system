import { page } from 'vitest/browser';

import { AttendeeRow } from '@test/pages/eventDetail/pageObjects/AttendeeRow';

export class EventDetailPage {
	get allEventsLink() {
		return page.getByRole('link', { name: 'All events', exact: true });
	}

	get editButton() {
		return page.getByRole('button', { name: 'Edit event' });
	}

	get deleteButton() {
		return page.getByRole('button', { name: 'Delete event' });
	}

	get attendeesHeading() {
		return page.getByRole('heading', { name: 'Attendees', exact: false });
	}

	get attendees() {
		return page.getByRole('table', { name: 'Attendees', exact: false });
	}

	get tryAgainButton() {
		return page.getByRole('button', { name: 'Try again' });
	}

	/** The nth attendee, counting from 0. */
	attendee(index: number) {
		return new AttendeeRow(
			this.attendees,
			this.attendees
				.getByRole('row')
				.filter({ has: page.getByRole('cell') })
				.nth(index)
		);
	}

	/** The row of the attendee with this name. */
	attendeeNamed(name: string) {
		return new AttendeeRow(this.attendees, this.attendees.getByRole('row').filter({ hasText: name }));
	}

	text(text: string) {
		return page.getByText(text, { exact: true });
	}
}
