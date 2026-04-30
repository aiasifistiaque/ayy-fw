'use client';

import { use } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import QualificationBadge from '@/components/QualificationBadge';
import EmailDraftPanel from '@/components/EmailDraftPanel';
import {
	useGetLeadQuery,
	useQualifyLeadMutation,
	useUpdateLeadMutation,
	useGenerateIcpMutation,
	useFindEmailMutation,
} from '@/store/api/leadsApi';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, Globe, Phone, Mail, MapPin, Users, Search } from 'lucide-react';

const STATUS_OPTIONS = ['new', 'qualified', 'contacted', 'closed'];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = use(params);
	const { data: lead, isLoading } = useGetLeadQuery(id);
	const [qualifyLead,  { isLoading: qualifying }]  = useQualifyLeadMutation();
	const [updateLead]                               = useUpdateLeadMutation();
	const [generateIcp,  { isLoading: generatingIcp }] = useGenerateIcpMutation();
	const [findEmail,    { isLoading: findingEmail }]   = useFindEmailMutation();

	const handleStatusChange = async (status: string) => {
		try {
			await updateLead({ id, body: { status: status as Lead['status'] } }).unwrap();
			toast.success('Status updated');
		} catch {
			toast.error('Update failed');
		}
	};

	if (isLoading) {
		return (
			<AuthGuard>
				<AppShell>
					<div className='p-4 md:p-8'>
						<div className='animate-pulse space-y-4'>
							<div className='h-8 bg-gray-200 rounded w-1/3' />
							<div className='h-64 bg-gray-100 rounded-2xl' />
						</div>
					</div>
				</AppShell>
			</AuthGuard>
		);
	}

	if (!lead) {
		return (
			<AuthGuard>
				<AppShell>
					<div className='p-4 md:p-8 flex items-center justify-center'>
						<p className='text-gray-400'>Lead not found.</p>
					</div>
				</AppShell>
			</AuthGuard>
		);
	}

	return (
		<AuthGuard>
			<AppShell>
				<div className='p-4 md:p-8 space-y-6 max-w-4xl'>
					{/* Back + Header */}
					<div>
						<Link
							href='/leads'
							className='flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mb-4'>
							<ArrowLeft size={14} />
							Back to leads
						</Link>
						<div className='flex items-start justify-between'>
							<div>
								<h2 className='text-2xl font-bold text-gray-900'>{lead.name}</h2>
								<p className='text-gray-500 text-sm mt-1 capitalize'>
									{lead.category?.replace(/_/g, ' ')} · {lead.location}
								</p>
							</div>
							<QualificationBadge score={lead.qualificationScore} />
						</div>
					</div>

					{/* Contact Info */}
					<div className='bg-white border border-gray-200 rounded-2xl p-6'>
						<h3 className='font-semibold text-gray-800 mb-4'>Contact Info</h3>
						<div className='grid grid-cols-2 gap-4'>
							<InfoRow
								icon={MapPin}
								label='Address'
								value={lead.address}
							/>
							<InfoRow
								icon={Phone}
								label='Phone'
								value={lead.phone}
							/>
							<div>
								<p className='text-xs text-gray-400 uppercase tracking-wide mb-1 flex items-center gap-1'>
									<Mail size={11} />
									Email
								</p>
								<div className='flex items-center gap-2 flex-wrap'>
									{lead.email ? (
										<p className='text-sm text-gray-700'>{lead.email}</p>
									) : (
										<p className='text-sm text-gray-400'>—</p>
									)}
									{lead.website && (
										<Button
											size='sm'
											variant='outline'
											disabled={findingEmail}
											onClick={async () => {
												try {
													const result = await findEmail(id).unwrap();
													if (result._emailFound) {
														toast.success(`Found: ${result.email}`);
													} else {
														toast.info('No email address found on this website');
													}
												} catch (e: any) {
													toast.error(e?.data?.message || 'Search failed');
												}
											}}
											className='h-6 text-xs px-2 py-0'>
											<Search size={11} className='mr-1' />
											{findingEmail ? 'Searching…' : lead.email ? 'Re-search' : 'Find Email'}
										</Button>
									)}
								</div>
							</div>
							<InfoRow
								icon={Globe}
								label='Website'
								value={lead.website}
								href={lead.website}
							/>
							<div>
								<p className='text-xs text-gray-400 uppercase tracking-wide mb-1'>Status</p>
								<select
									value={lead.status}
									onChange={e => handleStatusChange(e.target.value)}
									className='border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'>
									{STATUS_OPTIONS.map(s => (
										<option
											key={s}
											value={s}
											className='capitalize'>
											{s}
										</option>
									))}
								</select>
							</div>
						</div>
					</div>

					{/* AI Qualification */}
					<div className='bg-white border border-gray-200 rounded-2xl p-6'>
						<div className='flex items-center justify-between mb-4'>
							<h3 className='font-semibold text-gray-800'>AI Qualification</h3>
							<Button
								size='sm'
								onClick={async () => {
									try {
										await qualifyLead(id).unwrap();
										toast.success('Lead qualified');
									} catch {
										toast.error('Qualification failed');
									}
								}}
								disabled={qualifying}>
								{qualifying ? 'Qualifying...' : 'Run Qualification'}
							</Button>
						</div>
						{lead.qualificationNotes ? (
							<div className='bg-blue-50 border border-blue-100 rounded-xl p-4'>
								<div className='flex items-center gap-2 mb-2'>
									<QualificationBadge score={lead.qualificationScore} />
								</div>
								<p className='text-sm text-blue-900 leading-relaxed'>{lead.qualificationNotes}</p>
							</div>
						) : (
							<p className='text-sm text-gray-400'>
								No qualification data yet. Click &quot;Run Qualification&quot; to score this lead
								with AI.
							</p>
						)}
					</div>

					{/* ICP */}
					<div className='bg-white border border-gray-200 rounded-2xl p-6'>
						<div className='flex items-center justify-between mb-4'>
							<h3 className='font-semibold text-gray-800'>Ideal Customer Persona</h3>
							<Button
								size='sm'
								variant='outline'
								disabled={generatingIcp}
								onClick={async () => {
									try {
										await generateIcp(id).unwrap();
										toast.success('ICP generated');
									} catch {
										toast.error('ICP generation failed');
									}
								}}>
								<Users size={13} className='mr-1.5' />
								{generatingIcp ? 'Analyzing…' : 'Generate ICP'}
							</Button>
						</div>
						{lead.icp ? (
							<div className='space-y-3'>
								<IcpRow label='Target Customer' value={lead.icp.targetCustomer} />
								<IcpRow label='Problem Solved'  value={lead.icp.problemsSolved} />
								<IcpRow label='Positioning'     value={lead.icp.positioning} />
								<IcpRow label='Brand Tone'      value={lead.icp.tone} />
								<div className='bg-purple-50 border border-purple-100 rounded-xl p-4 mt-3'>
									<p className='text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1'>Summary</p>
									<p className='text-sm text-purple-900 leading-relaxed'>{lead.icp.summary}</p>
								</div>
							</div>
						) : (
							<p className='text-sm text-gray-400'>
								No ICP yet. Click &quot;Generate ICP&quot; to analyze this business with AI.
								{lead.website ? ' Their website will be crawled for deeper analysis.' : ''}
							</p>
						)}
					</div>

					{/* Email Draft */}
					<div className='bg-white border border-gray-200 rounded-2xl p-6'>
						<h3 className='font-semibold text-gray-800 mb-4'>Outreach Email</h3>
						<EmailDraftPanel lead={lead} />
					</div>
				</div>
			</AppShell>
		</AuthGuard>
	);
}

type Lead = import('@/store/api/leadsApi').Lead;

function IcpRow({ label, value }: { label: string; value: string }) {
	return (
		<div className='flex gap-3'>
			<p className='text-xs font-medium text-gray-400 uppercase tracking-wide w-32 shrink-0 pt-0.5'>{label}</p>
			<p className='text-sm text-gray-700 leading-relaxed'>{value || '—'}</p>
		</div>
	);
}

function InfoRow({
	icon: Icon,
	label,
	value,
	href,
}: {
	icon: React.ElementType;
	label: string;
	value?: string;
	href?: string;
}) {
	return (
		<div>
			<p className='text-xs text-gray-400 uppercase tracking-wide mb-1 flex items-center gap-1'>
				<Icon size={11} />
				{label}
			</p>
			{href && value ? (
				<a
					href={href.startsWith('http') ? href : `https://${href}`}
					target='_blank'
					rel='noopener noreferrer'
					className='text-sm text-blue-600 hover:underline truncate block'>
					{value}
				</a>
			) : (
				<p className='text-sm text-gray-700'>{value || '—'}</p>
			)}
		</div>
	);
}
