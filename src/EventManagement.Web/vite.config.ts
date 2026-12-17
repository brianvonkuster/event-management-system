import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [vue()],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
			'@test': fileURLToPath(new URL('./test', import.meta.url)),
		},
	},
	optimizeDeps: {
		// Found late on a cold cache, these reload the page in the middle of a browser test
		include: ['vue'],
	},
	server: {
		port: 5173,
		proxy: {
			// Same origin in development, so the API needs no CORS setup
			'/api': 'http://localhost:5080',
		},
	},
	test: {
		expect: {
			requireAssertions: true,
		},
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					include: ['test/**/*.spec.ts'],
					environment: 'node',
				},
			},
			{
				extends: true,
				test: {
					name: 'browser',
					include: ['test/**/*.browser.ts'],
					browser: {
						enabled: true,
						headless: true,
						provider: playwright(),
						instances: [{ browser: 'chromium' }],
						viewport: { width: 1280, height: 800 },
					},
				},
			},
		],
	},
});
