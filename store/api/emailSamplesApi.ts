import { baseApi } from './baseApi';

export interface EmailSample {
	_id: string;
	userId: string;
	title: string;
	subject: string;
	body: string;
	createdAt: string;
	updatedAt: string;
}

export const emailSamplesApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getSamples: builder.query<EmailSample[], void>({
			query: () => '/email-samples',
			providesTags: ['EmailSample'],
		}),

		createSample: builder.mutation<EmailSample, { title: string; subject: string; body: string }>({
			query: (body) => ({ url: '/email-samples', method: 'POST', body }),
			invalidatesTags: ['EmailSample'],
		}),

		updateSample: builder.mutation<EmailSample, { id: string; title: string; subject: string; body: string }>({
			query: ({ id, ...body }) => ({ url: `/email-samples/${id}`, method: 'PUT', body }),
			invalidatesTags: ['EmailSample'],
		}),

		deleteSample: builder.mutation<void, string>({
			query: (id) => ({ url: `/email-samples/${id}`, method: 'DELETE' }),
			invalidatesTags: ['EmailSample'],
		}),
	}),
	overrideExisting: false,
});

export const {
	useGetSamplesQuery,
	useCreateSampleMutation,
	useUpdateSampleMutation,
	useDeleteSampleMutation,
} = emailSamplesApi;
