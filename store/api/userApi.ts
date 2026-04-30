import { baseApi } from './baseApi';

export interface SmtpConfig {
	host: string;
	port: number;
	secure: boolean;
	user: string;
	password: string;
	fromName: string;
	fromEmail: string;
}

export interface UserProfile {
	_id: string;
	userId: string;
	businessName?: string;
	businessLogo?: string;
	industry?: string;
	description?: string;
	targetAudience?: string;
	valueProp?: string;
	location?: string;
	website?: string;
	teamSize?: string;
	goals?: string;
	differentiators?: string;
	customAnswers?: Array<{ question: string; answer: string }>;
	aiPersonaSummary?: string;
	aiRecommendedCategories?: string[];
	aiOutreachTone?: string;
	onboardingCompleted: boolean;
	smtp?: Partial<SmtpConfig>;
}

export interface OnboardingData {
	businessName: string;
	businessLogo?: string;
	industry: string;
	description: string;
	targetAudience: string;
	valueProp: string;
	location: string;
	website?: string;
	teamSize: string;
	goals: string;
	differentiators: string;
}

export const userApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		register: builder.mutation<{ token: string; userId: string }, { name: string; email: string; password: string }>({
			query: (body) => ({ url: '/app-user/register', method: 'POST', body }),
		}),

		userLogin: builder.mutation<{ token: string; userId: string }, { email: string; password: string }>({
			query: (body) => ({ url: '/app-user/login', method: 'POST', body }),
		}),

		getMe: builder.query<{ _id: string; name: string; email: string; profile: UserProfile | null }, void>({
			query: () => '/app-user/me',
			providesTags: ['UserProfile'],
		}),

		getProfile: builder.query<UserProfile, void>({
			query: () => '/app-user/profile',
			providesTags: ['UserProfile'],
		}),

		updateProfile: builder.mutation<UserProfile, Partial<OnboardingData>>({
			query: (body) => ({ url: '/app-user/profile', method: 'PUT', body }),
			invalidatesTags: ['UserProfile'],
		}),

		completeOnboarding: builder.mutation<UserProfile, OnboardingData>({
			query: (body) => ({ url: '/app-user/onboarding/complete', method: 'POST', body }),
			invalidatesTags: ['UserProfile'],
		}),

		updateSmtp: builder.mutation<{ message: string }, SmtpConfig>({
			query: (body) => ({ url: '/app-user/smtp', method: 'PUT', body }),
			invalidatesTags: ['UserProfile'],
		}),

		testSmtp: builder.mutation<{ message: string }, Partial<SmtpConfig>>({
			query: (body) => ({ url: '/app-user/smtp/test', method: 'POST', body }),
		}),
	}),
	overrideExisting: false,
});

export const {
	useRegisterMutation,
	useUserLoginMutation,
	useGetMeQuery,
	useGetProfileQuery,
	useUpdateProfileMutation,
	useCompleteOnboardingMutation,
	useUpdateSmtpMutation,
	useTestSmtpMutation,
} = userApi;
