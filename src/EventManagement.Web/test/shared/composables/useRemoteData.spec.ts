import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { effectScope, ref } from 'vue';

import { useRemoteData } from '@/shared/composables/useRemoteData';

describe('Given data that depends on an id', () => {
	const id = ref('first');
	let scope: ReturnType<typeof effectScope>;
	let remoteData: ReturnType<typeof useRemoteData<string>>;
	let requests: { signal: AbortSignal; finish: (data: string) => void; fail: (error: Error) => void }[];

	beforeEach(() => {
		// Arrange
		id.value = 'first';
		requests = [];
		scope = effectScope();
		scope.run(() => {
			remoteData = useRemoteData((signal) => {
				void id.value;
				const { promise, resolve, reject } = Promise.withResolvers<string>();
				requests.push({ signal, finish: resolve, fail: reject });
				return promise;
			});
		});
	});

	afterEach(() => scope.stop());

	describe('When the id changes before the first load is done', () => {
		beforeEach(async () => {
			// Act
			id.value = 'second';
			await flushPromises();
		});

		it('Then the first request is cancelled', () => {
			// Assert
			expect(requests.map((request) => request.signal.aborted)).toEqual([true, false]);
		});

		describe('And the first request still answers, after the second', () => {
			beforeEach(async () => {
				// Act
				requests[1].finish('second event');
				requests[0].finish('first event');
				await flushPromises();
			});

			it('Then the data of the second id is kept', () => {
				// Assert
				expect(remoteData.data.value).toBe('second event');
			});
		});

		describe('And the first request reports that it was cancelled', () => {
			beforeEach(async () => {
				// Act
				requests[0].fail(new Error('canceled'));
				await flushPromises();
			});

			it('Then it still says that it is loading', () => {
				// Assert
				expect(remoteData.status.value).toBe('loading');
			});
		});
	});

	describe('When the page is left before the load is done', () => {
		beforeEach(() => {
			// Act
			scope.stop();
		});

		it('Then the request is cancelled', () => {
			// Assert
			expect(requests[0].signal.aborted).toBe(true);
		});
	});

	describe('When loaded data is loaded again', () => {
		beforeEach(async () => {
			// Arrange
			requests[0].finish('first event');
			await flushPromises();

			// Act
			remoteData.reload();
			await flushPromises();
		});

		it('Then the old data makes way for the loading state', () => {
			// Assert
			expect(remoteData.status.value).toBe('loading');
			expect(remoteData.data.value).toBeNull();
		});
	});
});
