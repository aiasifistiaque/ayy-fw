import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';

export const baseApi = createApi({
	reducerPath: 'api',
	baseQuery: fetchBaseQuery({
		baseUrl: process.env.NEXT_PUBLIC_BACKEND,
		prepareHeaders: (headers, { getState }) => {
			const token = (getState() as RootState).auth.token;
			if (token) {
				// Backend returns token as "Bearer <jwt>", stored and sent as-is
				headers.set('Authorization', token);
			}
			return headers;
		},
	}),
	tagTypes: ['Lead', 'LeadCategory', 'UserProfile', 'EmailSample'],
	endpoints: () => ({}),
});
