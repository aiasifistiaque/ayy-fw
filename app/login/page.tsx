'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { useUserLoginMutation } from '@/store/api/userApi';
import { toast } from 'sonner';

export default function LoginPage() {
	const [email,    setEmail]    = useState('');
	const [password, setPassword] = useState('');
	const [login, { isLoading }]  = useUserLoginMutation();
	const dispatch = useDispatch();
	const router   = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			const { token } = await login({ email, password }).unwrap();
			dispatch(setCredentials({ token, user: null }));
			router.push('/dashboard');
		} catch {
			toast.error('Invalid email or password');
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-white">
			<div className="w-full max-w-sm">
				<div className="flex flex-col items-center mb-8">
					<h1 className="text-3xl font-bold tracking-tight text-black">
						ayywith<span className="text-zinc-400"> ai</span>
					</h1>
					<p className="text-sm text-zinc-500 mt-1">Lead Generation Platform</p>
				</div>
				<form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-4">
					<div>
						<h2 className="text-lg font-semibold text-gray-900">Sign in</h2>
						<p className="text-sm text-gray-500 mt-1">Enter your credentials to continue</p>
					</div>
					<div className="space-y-3">
						<input
							type="email"
							placeholder="Email address"
							value={email}
							onChange={e => setEmail(e.target.value)}
							required
							autoComplete="email"
							className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
						/>
						<input
							type="password"
							placeholder="Password"
							value={password}
							onChange={e => setPassword(e.target.value)}
							required
							autoComplete="current-password"
							className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
						/>
					</div>
					<button type="submit" disabled={isLoading}
						className="w-full bg-black text-white rounded-lg py-2.5 text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors">
						{isLoading ? 'Signing in...' : 'Sign in'}
					</button>
					<p className="text-center text-sm text-gray-500">
						Don&apos;t have an account?{' '}
						<Link href="/register" className="text-black font-medium hover:underline">Create one</Link>
					</p>
				</form>
			</div>
		</div>
	);
}
