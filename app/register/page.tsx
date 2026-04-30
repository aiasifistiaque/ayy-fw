'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { useRegisterMutation } from '@/store/api/userApi';
import { toast } from 'sonner';

export default function RegisterPage() {
	const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
	const [register, { isLoading }] = useRegisterMutation();
	const dispatch = useDispatch();
	const router   = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
		if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
		try {
			const res = await register({ name: form.name, email: form.email, password: form.password }).unwrap();
			dispatch(setCredentials({ token: res.token, user: null }));
			router.replace('/onboarding');
		} catch (e: any) {
			toast.error(e?.data?.message || 'Registration failed');
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
			<div className="w-full max-w-md">
				<div className="text-center mb-8">
					<h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
					<p className="text-gray-500 text-sm mt-2">Start generating qualified leads with AI</p>
				</div>

				<form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-8 space-y-4">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
						<input
							type="text"
							required
							value={form.name}
							onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
							className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
							placeholder="Jane Smith"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
						<input
							type="email"
							required
							value={form.email}
							onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
							className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
							placeholder="jane@company.com"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
						<input
							type="password"
							required
							value={form.password}
							onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
							className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
							placeholder="Min. 6 characters"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm password</label>
						<input
							type="password"
							required
							value={form.confirm}
							onChange={(e) => setForm(f => ({ ...f, confirm: e.target.value }))}
							className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
							placeholder="Repeat password"
						/>
					</div>

					<button
						type="submit"
						disabled={isLoading}
						className="w-full bg-black text-white rounded-lg py-2.5 text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-2"
					>
						{isLoading ? 'Creating account...' : 'Create account'}
					</button>

					<p className="text-center text-sm text-gray-500">
						Already have an account?{' '}
						<Link href="/login" className="text-black font-medium hover:underline">Sign in</Link>
					</p>
				</form>
			</div>
		</div>
	);
}
