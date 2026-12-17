import { page } from 'vitest/browser';

export class AppPage {
	readonly heading = page.getByRole('heading', { level: 1 });
}
