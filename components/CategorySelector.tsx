'use client';

import { useState } from 'react';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { Search, X, Sparkles, Check } from 'lucide-react';

const VISIBLE_COUNT = 20;

interface Props {
	selected: string[];
	onToggle: (slug: string) => void;
	recommendedSlugs?: string[];
}

export default function CategorySelector({ selected, onToggle, recommendedSlugs = [] }: Props) {
	const { data: categories = [], isLoading } = useGetCategoriesQuery();
	const [search, setSearch] = useState('');

	if (isLoading) {
		return <div className='h-10 bg-gray-100 animate-pulse rounded-lg' />;
	}

	// Sort: AI picks first, then alphabetical
	const sorted = [...categories].sort((a, b) => {
		const aRec = recommendedSlugs.includes(a.slug);
		const bRec = recommendedSlugs.includes(b.slug);
		if (aRec && !bRec) return -1;
		if (!aRec && bRec) return 1;
		return a.name.localeCompare(b.name);
	});

	// First VISIBLE_COUNT shown as chips always
	const visibleChips = sorted.slice(0, VISIBLE_COUNT);
	// Everything beyond VISIBLE_COUNT only discoverable via search
	const searchableOnly = sorted.slice(VISIBLE_COUNT);

	// What search results to show (only the hidden ones)
	const searchResults =
		search.trim().length > 0
			? searchableOnly.filter(
					c =>
						c.name.toLowerCase().includes(search.toLowerCase()) ||
						c.slug.toLowerCase().includes(search.toLowerCase()),
				)
			: [];

	const selectedCats = categories.filter(c => selected.includes(c.slug));
	// Extra selected cats that are in searchableOnly (not visible chips)
	const hiddenSelectedSlugs = selected.filter(s => !visibleChips.some(c => c.slug === s));

	return (
		<div className='space-y-4'>
			{/* ── Visible chips ──────────────────────────────── */}
			<div className='flex flex-wrap gap-2'>
				{visibleChips.map(cat => {
					const isSel = selected.includes(cat.slug);
					const isRec = recommendedSlugs.includes(cat.slug);
					return (
						<button
							key={cat.slug}
							type='button'
							onClick={() => onToggle(cat.slug)}
							className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
								isSel
									? 'bg-black border-black text-white'
									: isRec
										? 'bg-zinc-100 border-zinc-300 text-zinc-800 hover:border-black'
										: 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
							}`}>
							{isRec && !isSel && (
								<Sparkles
									size={11}
									className='text-zinc-500 shrink-0'
								/>
							)}
							{isSel && (
								<Check
									size={11}
									className='shrink-0'
								/>
							)}
							{cat.name}
						</button>
					);
				})}
			</div>

			{/* ── Search bar for the rest ────────────────────── */}
			<div className='relative'>
				<Search
					size={14}
					className='absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none'
				/>
				<input
					type='text'
					placeholder={`Search ${searchableOnly.length} more categories…`}
					value={search}
					onChange={e => setSearch(e.target.value)}
					className='w-full pl-9 pr-4 py-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:border-black transition-colors'
				/>
				{search && (
					<button
						type='button'
						onClick={() => setSearch('')}
						className='absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700'>
						<X size={14} />
					</button>
				)}

				{/* Search results as inline chips below the input */}
				{searchResults.length > 0 && (
					<div className='mt-2 flex flex-wrap gap-2'>
						{searchResults.map(cat => {
							const isSel = selected.includes(cat.slug);
							return (
								<button
									key={cat.slug}
									type='button'
									onClick={() => onToggle(cat.slug)}
									className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
										isSel
											? 'bg-black border-black text-white'
											: 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
									}`}>
									{isSel && (
										<Check
											size={11}
											className='shrink-0'
										/>
									)}
									{cat.name}
								</button>
							);
						})}
					</div>
				)}
				{search.trim().length > 0 && searchResults.length === 0 && (
					<p className='mt-2 text-xs text-zinc-400'>No categories found for &quot;{search}&quot;</p>
				)}
			</div>

			{/* ── Selected summary bar ──────────────────────── */}
			{selectedCats.length > 0 && (
				<div className='flex items-center flex-wrap gap-2 pt-1 border-t border-zinc-100'>
					<span className='text-xs text-zinc-400 font-medium shrink-0'>
						{selectedCats.length} selected:
					</span>
					{selectedCats.map(cat => (
						<span
							key={cat.slug}
							className='flex items-center gap-1 bg-zinc-900 text-white text-xs font-medium px-2.5 py-1 rounded-full'>
							{cat.name}
							<button
								type='button'
								onClick={() => onToggle(cat.slug)}
								className='hover:text-zinc-300 transition-colors ml-0.5'>
								<X size={10} />
							</button>
						</span>
					))}
					{selectedCats.length > 1 && (
						<button
							type='button'
							onClick={() => selected.forEach(s => onToggle(s))}
							className='text-xs text-zinc-400 hover:text-zinc-700 transition-colors'>
							Clear all
						</button>
					)}
				</div>
			)}
		</div>
	);
}
