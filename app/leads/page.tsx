'use client';

import { useState, useRef, useEffect } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import LeadTable from '@/components/LeadTable';
import { Button } from '@/components/ui/button';
import { useGetLeadsQuery, useEnrichEmailsMutation } from '@/store/api/leadsApi';
import { toast } from 'sonner';
import { Search, ChevronDown, Check } from 'lucide-react';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';

const STATUS_OPTIONS = [
	{ value: '', label: 'All Statuses' },
	{ value: 'new', label: 'New' },
	{ value: 'qualified', label: 'Qualified' },
	{ value: 'contacted', label: 'Contacted' },
	{ value: 'closed', label: 'Closed' },
];

interface ScoreBand {
	label: string;
	min?: number;
	max?: number;
}

const SCORE_BANDS: ScoreBand[] = [
	{ label: 'All Scores' },
	{ label: '90+', min: 90 },
	{ label: '80–90', min: 80, max: 89 },
	{ label: '70–80', min: 70, max: 79 },
	{ label: '60–70', min: 60, max: 69 },
	{ label: '50–60', min: 50, max: 59 },
	{ label: '40–50', min: 40, max: 49 },
	{ label: '< 40', max: 39 },
];

const selectCls =
	'border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black transition-colors';

export default function LeadsPage() {
	const [status, setStatus] = useState('');
	const [category, setCategory] = useState('');
	const [catSearch, setCatSearch] = useState('');
	const [catOpen, setCatOpen] = useState(false);
	const catRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handler = (e: MouseEvent) => {
			if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
		};
		document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	}, []);
	const [scoreBandIdx, setScoreBandIdx] = useState(0);
	const [page, setPage] = useState(1);
	const [searchInput, setSearchInput] = useState('');
	const [search, setSearch] = useState('');
	const searchRef = useRef<HTMLInputElement>(null);
	const [enrichEmails, { isLoading: enriching }] = useEnrichEmailsMutation();

	const { data: categoriesData } = useGetCategoriesQuery();
	const categories = categoriesData ?? [];

	const band = SCORE_BANDS[scoreBandIdx];

	const { data, isLoading, isFetching } = useGetLeadsQuery({
		status: status || undefined,
		category: category || undefined,
		minScore: band.min,
		maxScore: band.max,
		search: search || undefined,
		page,
		limit: 20,
	});

	const leads = data?.docs ?? [];
	const total = data?.total ?? 0;
	const pages = data?.pages ?? 1;

	const resetPage = () => setPage(1);

	const commitSearch = () => {
		setSearch(searchInput);
		resetPage();
	};

	return (
		<AuthGuard>
			<AppShell>
				<div className='p-4 md:p-8 space-y-6'>
					<div className='flex items-center justify-between'>
						<div>
							<h2 className='text-2xl font-bold text-gray-900'>All Leads</h2>
							<p className='text-gray-500 text-sm mt-1'>{total} leads in your pipeline</p>
						</div>
						<Button
							variant='outline'
							size='sm'
							disabled={enriching}
							onClick={async () => {
								try {
									const r = await enrichEmails().unwrap();
									toast.success(`Enriched ${r.enriched} of ${r.total} leads with email`);
								} catch {
									toast.error('Email enrichment failed');
								}
							}}>
							{enriching ? 'Enriching…' : 'Enrich Emails'}
						</Button>
					</div>

					{/* Filters */}
					<div className='flex gap-3 flex-wrap items-center'>
						{/* Status */}
						<select
							className={selectCls}
							value={status}
							onChange={e => {
								setStatus(e.target.value);
								resetPage();
							}}>
							{STATUS_OPTIONS.map(o => (
								<option
									key={o.value}
									value={o.value}>
									{o.label}
								</option>
							))}
						</select>

						{/* Category — custom searchable dropdown */}
						<div
							ref={catRef}
							className='relative'>
							<button
								type='button'
								onClick={() => {
									setCatOpen(o => !o);
									setCatSearch('');
								}}
								className='flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none hover:border-zinc-400 transition-colors min-w-40'>
								<span className='flex-1 text-left truncate text-zinc-700'>
									{category
										? (categories.find(c => c.slug === category)?.name ?? 'All Categories')
										: 'All Categories'}
								</span>
								<ChevronDown
									size={14}
									className={`text-zinc-400 transition-transform duration-150 shrink-0 ${catOpen ? 'rotate-180' : ''}`}
								/>
							</button>

							{catOpen && (
								<div className='absolute z-30 top-full mt-1.5 left-0 w-64 bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden'>
									{/* Search */}
									<div className='p-2 border-b border-zinc-100'>
										<div className='relative'>
											<Search
												size={13}
												className='absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none'
											/>
											<input
												autoFocus
												type='text'
												placeholder='Search categories…'
												value={catSearch}
												onChange={e => setCatSearch(e.target.value)}
												className='w-full pl-7 pr-3 py-1.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-black transition-colors'
											/>
										</div>
									</div>
									{/* Options */}
									<div className='max-h-56 overflow-y-auto py-1'>
										{/* All option */}
										{!catSearch && (
											<button
												type='button'
												onClick={() => {
													setCategory('');
													resetPage();
													setCatOpen(false);
												}}
												className={`w-full flex items-center justify-between px-3 py-2 text-sm transition-colors ${
													!category
														? 'bg-zinc-50 font-medium text-zinc-900'
														: 'text-zinc-600 hover:bg-zinc-50'
												}`}>
												All Categories
												{!category && (
													<Check
														size={13}
														className='text-zinc-900'
													/>
												)}
											</button>
										)}
										{categories
											.filter(c => c.name.toLowerCase().includes(catSearch.toLowerCase()))
											.map(c => (
												<button
													type='button'
													key={c.slug}
													onClick={() => {
														setCategory(c.slug);
														resetPage();
														setCatOpen(false);
													}}
													className={`w-full flex items-center justify-between px-3 py-2 text-sm transition-colors ${
														category === c.slug
															? 'bg-zinc-50 font-medium text-zinc-900'
															: 'text-zinc-600 hover:bg-zinc-50'
													}`}>
													<span className='truncate'>{c.name}</span>
													{category === c.slug && (
														<Check
															size={13}
															className='text-zinc-900 shrink-0'
														/>
													)}
												</button>
											))}
										{catSearch &&
											categories.filter(c => c.name.toLowerCase().includes(catSearch.toLowerCase()))
												.length === 0 && (
												<p className='px-3 py-3 text-xs text-zinc-400'>No categories found</p>
											)}
									</div>
								</div>
							)}
						</div>

						{/* Score band */}
						<select
							className={selectCls}
							value={scoreBandIdx}
							onChange={e => {
								setScoreBandIdx(Number(e.target.value));
								resetPage();
							}}>
							{SCORE_BANDS.map((b, i) => (
								<option
									key={i}
									value={i}>
									{b.label}
								</option>
							))}
						</select>

						{/* Clear filters */}
						{(status || category || scoreBandIdx !== 0) && (
							<button
								className='text-xs text-zinc-500 hover:text-black underline underline-offset-2 transition-colors'
								onClick={() => {
									setStatus('');
									setCategory('');
									setScoreBandIdx(0);
									resetPage();
								}}>
								Clear filters
							</button>
						)}

					{/* Search — right end */}
					<div className='flex items-center gap-1.5 ml-auto border border-zinc-200 rounded-lg bg-white overflow-hidden pr-1 focus-within:border-black transition-colors'>
						<input
							ref={searchRef}
							type='text'
							placeholder='Search leads…'
							value={searchInput}
							onChange={e => setSearchInput(e.target.value)}
							onKeyDown={e => e.key === 'Enter' && commitSearch()}
							className='pl-3 py-2 text-sm bg-transparent outline-none w-44 placeholder:text-zinc-400'
						/>
						{search && (
							<button
								type='button'
								onClick={() => { setSearchInput(''); setSearch(''); resetPage(); }}
								className='p-1 text-zinc-400 hover:text-zinc-700 transition-colors'>
								<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
							</button>
						)}
						<button
							type='button'
							onClick={commitSearch}
							className='flex items-center justify-center w-7 h-7 rounded-md bg-black text-white hover:bg-zinc-800 transition-colors shrink-0'>
							<Search size={13} />
						</button>
					</div>
				</div>

				{/* Table */}
				<div className='mt-4'>
					{isLoading || isFetching ? (
						<div className='flex items-center justify-center py-16 text-zinc-400 text-sm'>Loading…</div>
					) : leads.length === 0 ? (
						<div className='flex items-center justify-center py-16 text-zinc-400 text-sm'>No leads found.</div>
					) : (
						<LeadTable leads={leads} />
					)}
				</div>
					{pages > 1 && (
						<div className='flex items-center gap-3'>
							<Button
								variant='outline'
								size='sm'
								disabled={page <= 1}
								onClick={() => setPage(p => p - 1)}>
								Previous
							</Button>
							<span className='text-sm text-gray-500'>
								Page {page} of {pages}
							</span>
							<Button
								variant='outline'
								size='sm'
								disabled={page >= pages}
								onClick={() => setPage(p => p + 1)}>
								Next
							</Button>
						</div>
					)}
				</div>
			</AppShell>
		</AuthGuard>
	);
}
