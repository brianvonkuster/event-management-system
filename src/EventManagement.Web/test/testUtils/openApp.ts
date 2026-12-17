import { render } from 'vitest-browser-vue';

import App from '@/App.vue';
import { router } from '@/router';

/** Opens the whole app at a path, as a user would. */
export const openApp = async (path: string) => {
	await router.push(path);
	await render(App);
};
