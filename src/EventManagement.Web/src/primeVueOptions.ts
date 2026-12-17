import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import type { PrimeVueConfiguration } from 'primevue/config';

// PrimeVue's Aura theme, with teal as the main color
const theme = definePreset(Aura, {
	semantic: {
		primary: {
			50: '{teal.50}',
			100: '{teal.100}',
			200: '{teal.200}',
			300: '{teal.300}',
			400: '{teal.400}',
			500: '{teal.500}',
			600: '{teal.600}',
			700: '{teal.700}',
			800: '{teal.800}',
			900: '{teal.900}',
			950: '{teal.950}',
		},
		colorScheme: {
			light: {
				// Dark enough for white text on buttons to be readable
				primary: { color: '{primary.700}', hoverColor: '{primary.800}', activeColor: '{primary.900}' },
			},
		},
	},
});

export const primeVueOptions: PrimeVueConfiguration = {
	theme: {
		preset: theme,
		options: {
			// The design is light only
			darkModeSelector: false,
			// Puts PrimeVue's styles before Tailwind's classes, so that the classes win. See also styles.css.
			cssLayer: { name: 'primevue', order: 'theme, base, primevue' },
		},
	},
};
