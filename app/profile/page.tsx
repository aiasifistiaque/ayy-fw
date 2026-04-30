'use client';

import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import { useGetMeQuery } from '@/store/api/userApi';
import { useGetLeadStatsQuery } from '@/store/api/leadsApi';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store';
import Link from 'next/link';
import {
	User,
	Building2,
	Globe,
	MapPin,
	Users,
	Target,
	Lightbulb,
	Settings,
	Sparkles,
	TrendingUp,
	Star,
	Mail,
	CheckCircle,
} from 'lucide-react';

function decodeToken(token: string | null): { name?: string; email?: string } {
	if (!token) return {};
	try {
		const raw = token.replace(/^Bearer\s+/i, '');
		return JSON.parse(atob(raw.split('.')[1]));
	} catch {
		return {};
	}
}

function InfoRow({
	icon: Icon,
	label,
	value,
}: {
	icon: React.ElementType;
	label: string;
	value?: string;
}) {
	if (!value) return null;
	return (
		<div className='flex gap-3'>
			<div className='flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-100 shrink-0 mt-0.5'>
				<Icon
					size={14}
					className='text-zinc-500'
				/>
			</div>
			<div className='min-w-0'>
				<p className='text-xs font-medium text-zinc-400 uppercase tracking-wide mb-0.5'>{label}</p>
				<p className='text-sm text-zinc-800 leading-relaxed'>{value}</p>
			</div>
		</div>
	);
}

function StatBadge({ label, value }: { label: string; value: string | number }) {
	return (
		<div className='flex flex-col items-center justify-center bg-zinc-50 border border-zinc-100 rounded-2xl p-5'>
			<span className='text-2xl font-bold text-zinc-900'>{value}</span>
			<span className='text-xs text-zinc-400 mt-1'>{label}</span>
		</div>
	);
}

