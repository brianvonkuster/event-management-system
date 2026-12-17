import { ref, shallowRef, watchEffect } from 'vue';

import { isNotFound } from '@/http/apiErrors';

/** `notFound` is apart from `failed`, as trying again would not help. */
export type LoadStatus = 'loading' | 'loaded' | 'notFound' | 'failed';

/**
 * Loads data now, and again when anything that `load` reads before its first await changes. A newer load, or leaving
 * the page, cancels the one in progress.
 */
export const useRemoteData = <T>(load: (signal: AbortSignal) => Promise<T>) => {
	// Shallow, as loaded data is only ever replaced as a whole
	const data = shallowRef<T | null>(null);
	const status = ref<LoadStatus>('loading');
	const loadNumber = ref(0);

	const run = async (signal: AbortSignal) => {
		try {
			const loadedData = await load(signal);
			// A newer load has taken over, or the user has left the page
			if (signal.aborted) return;

			data.value = loadedData;
			status.value = 'loaded';
		} catch (error) {
			if (signal.aborted) return;

			status.value = isNotFound(error) ? 'notFound' : 'failed';
		}
	};

	watchEffect((onCleanup) => {
		// Reading this here is what lets reload() start a new load
		void loadNumber.value;
		const controller = new AbortController();
		onCleanup(() => controller.abort());

		// Cleared first, so that one event's details never show while another's are loading
		data.value = null;
		status.value = 'loading';
		void run(controller.signal);
	});

	const reload = () => {
		loadNumber.value++;
	};

	return { data, status, reload };
};
