import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { msw } from 'msw/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [vue(), tailwindcss()],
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
		// The API sends the browser to this port, so another one would be no use
		strictPort: true,
		proxy: {
			// Same origin in development, so the API needs no CORS setup
			'/api': 'http://localhost:5080',
		},
	},
	test: {
		testTimeout: 10_000,
		hookTimeout: 10_000,
		expect: {
			requireAssertions: true,
		},
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					include: ['test/**/*.spec.ts'],
					environment: 'jsdom',
				},
			},
			{
				extends: true,
				// Serves the worker that intercepts requests, in tests only
				plugins: [msw({ mode: 'worker-only' })],
				test: {
					name: 'browser',
					setupFiles: ['./test/setup/browser.ts'],
					include: ['test/**/*.browser.ts'],
					browser: {
						enabled: true,
						headless: true,
						// Fixed, so that dates look the same on every machine
						provider: playwright({ contextOptions: { locale: 'en-US', timezoneId: 'America/Chicago' } }),
						instances: [{ browser: 'chromium' }],
						viewport: { width: 1280, height: 800 },
					},
				},
			},
		],
	},
});
