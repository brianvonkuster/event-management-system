import { http, HttpResponse, type JsonBodyType } from 'msw';
import { setupWorker } from 'msw/browser';

// A request that a test forgot to mock fails, instead of reaching a server that isn't there
const unmockedRequest = http.all('/api/*', ({ request }) => {
	console.error(`Not mocked: ${request.method} ${request.url}`);
	return new HttpResponse(null, { status: 501 });
});

export const apiMock = setupWorker(unmockedRequest);

export const startApiMock = () => apiMock.start({ quiet: true, onUnhandledFrame: 'bypass' });

export const mockGet = (path: string, body: JsonBodyType) =>
	apiMock.use(http.get(`/api${path}`, () => HttpResponse.json(body)));

export const mockGetFailure = (path: string, status: number) =>
	apiMock.use(http.get(`/api${path}`, () => new HttpResponse(null, { status })));

/** Holds every GET of a path until `release` is called, so that a test can look at the page in the meantime. */
export const mockHeldGet = (path: string, body: JsonBodyType) => {
	const { promise, resolve: release } = Promise.withResolvers<void>();
	apiMock.use(
		http.get(`/api${path}`, async () => {
			await promise;
			return HttpResponse.json(body);
		})
	);

	return { release };
};

/** Answers a DELETE of a path with `respond`, which can wait before it answers. */
export const mockDelete = (path: string, respond: () => Response | Promise<Response>) =>
	apiMock.use(http.delete(`/api${path}`, () => respond()));
