'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/index';
import { useCompleteOnboardingMutation } from '@/store/api/userApi';
import { toast } from 'sonner';
import { ArrowRight, ArrowLeft, Sparkles, Upload } from 'lucide-react';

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

const TEAM_SIZES = [
	{ value: 'solo', label: 'Solo — just me' },
	{ value: '2-10', label: '2 – 10 people' },
	{ value: '11-50', label: '11 – 50 people' },
	{ value: '50+', label: '50+ people' },
];

interface Step {
	id: string;
	question: string;
	subtitle?: string;
	type: 'text' | 'textarea' | 'select' | 'radio' | 'url' | 'file';
	options?: { value: string; label: string }[] | string[];
	placeholder?: string;
	required?: boolean;
}

const STEPS: Step[] = [
	{
		id: 'businessName',
		question: "What's your business name?",
		type: 'text',
		placeholder: 'Acme Corp',
		required: true,
	},
	{
		id: 'businessLogo',
		question: 'Upload your business logo',
		subtitle: 'This helps personalize your outreach emails.',
		type: 'file',
		required: false,
	},
	{
		id: 'industry',
		question: 'What industry are you in?',
		type: 'select',
		options: INDUSTRIES,
		required: true,
	},
	{
		id: 'description',
		question: 'Describe what your business does',
		subtitle: 'Be specific — this helps AyywithAi understand who to target.',
		type: 'textarea',
		placeholder: 'We help local restaurants streamline their online ordering by...',
		required: true,
	},
	{
		id: 'targetAudience',
		question: 'Who is your ideal customer?',
		subtitle: 'Think about industry, size, role, location, or problem.',
		type: 'textarea',
		placeholder: 'Independent restaurant owners in mid-sized US cities who...',
		required: true,
	},
	{
		id: 'valueProp',
		question: "What's the main problem you solve?",
		type: 'textarea',
		placeholder: 'Most restaurants lose 30% of orders to phone errors. We eliminate that by...',
		required: true,
	},
	{
		id: 'location',
		question: 'What city or region do you primarily serve?',
		type: 'text',
		placeholder: 'New York, NY  /  US East Coast  /  Nationwide',
		required: true,
	},
	{
		id: 'website',
		question: "What's your business website?",
		subtitle: "Optional — skip if you don't have one yet.",
		type: 'url',
		placeholder: 'https://yoursite.com',
		required: false,
	},
	{
		id: 'teamSize',
		question: 'How big is your team?',
		type: 'radio',
		options: TEAM_SIZES,
		required: true,
	},
	{
		id: 'goals',
		question: "What's your main goal with lead generation?",
		type: 'textarea',
		placeholder: 'I want to book 10 new demos per month by targeting...',
		required: true,
	},
	{
		id: 'differentiators',
		question: 'What makes you different from your competitors?',
		type: 'textarea',
		placeholder: 'Unlike other solutions, we offer...',
		required: true,
	},
];

