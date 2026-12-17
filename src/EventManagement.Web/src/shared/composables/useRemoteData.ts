import { ref, shallowRef, watchEffect } from 'vue';

import { isNotFound } from '@/http/apiErrors';

export type LoadStatus = 'loading' | 'loaded' | 'notFound' | 'failed';

/**
 * Loads data now, and again when anything that `load` reads before its first await changes. A newer load, or leaving
 * the page, cancels the one in progress.
 */
export const useRemoteData = <T>(load: (signal: AbortSignal) => Promise<T>) => {
	const data = shallowRef<T | null>(null);
	const status = ref<LoadStatus>('loading');
	const loadNumber = ref(0);

	const run = async (signal: AbortSignal) => {
		try {
			const loadedData = await load(signal);
			if (signal.aborted) return;

			data.value = loadedData;
			status.value = 'loaded';
		} catch (error) {
			if (signal.aborted) return;

			status.value = isNotFound(error) ? 'notFound' : 'failed';
		}
	};

	watchEffect((onCleanup) => {
		void loadNumber.value;
		const controller = new AbortController();
		onCleanup(() => controller.abort());

		data.value = null;
		status.value = 'loading';
		void run(controller.signal);
	});

	const reload = () => {
		loadNumber.value++;
	};

	return { data, status, reload };
};
