'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import QualificationBadge from './QualificationBadge';
import {
	useDeleteLeadMutation,
	useQualifyLeadMutation,
	useBulkQualifySelectedMutation,
	type Lead,
} from '@/store/api/leadsApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
	CheckCircle,
	XCircle,
	Loader2,
	X,
	Sparkles,
	Users,
	Phone,
	Mail,
	MapPin,
	Tag,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
	new: 'bg-gray-100 text-gray-700',
	qualified: 'bg-zinc-800 text-white',
	contacted: 'bg-zinc-200 text-zinc-800',
	closed: 'bg-black text-white',
};

interface CriteriaItem {
	label: string;
	met: boolean;
}

function buildCriteria(lead: Lead): CriteriaItem[] {
	return [
		{ label: 'Business name present', met: !!lead.name },
		{ label: 'Phone number provided', met: !!lead.phone },
		{ label: 'Email address provided', met: !!lead.email },
		{ label: 'Website provided', met: !!lead.website },
		{ label: 'Address provided', met: !!lead.address },
	];
}

function scoreTier(score: number): { label: string; color: string } {
	if (score >= 80) return { label: 'High Potential', color: 'text-green-700 bg-green-50' };
	if (score >= 60) return { label: 'Moderate Potential', color: 'text-yellow-700 bg-yellow-50' };
	if (score >= 40) return { label: 'Low Potential', color: 'text-orange-700 bg-orange-50' };
	return { label: 'Very Low Potential', color: 'text-red-700 bg-red-50' };
}

// ─── Qualification Modal ────────────────────────────────────────────────────

interface QualModalProps {
	phase: 'loading' | 'result';
	leadName?: string;
	lead?: Lead | null;
	progress?: { current: number; total: number };
	onClose: () => void;
}

function QualificationModal({ phase, leadName, lead, progress, onClose }: QualModalProps) {
	return (
		<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4'>
			<div className='bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden'>
				{phase === 'loading' ? (
					<div className='flex flex-col items-center justify-center p-12 gap-4'>
						<div className='relative'>
							<Loader2
								size={48}
								className='animate-spin text-black'
							/>
							<Sparkles
								size={18}
								className='absolute top-0 right-0 text-zinc-400'
							/>
						</div>
						<div className='text-center space-y-1'>
							<p className='font-semibold text-gray-900 text-lg'>
								{progress && progress.total > 1
									? `Qualifying ${progress.current} of ${progress.total} leads...`
									: `Qualifying lead...`}
							</p>
							{leadName && <p className='text-sm text-zinc-500 truncate max-w-xs'>{leadName}</p>}
							<p className='text-xs text-zinc-400 mt-2'>
								AI is analysing contact info, presence &amp; outreach potential
							</p>
						</div>
						{progress && progress.total > 1 && (
							<div className='w-full bg-gray-100 rounded-full h-1.5 mt-2'>
								<div
									className='bg-black h-1.5 rounded-full transition-all duration-500'
									style={{ width: `${(progress.current / progress.total) * 100}%` }}
								/>
							</div>
						)}
					</div>
				) : lead ? (
					<div>
						{/* Header */}
						<div className='flex items-center justify-between px-6 py-4 border-b border-gray-100'>
							<div className='flex items-center gap-2'>
								<CheckCircle
									size={18}
									className='text-black'
								/>
								<span className='font-semibold text-gray-900'>Qualification Result</span>
							</div>
							<button
								onClick={onClose}
								className='p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700'>
								<X size={18} />
							</button>
						</div>

						{/* Score */}
						<div className='px-6 pt-5 pb-4 flex items-center gap-4 border-b border-gray-100'>
							<div className='flex flex-col items-center justify-center w-20 h-20 rounded-2xl bg-black text-white shrink-0'>
								<span className='text-2xl font-bold leading-none'>{lead.qualificationScore}</span>
								<span className='text-xs text-zinc-400 mt-0.5'>/ 100</span>
							</div>
							<div>
								<p className='font-semibold text-gray-900 truncate max-w-55'>{lead.name}</p>
								<span
									className={cn(
										'inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
										scoreTier(lead.qualificationScore ?? 0).color,
									)}>
									{scoreTier(lead.qualificationScore ?? 0).label}
								</span>
							</div>
						</div>

						{/* Criteria */}
						<div className='px-6 py-4 border-b border-gray-100'>
							<p className='text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3'>
								Scoring Criteria
							</p>
							<ul className='space-y-2'>
								{buildCriteria(lead).map(({ label, met }) => (
									<li
										key={label}
										className='flex items-center gap-2 text-sm'>
										{met ? (
											<CheckCircle
												size={15}
												className='text-green-600 shrink-0'
											/>
										) : (
											<XCircle
												size={15}
												className='text-red-400 shrink-0'
											/>
										)}
										<span className={met ? 'text-gray-800' : 'text-gray-400 line-through'}>
											{label}
										</span>
									</li>
								))}
							</ul>
						</div>

						{/* AI Notes */}
						{lead.qualificationNotes && (
							<div className='px-6 py-4'>
								<p className='text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2'>
									AI Assessment
								</p>
								<p className='text-sm text-gray-700 leading-relaxed'>{lead.qualificationNotes}</p>
							</div>
						)}

						<div className='px-6 pb-5'>
							<Button
								onClick={onClose}
								className='w-full bg-black text-white hover:bg-zinc-800'>
								Done
							</Button>
						</div>
					</div>
				) : null}
			</div>
		</div>
	);
}