export default function ProfilePage() {
	const token = useSelector((state: RootState) => state.auth.token);
	const jwtUser = decodeToken(token);

	const { data: me, isLoading } = useGetMeQuery();
	const { data: stats } = useGetLeadStatsQuery();

	const profile = me?.profile;

	const initials = (me?.name ?? jwtUser.name ?? 'U')
		.split(' ')
		.map((w: string) => w[0])
		.join('')
		.toUpperCase()
		.slice(0, 2);

	const displayName = me?.name ?? jwtUser.name ?? 'User';
	const displayEmail = me?.email ?? jwtUser.email ?? '';

	const TEAM_SIZE_LABELS: Record<string, string> = {
		solo: 'Solo — just me',
		'2-10': '2 – 10 people',
		'11-50': '11 – 50 people',
		'50+': '50+ people',
	};

	return (
		<AuthGuard>
			<AppShell>
				<div className='p-4 md:p-8 max-w-3xl space-y-6'>
					{/* Header */}
					<div className='flex items-center justify-between'>
						<div>
							<h2 className='text-2xl font-bold text-zinc-900'>My Profile</h2>
							<p className='text-sm text-zinc-500 mt-1'>Your account and business information</p>
						</div>
						<Link
							href='/settings'
							className='flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors'>
							<Settings size={14} />
							Edit in Settings
						</Link>
					</div>

					{isLoading ? (
						<div className='space-y-4'>
							{[1, 2, 3].map(i => (
								<div
									key={i}
									className='h-24 bg-zinc-100 animate-pulse rounded-2xl'
								/>
							))}
						</div>
					) : (
						<>
							{/* Identity card */}
							<div className='bg-white border border-zinc-200 rounded-2xl p-6 flex items-center gap-5'>
								{profile?.businessLogo ? (
									<img
										src={profile.businessLogo}
										alt='Business logo'
										className='w-16 h-16 rounded-xl object-contain border border-zinc-200 bg-zinc-50 shrink-0'
									/>
								) : (
									<div className='w-16 h-16 rounded-xl bg-black text-white flex items-center justify-center text-xl font-bold shrink-0'>
										{initials}
									</div>
								)}
								<div className='min-w-0'>
									<h3 className='text-xl font-bold text-zinc-900 truncate'>{displayName}</h3>
									<p className='text-sm text-zinc-500 truncate'>{displayEmail}</p>
									{profile?.businessName && (
										<p className='text-sm text-zinc-700 font-medium mt-1 truncate'>
											{profile.businessName}
											{profile.industry && (
												<span className='text-zinc-400 font-normal'> · {profile.industry}</span>
											)}
										</p>
									)}
								</div>
							</div>

							{/* Lead stats */}
							{stats && (
								<div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
									<StatBadge
										label='Total Leads'
										value={stats.total}
									/>
									<StatBadge
										label='Qualified'
										value={stats.qualified}
									/>
									<StatBadge
										label='Contacted'
										value={stats.contacted}
									/>
									<StatBadge
										label='Avg Score'
										value={stats.avgScore > 0 ? `${stats.avgScore}/100` : '—'}
									/>
								</div>
							)}

							{/* AI persona */}
							{profile?.aiPersonaSummary && (
								<div className='bg-white border border-zinc-200 rounded-2xl p-6 space-y-3'>
									<div className='flex items-center gap-2'>
										<Sparkles
											size={15}
											className='text-zinc-500'
										/>
										<h4 className='text-sm font-semibold text-zinc-700'>AI Persona</h4>
									</div>
									<p className='text-sm text-zinc-700 leading-relaxed'>
										{profile.aiPersonaSummary}
									</p>
									{profile.aiRecommendedCategories?.length ? (
										<div className='flex flex-wrap gap-1.5 pt-1'>
											{profile.aiRecommendedCategories.map(s => (
												<span
													key={s}
													className='text-xs bg-zinc-100 text-zinc-700 rounded-full px-2.5 py-1 capitalize'>
													{s.replace(/_/g, ' ')}
												</span>
											))}
										</div>
									) : null}
								</div>
							)}

							{/* Business details */}
							{profile && (
								<div className='bg-white border border-zinc-200 rounded-2xl p-6 space-y-5'>
									<h4 className='text-sm font-semibold text-zinc-700'>Business Details</h4>
									<div className='grid gap-4'>
										<InfoRow
											icon={Building2}
											label='Business name'
											value={profile.businessName}
										/>
										<InfoRow
											icon={Globe}
											label='Website'
											value={profile.website}
										/>
										<InfoRow
											icon={MapPin}
											label='Location'
											value={profile.location}
										/>
										<InfoRow
											icon={Users}
											label='Team size'
											value={
												profile.teamSize
													? (TEAM_SIZE_LABELS[profile.teamSize] ?? profile.teamSize)
													: undefined
											}
										/>
										<InfoRow
											icon={Target}
											label='Description'
											value={profile.description}
										/>
										<InfoRow
											icon={User}
											label='Ideal customer'
											value={profile.targetAudience}
										/>
										<InfoRow
											icon={CheckCircle}
											label='Problem solved'
											value={profile.valueProp}
										/>
										<InfoRow
											icon={TrendingUp}
											label='Lead gen goals'
											value={profile.goals}
										/>
										<InfoRow
											icon={Lightbulb}
											label='Differentiators'
											value={profile.differentiators}
										/>
									</div>
								</div>
							)}

							{/* Empty state */}
							{!profile && (
								<div className='bg-white border border-dashed border-zinc-200 rounded-2xl p-10 text-center'>
									<p className='text-zinc-400 text-sm'>No business profile yet.</p>
									<Link
										href='/settings'
										className='inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-black text-white text-sm font-medium rounded-xl hover:bg-zinc-800 transition-colors'>
										<Settings size={14} />
										Set up profile
									</Link>
								</div>
							)}
						</>
					)}
				</div>
			</AppShell>
		</AuthGuard>
	);
}
