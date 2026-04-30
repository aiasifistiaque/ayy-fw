import { baseApi } from './baseApi';

export interface LeadCategory {
	_id: string;
	name: string;
	slug: string;
	googlePlacesType: string;
	isActive: boolean;
}

export const categoriesApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getCategories: builder.query<LeadCategory[], void>({
			query: () => '/lead-categories',
			providesTags: ['LeadCategory'],
		}),

		suggestCategories: builder.mutation<LeadCategory[], { description: string }>({
			query: (body) => ({ url: '/lead-categories/suggest', method: 'POST', body }),
		}),

		login: builder.mutation<{ token: string }, { email: string; password: string }>({
			query: (body) => ({ url: '/auth/login', method: 'POST', body }),
		}),

		getSelf: builder.query<Record<string, unknown>, void>({
			query: () => '/auth/self',
		}),
	}),
	overrideExisting: false,
});

export const {
	useGetCategoriesQuery,
	useSuggestCategoriesMutation,
	useLoginMutation,
	useGetSelfQuery,
} = categoriesApi;
