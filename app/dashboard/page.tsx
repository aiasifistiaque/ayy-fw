'use client';

import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import { useGetLeadStatsQuery, useBulkQualifyMutation } from '@/store/api/leadsApi';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { TrendingUp, Users, Mail, Star } from 'lucide-react';

function StatCard({
	label,
	value,
	icon: Icon,
	color,
}: {
	label: string;
	value: string | number;
	icon: React.ElementType;
	color: string;
}) {
	return (
		<div className='bg-white rounded-2xl border border-gray-200 p-6'>
			<div className='flex items-start justify-between'>
				<div>
					<p className='text-sm text-gray-500'>{label}</p>
					<p className='text-3xl font-bold mt-2 text-gray-900'>{value}</p>
				</div>
				<div className={`p-2 rounded-lg ${color}`}>
					<Icon
						size={20}
						className='text-white'
					/>
				</div>
			</div>
		</div>
	);
}

export default function DashboardPage() {
	const { data: stats, isLoading } = useGetLeadStatsQuery();
	const [bulkQualify, { isLoading: qualifying }] = useBulkQualifyMutation();

	const total = stats?.total ?? 0;
	const qualified = stats?.qualified ?? 0;
	const contacted = stats?.contacted ?? 0;
	const avgScore = stats?.avgScore ?? 0;

	return (
		<AuthGuard>
			<AppShell>
				<div className='p-4 md:p-8'>
					<div className='flex items-center justify-between mb-8'>
						<div>
							<h2 className='text-2xl font-bold text-gray-900'>Dashboard</h2>
							<p className='text-gray-500 text-sm mt-1'>Overview of your lead pipeline</p>
						</div>
						<Button
							onClick={async () => {
								try {
									const res = await bulkQualify().unwrap();
									toast.success(`Qualified ${res.updated} leads`);
								} catch {
									toast.error('Bulk qualification failed');
								}
							}}
							disabled={qualifying}>
							{qualifying ? 'Qualifying...' : 'Bulk Qualify All'}
						</Button>
					</div>

					{isLoading ? (
						<div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
							{Array(4)
								.fill(0)
								.map((_, i) => (
									<div
										key={i}
										className='h-32 bg-gray-100 animate-pulse rounded-2xl'
									/>
								))}
						</div>
					) : (
						<div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
							<StatCard
								label='Total Leads'
								value={total}
								icon={Users}
								color='bg-black'
							/>
							<StatCard
								label='Qualified'
								value={qualified}
								icon={Star}
								color='bg-black'
							/>
							<StatCard
								label='Contacted'
								value={contacted}
								icon={Mail}
								color='bg-black'
							/>
							<StatCard
								label='Avg Score'
								value={`${avgScore}/100`}
								icon={TrendingUp}
								color='bg-black'
							/>
						</div>
					)}

					{!isLoading && total === 0 && (
						<div className='mt-12 text-center text-gray-400'>
							<p className='text-lg font-medium'>No leads yet</p>
							<p className='text-sm mt-1'>
								Head to <strong>Generate Leads</strong> to get started.
							</p>
						</div>
					)}
				</div>
			</AppShell>
		</AuthGuard>
	);
}
