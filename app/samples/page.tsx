'use client';

import { useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import { toast } from 'sonner';
import {
	useGetSamplesQuery,
	useCreateSampleMutation,
	useUpdateSampleMutation,
	useDeleteSampleMutation,
	type EmailSample,
} from '@/store/api/emailSamplesApi';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';

const BLANK = { title: '', subject: '', body: '' };

export default function SamplesPage() {
	const { data: samples = [], isLoading } = useGetSamplesQuery();
	const [createSample, { isLoading: creating }] = useCreateSampleMutation();
	const [updateSample, { isLoading: updating }] = useUpdateSampleMutation();
	const [deleteSample] = useDeleteSampleMutation();

	const [showForm, setShowForm] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState(BLANK);

	const isEditing = editingId !== null;

	const handleOpenNew = () => {
		setForm(BLANK);
		setEditingId(null);
		setShowForm(true);
	};

	const handleEdit = (s: EmailSample) => {
		setForm({ title: s.title, subject: s.subject, body: s.body });
		setEditingId(s._id);
		setShowForm(true);
	};

	const handleCancel = () => {
		setShowForm(false);
		setEditingId(null);
		setForm(BLANK);
	};

	const handleSave = async () => {
		if (!form.title.trim() || !form.subject.trim() || !form.body.trim()) {
			toast.error('All fields are required');
			return;
		}
		try {
			if (isEditing) {
				await updateSample({ id: editingId!, ...form }).unwrap();
				toast.success('Sample updated');
			} else {
				await createSample(form).unwrap();
				toast.success('Sample saved');
			}
			handleCancel();
		} catch (e: any) {
			toast.error(e?.data?.message || 'Save failed');
		}
	};

	const handleDelete = async (id: string) => {
		try {
			await deleteSample(id).unwrap();
			toast.success('Sample deleted');
		} catch {
			toast.error('Delete failed');
		}
	};

	return (
		<AuthGuard>
			<AppShell>
				<div className='p-4 md:p-8 max-w-4xl'>
					<div className='flex items-start justify-between mb-6'>
						<div>
							<h2 className='text-2xl font-bold text-gray-900'>Email Samples</h2>
							<p className='text-sm text-gray-500 mt-1'>
								Save example emails — Claude will match their tone when drafting outreach.
							</p>
						</div>
						<button
							onClick={handleOpenNew}
							className='flex items-center gap-2 bg-black text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-colors'>
							<Plus size={15} />
							New sample
						</button>
					</div>

					{/* Form */}
					{showForm && (
						<div className='bg-white border border-gray-200 rounded-2xl p-6 mb-6 space-y-4'>
							<h3 className='font-semibold text-gray-800'>
								{isEditing ? 'Edit sample' : 'New email sample'}
							</h3>

							<div>
								<label className='block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5'>
									Sample name / title
								</label>
								<input
									type='text'
									value={form.title}
									onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
									placeholder='e.g. Restaurant cold outreach — friendly'
									className='w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black'
								/>
							</div>

							<div>
								<label className='block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5'>
									Subject line
								</label>
								<input
									type='text'
									value={form.subject}
									onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
									placeholder="Quick question about your restaurant's online orders"
									className='w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black'
								/>
							</div>

							<div>
								<label className='block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5'>
									Email body
								</label>
								<textarea
									rows={10}
									value={form.body}
									onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
									placeholder='Hi [Name],&#10;&#10;I noticed your restaurant on Google...'
									className='w-full border border-gray-200 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none font-mono'
								/>
							</div>

							<div className='flex gap-3'>
								<button
									onClick={handleSave}
									disabled={creating || updating}
									className='flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors'>
									<Check size={14} />
									{creating || updating ? 'Saving…' : 'Save sample'}
								</button>
								<button
									onClick={handleCancel}
									className='flex items-center gap-2 border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors'>
									<X size={14} />
									Cancel
								</button>
							</div>
						</div>
					)}

					{/* Sample list */}
					{isLoading ? (
						<div className='space-y-4'>
							{[1, 2].map(i => (
								<div
									key={i}
									className='h-32 bg-gray-100 animate-pulse rounded-2xl'
								/>
							))}
						</div>
					) : samples.length === 0 ? (
						<div className='text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl'>
							<p className='text-gray-400 text-sm'>No samples yet.</p>
							<p className='text-gray-400 text-xs mt-1'>
								Add email examples and Claude will match their style when drafting.
							</p>
						</div>
					) : (
						<div className='space-y-4'>
							{samples.map(sample => (
								<div
									key={sample._id}
									className='bg-white border border-gray-200 rounded-2xl p-5'>
									<div className='flex items-start justify-between mb-3'>
										<div>
											<h4 className='font-semibold text-gray-900'>{sample.title}</h4>
											<p className='text-xs text-gray-400 mt-0.5'>
												Subject: <span className='text-gray-600'>{sample.subject}</span>
											</p>
										</div>
										<div className='flex gap-2'>
											<button
												onClick={() => handleEdit(sample)}
												className='p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors'>
												<Pencil size={14} />
											</button>
											<button
												onClick={() => handleDelete(sample._id)}
												className='p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors'>
												<Trash2 size={14} />
											</button>
										</div>
									</div>
									<pre className='text-xs text-gray-600 whitespace-pre-wrap font-sans line-clamp-4 bg-gray-50 rounded-lg p-3'>
										{sample.body}
									</pre>
								</div>
							))}
						</div>
					)}
				</div>
			</AppShell>
		</AuthGuard>
	);
}