// ─── Bulk complete modal ────────────────────────────────────────────────────

function BulkCompleteModal({ count, onClose }: { count: number; onClose: () => void }) {
	return (
		<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4'>
			<div className='bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 flex flex-col items-center gap-4'>
				<div className='w-14 h-14 rounded-full bg-black flex items-center justify-center'>
					<Users
						size={24}
						className='text-white'
					/>
				</div>
				<div className='text-center'>
					<p className='font-semibold text-gray-900 text-lg'>Bulk Qualification Complete</p>
					<p className='text-sm text-zinc-500 mt-1'>
						Successfully qualified <strong>{count}</strong> selected leads
					</p>
				</div>
				<Button
					onClick={onClose}
					className='w-full bg-black text-white hover:bg-zinc-800'>
					Done
				</Button>
			</div>
		</div>
	);
}

// ─── Mobile card ────────────────────────────────────────────────────────────

interface CardProps {
	lead: Lead;
	selected: boolean;
	qualifying: boolean;
	onToggle: () => void;
	onQualify: () => void;
	onDelete: () => void;
}

function LeadCard({ lead, selected, qualifying, onToggle, onQualify, onDelete }: CardProps) {
	return (
		<div
			className={cn(
				'rounded-2xl border p-4 space-y-3 transition-colors',
				selected ? 'border-black bg-zinc-50' : 'border-gray-200 bg-white',
			)}>
			{/* Top row: checkbox + name + status */}
			<div className='flex items-start gap-3'>
				<input
					type='checkbox'
					checked={selected}
					onChange={onToggle}
					className='mt-0.5 rounded border-gray-300 accent-black cursor-pointer shrink-0'
				/>
				<div className='flex-1 min-w-0'>
					<Link
						href={`/leads/${lead._id}`}
						className='font-semibold text-gray-900 hover:underline truncate block text-sm'>
						{lead.name || '(unnamed)'}
					</Link>
					<div className='flex items-center gap-2 mt-1 flex-wrap'>
						<span
							className={cn(
								'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
								STATUS_COLORS[lead.status] ?? STATUS_COLORS.new,
							)}>
							{lead.status}
						</span>
						<QualificationBadge score={lead.qualificationScore} />
					</div>
				</div>
			</div>

			{/* Info rows */}
			<div className='grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-zinc-500 pl-7'>
				{lead.category && (
					<div className='flex items-center gap-1.5'>
						<Tag
							size={11}
							className='shrink-0'
						/>
						<span className='truncate capitalize'>{lead.category.replace(/_/g, ' ')}</span>
					</div>
				)}
				{lead.location && (
					<div className='flex items-center gap-1.5'>
						<MapPin
							size={11}
							className='shrink-0'
						/>
						<span className='truncate'>{lead.location}</span>
					</div>
				)}
				{lead.phone && (
					<div className='flex items-center gap-1.5'>
						<Phone
							size={11}
							className='shrink-0'
						/>
						<a
							href={`tel:${lead.phone}`}
							className='truncate hover:text-black'>
							{lead.phone}
						</a>
					</div>
				)}
				{lead.email && (
					<div className='flex items-center gap-1.5 col-span-2'>
						<Mail
							size={11}
							className='shrink-0'
						/>
						<a
							href={`mailto:${lead.email}`}
							className='truncate hover:text-black'>
							{lead.email}
						</a>
					</div>
				)}
			</div>

			{/* Actions */}
			<div className='flex gap-2 pl-7'>
				<Button
					size='sm'
					variant='outline'
					disabled={qualifying}
					onClick={onQualify}
					className='text-xs h-8'>
					{qualifying ? (
						<>
							<Loader2
								size={11}
								className='animate-spin mr-1'
							/>
							Qualifying...
						</>
					) : (
						'Qualify'
					)}
				</Button>
				<Button
					size='sm'
					variant='ghost'
					className='text-red-500 hover:text-red-700 text-xs h-8'
					onClick={onDelete}>
					Delete
				</Button>
			</div>
		</div>
	);
}