export default function OnboardingPage() {
	const token = useSelector((state: RootState) => state.auth.token);
	const router = useRouter();

	const [step, setStep] = useState(0);
	const [answers, setAnswers] = useState<Record<string, string>>({});
	const [direction, setDirection] = useState<'forward' | 'back'>('forward');
	const [visible, setVisible] = useState(true);
	const [logoPreview, setLogoPreview] = useState<string | null>(null);
	const [completing, setCompleting] = useState(false);
	const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>(null);

	const [completeOnboarding] = useCompleteOnboardingMutation();

	useEffect(() => {
		if (!token) {
			router.replace('/login');
		}
	}, [token, router]);

	useEffect(() => {
		setTimeout(() => {
			(inputRef.current as HTMLElement | null)?.focus();
		}, 350);
	}, [step]);

	const current = STEPS[step];
	const progress = (step / STEPS.length) * 100;

	const getValue = () => answers[current.id] || '';

	const setValue = (val: string) => setAnswers(a => ({ ...a, [current.id]: val }));

	const canAdvance =
		!current.required || (current.type === 'file' ? true : getValue().trim().length > 0);

	const transition = (newStep: number, dir: 'forward' | 'back') => {
		setDirection(dir);
		setVisible(false);
		setTimeout(() => {
			setStep(newStep);
			setVisible(true);
		}, 200);
	};

	const handleNext = () => {
		if (!canAdvance) {
			toast.error('Please answer this question to continue');
			return;
		}
		if (step < STEPS.length - 1) {
			transition(step + 1, 'forward');
		} else {
			handleSubmit();
		}
	};

	const handleBack = () => {
		if (step > 0) transition(step - 1, 'back');
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter' && current.type !== 'textarea') {
			e.preventDefault();
			handleNext();
		}
	};

	const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onloadend = () => {
			const url = reader.result as string;
			setLogoPreview(url);
			setValue(url);
		};
		reader.readAsDataURL(file);
	};

	const handleSubmit = async () => {
		setCompleting(true);
		try {
			await completeOnboarding({
				businessName: answers.businessName || '',
				businessLogo: answers.businessLogo || '',
				industry: answers.industry || '',
				description: answers.description || '',
				targetAudience: answers.targetAudience || '',
				valueProp: answers.valueProp || '',
				location: answers.location || '',
				website: answers.website || '',
				teamSize: answers.teamSize || 'solo',
				goals: answers.goals || '',
				differentiators: answers.differentiators || '',
			}).unwrap();
			router.replace('/dashboard');
		} catch (e: any) {
			toast.error(e?.data?.message || 'Something went wrong. Please try again.');
			setCompleting(false);
		}
	};

	if (completing) {
		return (
			<div className='min-h-screen bg-white flex flex-col items-center justify-center gap-6'>
				<div className='w-12 h-12 border-2 border-gray-200 border-t-black rounded-full animate-spin' />
				<div className='text-center'>
					<p className='text-lg font-semibold text-gray-900'>Analyzing your business profile</p>
					<p className='text-sm text-gray-500 mt-1'>
						AyywithAi is building your persona and lead strategy…
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-white flex flex-col'>
			{/* Progress bar */}
			<div className='h-1 bg-gray-100 w-full'>
				<div
					className='h-1 bg-black transition-all duration-500 ease-out'
					style={{ width: `${progress}%` }}
				/>
			</div>

			<div className='flex-1 flex flex-col items-center justify-center p-6'>
				<div className='w-full max-w-lg'>
					{/* Step counter */}
					<div className='flex items-center justify-between mb-10'>
						<span className='text-xs text-gray-400 font-medium tracking-wide uppercase'>
							{step + 1} of {STEPS.length}
						</span>
						<div className='flex items-center gap-1.5 text-xs text-gray-400'>
							<Sparkles size={12} />
							AI-powered setup
						</div>
					</div>

					{/* Question card */}
					<div
						className='transition-all duration-200'
						style={{
							opacity: visible ? 1 : 0,
							transform: visible
								? 'translateY(0)'
								: direction === 'forward'
									? 'translateY(16px)'
									: 'translateY(-16px)',
						}}>
						<h2 className='text-2xl font-bold text-gray-900 mb-2'>{current.question}</h2>
						{current.subtitle && <p className='text-sm text-gray-500 mb-6'>{current.subtitle}</p>}
						{!current.subtitle && <div className='mb-6' />}

						{/* Input variants */}
						{(current.type === 'text' || current.type === 'url') && (
							<input
								ref={inputRef as React.RefObject<HTMLInputElement>}
								type={current.type}
								value={getValue()}
								onChange={e => setValue(e.target.value)}
								onKeyDown={handleKeyDown}
								placeholder={current.placeholder}
								className='w-full border-0 border-b-2 border-gray-200 focus:border-black outline-none py-3 text-lg bg-transparent transition-colors placeholder:text-gray-300'
							/>
						)}

						{current.type === 'textarea' && (
							<textarea
								ref={inputRef as React.RefObject<HTMLTextAreaElement>}
								value={getValue()}
								onChange={e => setValue(e.target.value)}
								placeholder={current.placeholder}
								rows={4}
								className='w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-black resize-none transition-colors placeholder:text-gray-300'
							/>
						)}

						{current.type === 'select' && (
							<div className='grid grid-cols-2 gap-2'>
								{(current.options as string[]).map(opt => (
									<button
										key={opt}
										onClick={() => setValue(opt)}
										className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
											getValue() === opt
												? 'border-black bg-black text-white'
												: 'border-gray-200 hover:border-gray-400 text-gray-700'
										}`}>
										{opt}
									</button>
								))}
							</div>
						)}

						{current.type === 'radio' && (
							<div className='space-y-2'>
								{(current.options as { value: string; label: string }[]).map(opt => (
									<button
										key={opt.value}
										onClick={() => setValue(opt.value)}
										className={`w-full text-left px-5 py-4 rounded-xl border text-sm font-medium transition-all ${
											getValue() === opt.value
												? 'border-black bg-black text-white'
												: 'border-gray-200 hover:border-gray-400 text-gray-700'
										}`}>
										{opt.label}
									</button>
								))}
							</div>
						)}

						{current.type === 'file' && (
							<div className='space-y-4'>
								<label className='flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-gray-400 transition-colors'>
									{logoPreview ? (
										<img
											src={logoPreview}
											alt='Logo preview'
											className='h-28 w-28 object-contain rounded-lg'
										/>
									) : (
										<div className='flex flex-col items-center gap-2 text-gray-400'>
											<Upload size={28} />
											<span className='text-sm'>Click to upload logo</span>
											<span className='text-xs'>PNG, JPG, SVG up to 2MB</span>
										</div>
									)}
									<input
										type='file'
										accept='image/*'
										className='hidden'
										onChange={handleLogoUpload}
									/>
								</label>
							</div>
						)}
					</div>

					{/* Navigation */}
					<div className='flex items-center justify-between mt-10'>
						<button
							onClick={handleBack}
							disabled={step === 0}
							className='flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 disabled:opacity-0 transition-colors'>
							<ArrowLeft size={16} /> Back
						</button>

						<button
							onClick={handleNext}
							disabled={!canAdvance}
							className='flex items-center gap-2 bg-black text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all'>
							{step === STEPS.length - 1 ? (
								<>
									<Sparkles size={14} /> Finish & analyze
								</>
							) : (
								<>
									Continue <ArrowRight size={14} />
								</>
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
