import { baseApi } from './baseApi';

export interface LeadIcp {
	targetCustomer: string;
	problemsSolved: string;
	positioning: string;
	tone: string;
	summary: string;
}

export interface Lead {
	_id: string;
	name: string;
	address: string;
	phone: string;
	website: string;
	email: string;
	placeId: string;
	category: string;
	location: string;
	status: 'new' | 'qualified' | 'contacted' | 'closed';
	qualificationScore: number | null;
	qualificationNotes: string;
	generatedEmail: { subject: string; body: string } | null;
	emailStatus: 'none' | 'drafted' | 'sent';
	icp: LeadIcp | null;
	userId: string;
	createdAt: string;
	updatedAt: string;
}

export interface GetLeadsParams {
	status?: string;
	category?: string;
	minScore?: number;
	maxScore?: number;
	page?: number;
	limit?: number;
	search?: string;
}

export interface GetLeadsResponse {
	docs: Lead[];
	total: number;
	page: number;
	pages: number;
}

export const leadsApi = baseApi.injectEndpoints({
	endpoints: builder => ({
		getLeads: builder.query<GetLeadsResponse, GetLeadsParams>({
			query: params => ({ url: '/leads', params }),
			providesTags: result =>
				result
					? [
							...result.docs.map(({ _id }) => ({ type: 'Lead' as const, id: _id })),
							{ type: 'Lead' as const, id: 'LIST' },
						]
					: [{ type: 'Lead' as const, id: 'LIST' }],
		}),

		getLead: builder.query<Lead, string>({
			query: id => `/leads/${id}`,
			providesTags: (_result, _err, id) => [{ type: 'Lead', id }],
		}),

		updateLead: builder.mutation<Lead, { id: string; body: Partial<Lead> }>({
			query: ({ id, body }) => ({ url: `/leads/${id}`, method: 'PATCH', body }),
			invalidatesTags: (_result, _err, { id }) => [
				{ type: 'Lead', id },
				{ type: 'Lead', id: 'LIST' },
			],
		}),

		deleteLead: builder.mutation<void, string>({
			query: id => ({ url: `/leads/${id}`, method: 'DELETE' }),
			invalidatesTags: [{ type: 'Lead', id: 'LIST' }],
		}),

		generateLeads: builder.mutation<
			{ docs: Lead[]; total: number; message?: string },
			{ categorySlug: string; location: string }
		>({
			query: body => ({ url: '/leads/generate', method: 'POST', body }),
			invalidatesTags: [{ type: 'Lead', id: 'LIST' }],
		}),

		qualifyLead: builder.mutation<Lead, string>({
			query: id => ({ url: `/leads/${id}/qualify`, method: 'POST' }),
			invalidatesTags: (_result, _err, id) => [
				{ type: 'Lead', id },
				{ type: 'Lead', id: 'LIST' },
			],
		}),

		draftEmail: builder.mutation<Lead, { id: string; context?: string }>({
			query: ({ id, context }) => ({
				url: `/leads/${id}/draft-email`,
				method: 'POST',
				body: { context },
			}),
			invalidatesTags: (_result, _err, { id }) => [{ type: 'Lead', id }],
		}),

		bulkQualify: builder.mutation<{ updated: number; message: string }, void>({
			query: () => ({ url: '/leads/bulk-qualify', method: 'POST' }),
			invalidatesTags: [{ type: 'Lead', id: 'LIST' }],
		}),

		bulkQualifySelected: builder.mutation<{ updated: number; message: string }, { ids: string[] }>({
			query: body => ({ url: '/leads/bulk-qualify-selected', method: 'POST', body }),
			invalidatesTags: [{ type: 'Lead', id: 'LIST' }],
		}),

		sendEmail: builder.mutation<Lead, { id: string; to: string }>({
			query: ({ id, to }) => ({ url: `/leads/${id}/send-email`, method: 'POST', body: { to } }),
			invalidatesTags: (_result, _err, { id }) => [{ type: 'Lead', id }],
		}),

		enrichEmails: builder.mutation<{ enriched: number; total: number }, void>({
			query: () => ({ url: '/leads/enrich-emails', method: 'POST' }),
			invalidatesTags: [{ type: 'Lead', id: 'LIST' }],
		}),

		generateIcp: builder.mutation<Lead, string>({
			query: id => ({ url: `/leads/${id}/generate-icp`, method: 'POST' }),
			invalidatesTags: (_result, _err, id) => [{ type: 'Lead', id }],
		}),

		findEmail: builder.mutation<Lead & { _emailFound: boolean }, string>({
			query: id => ({ url: `/leads/${id}/find-email`, method: 'POST' }),
			invalidatesTags: (_result, _err, id) => [{ type: 'Lead', id }],
		}),

		getLeadStats: builder.query<
			{ total: number; qualified: number; contacted: number; avgScore: number },
			void
		>({
			query: () => '/leads/stats',
			providesTags: [{ type: 'Lead', id: 'LIST' }],
		}),
	}),
	overrideExisting: false,
});

export const {
	useGetLeadsQuery,
	useGetLeadQuery,
	useUpdateLeadMutation,
	useDeleteLeadMutation,
	useGenerateLeadsMutation,
	useQualifyLeadMutation,
	useDraftEmailMutation,
	useBulkQualifyMutation,
	useBulkQualifySelectedMutation,
	useSendEmailMutation,
	useEnrichEmailsMutation,
	useGetLeadStatsQuery,
	useGenerateIcpMutation,
	useFindEmailMutation,
} = leadsApi;
