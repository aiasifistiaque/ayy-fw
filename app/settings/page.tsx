'use client';

import { useState, useEffect } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/layout/AppShell';
import { toast } from 'sonner';
import {
	useGetMeQuery,
	useUpdateProfileMutation,
	useUpdateSmtpMutation,
	useTestSmtpMutation,
} from '@/store/api/userApi';
import type { SmtpConfig } from '@/store/api/userApi';
import { CheckCircle, Wifi } from 'lucide-react';

const TABS = ['Business Profile', 'SMTP Settings'] as const;
type Tab = (typeof TABS)[number];

const INDUSTRIES = [
	'SaaS / Technology',
	'E-commerce / Retail',
	'Consulting / Advisory',
	'Healthcare / Wellness',
	'Food & Beverage',
	'Real Estate',
	'Education / Training',
	'Finance / Accounting',
	'Marketing / Advertising',
	'Manufacturing',
	'Legal Services',
	'Other',
];

const TEAM_SIZES = ['solo', '2-10', '11-50', '50+'];

export default function SettingsPage() {
	const [activeTab, setActiveTab] = useState<Tab>('Business Profile');
	const { data: me, isLoading } = useGetMeQuery();
	const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
	const [updateSmtp, { isLoading: savingSmtp }] = useUpdateSmtpMutation();
	const [testSmtp, { isLoading: testing }] = useTestSmtpMutation();

	const profile = me?.profile;

	const [prof, setProf] = useState({
		businessName: '',
		businessLogo: '',
		industry: '',
		description: '',
		targetAudience: '',
		valueProp: '',
		location: '',
		website: '',
		teamSize: 'solo',
		goals: '',
		differentiators: '',
	});

	const [smtp, setSmtp] = useState<Partial<SmtpConfig>>({
		host: '',
		port: 587,
		secure: false,
		user: '',
		password: '',
		fromName: '',
		fromEmail: '',
	});

	useEffect(() => {
		if (!profile) return;
		setProf({
			businessName: profile.businessName || '',
			businessLogo: profile.businessLogo || '',
			industry: profile.industry || '',
			description: profile.description || '',
			targetAudience: profile.targetAudience || '',
			valueProp: profile.valueProp || '',
			location: profile.location || '',
			website: profile.website || '',
			teamSize: profile.teamSize || 'solo',
			goals: profile.goals || '',
			differentiators: profile.differentiators || '',
		});
		if (profile.smtp) {
			setSmtp({
				host: profile.smtp.host || '',
				port: profile.smtp.port || 587,
				secure: profile.smtp.secure || false,
				user: profile.smtp.user || '',
				password: profile.smtp.password || '',
				fromName: profile.smtp.fromName || '',
				fromEmail: profile.smtp.fromEmail || '',
			});
		}
	}, [profile]);

	const handleSaveProfile = async () => {
		try {
			await updateProfile(prof).unwrap();
			toast.success('Profile saved');
		} catch (e: any) {
			toast.error(e?.data?.message || 'Save failed');
		}
	};

	const handleSaveSmtp = async () => {
		try {
			await updateSmtp(smtp as SmtpConfig).unwrap();
			toast.success('SMTP settings saved');
		} catch (e: any) {
			toast.error(e?.data?.message || 'Save failed');
		}
	};

	const handleTestSmtp = async () => {
		try {
			const res = await testSmtp(smtp).unwrap();
			toast.success(res.message);
		} catch (e: any) {
			toast.error(e?.data?.message || 'Connection failed');
		}
	};

	return (
		<AuthGuard>
			<AppShell>
				<div className='p-4 md:p-8 max-w-3xl'>
					<h2 className='text-2xl font-bold text-gray-900 mb-1'>Settings</h2>
					<p className='text-sm text-gray-500 mb-6'>
						Manage your business profile and email configuration.
					</p>

					{/* AI Persona card */}
					{profile?.aiPersonaSummary && (
						<div className='bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6'>
							<div className='flex items-center gap-2 mb-1'>
								<CheckCircle
									size={14}
									className='text-blue-500'
								/>
								<span className='text-xs font-semibold text-blue-700 uppercase tracking-wide'>
									AI Persona
								</span>
							</div>
							<p className='text-sm text-blue-900'>{profile.aiPersonaSummary}</p>
							{profile.aiRecommendedCategories?.length ? (
								<div className='flex flex-wrap gap-1.5 mt-2'>
									{profile.aiRecommendedCategories.map(s => (
										<span
											key={s}
											className='text-xs bg-blue-100 text-blue-800 rounded-full px-2.5 py-0.5 capitalize'>
											{s.replace(/_/g, ' ')}
										</span>
									))}
								</div>
							) : null}
						</div>
					)}

					{/* Tabs */}
					<div className='flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit'>
						{TABS.map(tab => (
							<button
								key={tab}
								onClick={() => setActiveTab(tab)}
								className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
									activeTab === tab
										? 'bg-white shadow-sm text-gray-900'
										: 'text-gray-500 hover:text-gray-700'
								}`}>
								{tab}
							</button>
						))}
					</div>

					{isLoading ? (
						<div className='animate-pulse space-y-4'>
							{[1, 2, 3].map(i => (
								<div
									key={i}
									className='h-12 bg-gray-100 rounded-xl'
								/>
							))}
						</div>
					) : activeTab === 'Business Profile' ? (
						<div className='space-y-4'>
							{/* Logo display + upload */}
							<Field label='Business Logo'>
								<div className='flex items-center gap-4'>
									{profile?.businessLogo ? (
										<img
											src={profile.businessLogo}
											alt='Business logo'
											className='w-16 h-16 rounded-xl object-contain border border-gray-200 bg-gray-50'
										/>
									) : (
										<div className='w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300 text-xs'>
											Logo
										</div>
									)}
									<label className='cursor-pointer border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors'>
										{profile?.businessLogo ? 'Replace logo' : 'Upload logo'}
										<input
											type='file'
											accept='image/*'
											className='hidden'
											onChange={e => {
												const file = e.target.files?.[0];
												if (!file) return;
												const reader = new FileReader();
												reader.onloadend = () =>
													setProf(p => ({ ...p, businessLogo: reader.result as string }));
												reader.readAsDataURL(file);
											}}
										/>
									</label>
								</div>
							</Field>

							<Field label='Business Name'>
								<input
									type='text'
									value={prof.businessName}
									onChange={e => setProf(p => ({ ...p, businessName: e.target.value }))}
									className={inputCls}
									placeholder='Acme Corp'
								/>
							</Field>

							<Field label='Industry'>
								<select
									value={prof.industry}
									onChange={e => setProf(p => ({ ...p, industry: e.target.value }))}
									className={inputCls}>
									<option value=''>Select industry…</option>
									{INDUSTRIES.map(i => (
										<option
											key={i}
											value={i}>
											{i}
										</option>
									))}
								</select>
							</Field>

							<Field label='Business Description'>
								<textarea
									rows={3}
									value={prof.description}
									onChange={e => setProf(p => ({ ...p, description: e.target.value }))}
									className={inputCls}
									placeholder='We help...'
								/>
							</Field>

							<Field label='Ideal Customer'>
								<textarea
									rows={2}
									value={prof.targetAudience}
									onChange={e => setProf(p => ({ ...p, targetAudience: e.target.value }))}
									className={inputCls}
									placeholder='Small business owners who...'
								/>
							</Field>

							<Field label='Main Problem Solved'>
								<textarea
									rows={2}
									value={prof.valueProp}
									onChange={e => setProf(p => ({ ...p, valueProp: e.target.value }))}
									className={inputCls}
								/>
							</Field>

							<Field label='Service Location / Region'>
								<input
									type='text'
									value={prof.location}
									onChange={e => setProf(p => ({ ...p, location: e.target.value }))}
									className={inputCls}
									placeholder='New York, NY'
								/>
							</Field>

							<Field label='Website'>
								<input
									type='url'
									value={prof.website}
									onChange={e => setProf(p => ({ ...p, website: e.target.value }))}
									className={inputCls}
									placeholder='https://yoursite.com'
								/>
							</Field>

							<Field label='Team Size'>
								<div className='flex gap-2 flex-wrap'>
									{TEAM_SIZES.map(s => (
										<button
											key={s}
											onClick={() => setProf(p => ({ ...p, teamSize: s }))}
											className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
												prof.teamSize === s
													? 'border-black bg-black text-white'
													: 'border-gray-200 text-gray-700 hover:border-gray-400'
											}`}>
											{s}
										</button>
									))}
								</div>
							</Field>

							<Field label='Lead Gen Goals'>
								<textarea
									rows={2}
									value={prof.goals}
									onChange={e => setProf(p => ({ ...p, goals: e.target.value }))}
									className={inputCls}
									placeholder='I want to...'
								/>
							</Field>

							<Field label='Differentiators'>
								<textarea
									rows={2}
									value={prof.differentiators}
									onChange={e => setProf(p => ({ ...p, differentiators: e.target.value }))}
									className={inputCls}
								/>
							</Field>

							<button
								onClick={handleSaveProfile}
								disabled={saving}
								className='bg-black text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors'>
								{saving ? 'Saving…' : 'Save profile'}
							</button>
						</div>
					) : (
						/* SMTP Tab */
						<div className='space-y-4'>
							<div className='bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800'>
								Add your SMTP credentials to send outreach emails directly from the platform. Your
								credentials are stored securely.
							</div>

							<div className='grid grid-cols-2 gap-4'>
								<Field label='SMTP Host'>
									<input
										type='text'
										value={smtp.host || ''}
										onChange={e => setSmtp(s => ({ ...s, host: e.target.value }))}
										className={inputCls}
										placeholder='smtp.gmail.com'
									/>
								</Field>
								<Field label='Port'>
									<input
										type='number'
										value={smtp.port || 587}
										onChange={e => setSmtp(s => ({ ...s, port: Number(e.target.value) }))}
										className={inputCls}
									/>
								</Field>
							</div>

							<Field label='Username / Email'>
								<input
									type='text'
									value={smtp.user || ''}
									onChange={e => setSmtp(s => ({ ...s, user: e.target.value }))}
									className={inputCls}
									placeholder='you@gmail.com'
								/>
							</Field>

							<Field label='Password / App password'>
								<input
									type='password'
									value={smtp.password || ''}
									onChange={e => setSmtp(s => ({ ...s, password: e.target.value }))}
									className={inputCls}
									placeholder='••••••••••••'
								/>
							</Field>

							<div className='grid grid-cols-2 gap-4'>
								<Field label='From Name'>
									<input
										type='text'
										value={smtp.fromName || ''}
										onChange={e => setSmtp(s => ({ ...s, fromName: e.target.value }))}
										className={inputCls}
										placeholder='Jane from Acme'
									/>
								</Field>
								<Field label='From Email'>
									<input
										type='email'
										value={smtp.fromEmail || ''}
										onChange={e => setSmtp(s => ({ ...s, fromEmail: e.target.value }))}
										className={inputCls}
										placeholder='jane@acme.com'
									/>
								</Field>
							</div>

							<div className='flex items-center gap-2'>
								<input
									type='checkbox'
									id='secure'
									checked={smtp.secure || false}
									onChange={e => setSmtp(s => ({ ...s, secure: e.target.checked }))}
									className='rounded border-gray-300'
								/>
								<label
									htmlFor='secure'
									className='text-sm text-gray-700'>
									Use SSL (port 465)
								</label>
							</div>

							<div className='flex gap-3'>
								<button
									onClick={handleTestSmtp}
									disabled={testing}
									className='flex items-center gap-2 border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors'>
									<Wifi size={14} />
									{testing ? 'Testing…' : 'Test connection'}
								</button>
								<button
									onClick={handleSaveSmtp}
									disabled={savingSmtp}
									className='bg-black text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors'>
									{savingSmtp ? 'Saving…' : 'Save SMTP'}
								</button>
							</div>
						</div>
					)}
				</div>
			</AppShell>
		</AuthGuard>
	);
}

const inputCls =
	'w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div>
			<label className='block text-sm font-medium text-gray-700 mb-1.5'>{label}</label>
			{children}
		</div>
	);
}
