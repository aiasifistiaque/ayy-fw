'use client';

import { useState, useEffect } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import CategorySelector from '@/components/CategorySelector';
import LeadTable from '@/components/LeadTable';
import { Button } from '@/components/ui/button';
import { useGenerateLeadsMutation } from '@/store/api/leadsApi';
import { useGetMeQuery } from '@/store/api/userApi';
import type { Lead } from '@/store/api/leadsApi';
import { toast } from 'sonner';
import { MapPin } from 'lucide-react';

export default function GeneratePage() {
	const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
	const [location, setLocation]  = useState('');
	const [results, setResults]    = useState<Lead[]>([]);
	const [generateLeads, { isLoading: generating }] = useGenerateLeadsMutation();
	const { data: me } = useGetMeQuery();

	const recommendedSlugs = me?.profile?.aiRecommendedCategories || [];

	// Pre-select AI recommended categories on first load
	useEffect(() => {
		if (recommendedSlugs.length > 0 && selectedCategories.length === 0) {
			setSelectedCategories(recommendedSlugs.slice(0, 3));
		}
	// Only run once when recommendations arrive
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [recommendedSlugs.join(',')]);

	// Pre-fill location from profile
	useEffect(() => {
		if (me?.profile?.location && !location) {
			setLocation(me.profile.location);
		}
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [me?.profile?.location]);

	const toggleCategory = (slug: string) => {
		setSelectedCategories(prev =>
			prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug],
		);
	};

	const handleGenerate = async () => {
		if (!location.trim()) { toast.error('Enter a location'); return; }
		if (selectedCategories.length === 0) { toast.error('Select at least one category'); return; }

		const allResults: Lead[] = [];
		for (const slug of selectedCategories) {
			try {
				const res = await generateLeads({ categorySlug: slug, location }).unwrap();
				allResults.push(...res.docs);
			} catch {
				toast.error(`Failed to fetch: ${slug.replace(/_/g, ' ')}`);
			}
		}
		setResults(allResults);
		if (allResults.length > 0) toast.success(`Found ${allResults.length} new leads`);
		else toast.info('No new leads (all may already exist)');
	};

	return (
		<AuthGuard>
			<AppShell>
				<div className="p-4 md:p-8 space-y-6">
					<div>
						<h2 className="text-2xl font-bold text-gray-900">Generate Leads</h2>
						<p className="text-gray-500 text-sm mt-1">
							Search categories and a location to find real businesses
						</p>
					</div>

					{/* Category Search */}
					<div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
						<div className="flex items-center justify-between">
							<h3 className="font-semibold text-gray-800">Business Categories</h3>
							{selectedCategories.length > 0 && (
								<span className="text-sm text-blue-600 font-medium">
									{selectedCategories.length} selected
								</span>
							)}
						</div>
						<CategorySelector
							selected={selectedCategories}
							onToggle={toggleCategory}
							recommendedSlugs={recommendedSlugs}
						/>
					</div>

					{/* Location + Generate */}
					<div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
						<h3 className="font-semibold text-gray-800">Location</h3>
						<div className="flex gap-3">
							<div className="relative flex-1 max-w-sm">
								<MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
								<input
									type="text"
									placeholder="City or location (e.g. New York, NY)"
									value={location}
									onChange={e => setLocation(e.target.value)}
									onKeyDown={e => e.key === 'Enter' && handleGenerate()}
									className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-black transition-colors"
								/>
							</div>
							<Button onClick={handleGenerate} disabled={generating}>
								{generating ? 'Searching…' : 'Generate Leads'}
							</Button>
						</div>
					</div>

					{/* Results */}
					{results.length > 0 && (
						<div className="bg-white border border-gray-200 rounded-2xl p-6">
							<h3 className="font-semibold text-gray-800 mb-4">{results.length} New Leads Found</h3>
							<LeadTable leads={results} />
						</div>
					)}
				</div>
			</AppShell>
		</AuthGuard>
	);
}