// ─── Main component ──────────────────────────────────────────────────────────

interface Props {
	leads: Lead[];
}

export default function LeadTable({ leads }: Props) {
	const [deleteLead] = useDeleteLeadMutation();
	const [qualifyLead] = useQualifyLeadMutation();
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [_bulkQualifySelected] = useBulkQualifySelectedMutation();

	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [modalPhase, setModalPhase] = useState<'loading' | 'result' | null>(null);
	const [modalLead, setModalLead] = useState<Lead | null>(null);
	const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number } | null>(null);
	const [bulkDoneCount, setBulkDoneCount] = useState<number | null>(null);
	const [qualifyingId, setQualifyingId] = useState<string | null>(null);

	const allSelected = leads.length > 0 && selected.size === leads.length;
	const someSelected = selected.size > 0;

	const toggleAll = () => setSelected(allSelected ? new Set() : new Set(leads.map(l => l._id)));

	const toggleOne = (id: string) =>
		setSelected(prev => {
			const next = new Set(prev);
			next.has(id) ? next.delete(id) : next.add(id);
			return next;
		});

	const handleQualify = async (lead: Lead) => {
		setQualifyingId(lead._id);
		setModalLead(null);
		setModalPhase('loading');
		try {
			const updated = await qualifyLead(lead._id).unwrap();
			setModalLead(updated);
			setModalPhase('result');
			toast.success(`Qualified: ${lead.name}`);
		} catch {
			setModalPhase(null);
			toast.error('Qualification failed');
		} finally {
			setQualifyingId(null);
		}
	};

	const handleBulkQualify = async () => {
		const ids = Array.from(selected);
		setBulkProgress({ current: 0, total: ids.length });
		setModalPhase('loading');
		try {
			let done = 0;
			for (const id of ids) {
				setBulkProgress({ current: done, total: ids.length });
				await qualifyLead(id).unwrap();
				done++;
				setBulkProgress({ current: done, total: ids.length });
			}
			setModalPhase(null);
			setBulkDoneCount(done);
			setSelected(new Set());
			toast.success(`Qualified ${done} leads`);
		} catch {
			setModalPhase(null);
			toast.error('Bulk qualification failed');
		} finally {
			setBulkProgress(null);
		}
	};

	const handleDelete = async (id: string) => {
		try {
			await deleteLead(id).unwrap();
			toast.success('Lead deleted');
		} catch {
			toast.error('Delete failed');
		}
	};

	const closeModal = () => {
		setModalPhase(null);
		setModalLead(null);
		setBulkProgress(null);
	};

	if (leads.length === 0) {
		return <div className='text-center py-12 text-gray-400'>No leads found.</div>;
	}

	return (
		<>
			{/* Bulk action bar */}
			{someSelected && (
				<div className='flex items-center justify-between bg-black text-white rounded-xl px-4 py-2.5 mb-4 gap-3 flex-wrap'>
					<span className='text-sm font-medium'>
						{selected.size} lead{selected.size > 1 ? 's' : ''} selected
					</span>
					<div className='flex items-center gap-2'>
						<Button
							size='sm'
							variant='outline'
							className='border-white/30 text-white hover:bg-white/10 hover:text-white bg-transparent text-xs'
							onClick={() => setSelected(new Set())}>
							Clear
						</Button>
						<Button
							size='sm'
							className='bg-white text-black hover:bg-zinc-200 text-xs'
							onClick={handleBulkQualify}>
							<Sparkles
								size={12}
								className='mr-1.5'
							/>
							Bulk Qualify Selected
						</Button>
					</div>
				</div>
			)}

			{/* ── Desktop table (md+) ─────────────────────────── */}
			<div className='hidden md:block overflow-x-auto'>
				<table className='w-full text-sm'>
					<thead>
						<tr className='border-b text-left text-gray-500 text-xs uppercase tracking-wide'>
							<th className='pb-3 pr-3 w-8'>
								<input
									type='checkbox'
									checked={allSelected}
									onChange={toggleAll}
									className='rounded border-gray-300 accent-black cursor-pointer'
								/>
							</th>
							<th className='pb-3 pr-4 font-medium'>Name</th>
							<th className='pb-3 pr-4 font-medium'>Category</th>
							<th className='pb-3 pr-4 font-medium'>Location</th>
							<th className='pb-3 pr-4 font-medium'>Phone</th>
							<th className='pb-3 pr-4 font-medium'>Email</th>
							<th className='pb-3 pr-4 font-medium'>Status</th>
							<th className='pb-3 pr-4 font-medium'>Score</th>
							<th className='pb-3 font-medium'>Actions</th>
						</tr>
					</thead>
					<tbody className='divide-y divide-gray-50'>
						{leads.map(lead => (
							<tr
								key={lead._id}
								className={cn(
									'hover:bg-gray-50 transition-colors',
									selected.has(lead._id) && 'bg-zinc-50',
								)}>
								<td className='py-3 pr-3'>
									<input
										type='checkbox'
										checked={selected.has(lead._id)}
										onChange={() => toggleOne(lead._id)}
										className='rounded border-gray-300 accent-black cursor-pointer'
									/>
								</td>
								<td className='py-3 pr-4 font-medium'>
									<Link
										href={`/leads/${lead._id}`}
										className='text-gray-900 hover:underline truncate max-w-45 block'>
										{lead.name || '(unnamed)'}
									</Link>
								</td>
								<td className='py-3 pr-4 text-gray-500 capitalize'>
									{lead.category?.replace(/_/g, ' ')}
								</td>
								<td className='py-3 pr-4 text-gray-500 text-xs'>{lead.location || '—'}</td>
								<td className='py-3 pr-4 text-gray-500 text-xs'>
									{lead.phone ? (
										<a
											href={`tel:${lead.phone}`}
											className='hover:text-black'>
											{lead.phone}
										</a>
									) : (
										'—'
									)}
								</td>
								<td className='py-3 pr-4 text-gray-500 text-xs max-w-40 truncate'>
									{lead.email ? (
										<a
											href={`mailto:${lead.email}`}
											className='hover:text-black truncate block'>
											{lead.email}
										</a>
									) : (
										'—'
									)}
								</td>
								<td className='py-3 pr-4'>
									<span
										className={cn(
											'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
											STATUS_COLORS[lead.status] ?? STATUS_COLORS.new,
										)}>
										{lead.status}
									</span>
								</td>
								<td className='py-3 pr-4'>
									<QualificationBadge score={lead.qualificationScore} />
								</td>
								<td className='py-3 flex gap-2'>
									<Button
										size='sm'
										variant='outline'
										disabled={qualifyingId === lead._id}
										onClick={() => handleQualify(lead)}>
										{qualifyingId === lead._id ? (
											<>
												<Loader2
													size={12}
													className='animate-spin mr-1'
												/>
												Qualifying...
											</>
										) : (
											'Qualify'
										)}
									</Button>
									<Button
										size='sm'
										variant='ghost'
										className='text-red-500 hover:text-red-700'
										onClick={() => handleDelete(lead._id)}>
										Delete
									</Button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* ── Mobile cards (< md) ─────────────────────────── */}
			<div className='md:hidden space-y-3'>
				{/* Mobile select-all */}
				<div className='flex items-center gap-2 text-sm text-zinc-500'>
					<input
						type='checkbox'
						checked={allSelected}
						onChange={toggleAll}
						className='rounded border-gray-300 accent-black cursor-pointer'
					/>
					<span>Select all</span>
				</div>

				{leads.map(lead => (
					<LeadCard
						key={lead._id}
						lead={lead}
						selected={selected.has(lead._id)}
						qualifying={qualifyingId === lead._id}
						onToggle={() => toggleOne(lead._id)}
						onQualify={() => handleQualify(lead)}
						onDelete={() => handleDelete(lead._id)}
					/>
				))}
			</div>

			{/* Modals */}
			{modalPhase !== null && (
				<QualificationModal
					phase={modalPhase}
					leadName={modalLead?.name ?? leads.find(l => l._id === qualifyingId)?.name}
					lead={modalLead}
					progress={bulkProgress ?? undefined}
					onClose={closeModal}
				/>
			)}
			{bulkDoneCount !== null && (
				<BulkCompleteModal
					count={bulkDoneCount}
					onClose={() => setBulkDoneCount(null)}
				/>
			)}
		</>
	);
}
