import { createRouter, createWebHistory } from 'vue-router';

import NotFound from '@/shared/components/NotFound.vue';

/** Route names. Links use these instead of paths, so a path is written only once. */
export const routes = Object.freeze({
	eventList: 'event-list',
	eventDetail: 'event-detail',
	notFound: 'not-found',
});

export const router = createRouter({
	history: createWebHistory(),
	// Each page is loaded when it is first opened
	routes: [
		{ path: '/', redirect: { name: routes.eventList } },
		{ path: '/events', name: routes.eventList, component: () => import('@/pages/eventList/EventListPage.vue') },
		{
			path: '/events/:eventId',
			name: routes.eventDetail,
			component: () => import('@/pages/eventDetail/EventDetailPage.vue'),
			props: true,
		},
		// Any address that no other route matches
		{ path: '/:path(.*)*', name: routes.notFound, component: NotFound, props: { what: 'Page' } },
	],
});
