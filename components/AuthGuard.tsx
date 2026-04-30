'use client';

import { useSelector } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import type { RootState } from '@/store/index';
import { useGetMeQuery } from '@/store/api/userApi';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
	const token    = useSelector((state: RootState) => state.auth.token);
	const router   = useRouter();
	const pathname = usePathname();
	const { data, isLoading } = useGetMeQuery(undefined, { skip: !token });

	useEffect(() => {
		if (!token) { router.replace('/login'); return; }
		if (!isLoading && data?.profile !== undefined) {
			const completed = data.profile?.onboardingCompleted;
			if (!completed && pathname !== '/onboarding') {
				router.replace('/onboarding');
			}
		}
	}, [token, isLoading, data, pathname, router]);

	if (!token) return null;
	if (isLoading) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<div className="w-8 h-8 border-2 border-gray-300 border-t-black rounded-full animate-spin" />
			</div>
		);
	}
	return <>{children}</>;
}
