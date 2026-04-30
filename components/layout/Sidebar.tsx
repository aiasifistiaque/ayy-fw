'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Search, List, LogOut, Settings, Mail } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout } from '@/store/slices/authSlice';
import { useRouter } from 'next/navigation';

const links = [
	{ href: '/dashboard', label: 'Dashboard',    icon: LayoutDashboard },
	{ href: '/generate',  label: 'Generate',     icon: Search },
	{ href: '/leads',     label: 'All Leads',    icon: List },
	{ href: '/samples',   label: 'Email Samples', icon: Mail },
	{ href: '/settings',  label: 'Settings',     icon: Settings },
];

export default function Sidebar() {
	const pathname = usePathname();
	const dispatch = useDispatch();
	const router = useRouter();

	const handleLogout = () => {
		dispatch(logout());
		router.replace('/login');
	};

	return (
		<aside className='w-64 bg-black text-white flex flex-col h-screen sticky top-0 shrink-0 border-r border-zinc-800'>
			{/* Brand */}
			<div className='px-6 py-6 border-b border-zinc-800'>
				<h1 className='text-xl font-bold tracking-tight'>
					ayywith<span className='text-zinc-400'> ai</span>
				</h1>
				<p className='text-xs text-zinc-500 mt-0.5'>Lead Generation Platform</p>
			</div>

			{/* Nav */}
			<nav className='flex-1 px-3 py-4 space-y-0.5'>
				{links.map(({ href, label, icon: Icon }) => (
					<Link
						key={href}
						href={href}
						className={cn(
							'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
							pathname.startsWith(href)
								? 'bg-white text-black'
								: 'text-zinc-400 hover:bg-zinc-900 hover:text-white',
						)}>
						<Icon
							size={16}
							strokeWidth={pathname.startsWith(href) ? 2.5 : 1.8}
						/>
						{label}
					</Link>
				))}
			</nav>

			{/* Logout */}
			<div className='px-3 py-4 border-t border-zinc-800'>
				<button
					onClick={handleLogout}
					className='flex items-center gap-3 w-full text-zinc-500 hover:text-white text-sm font-medium px-3 py-2.5 rounded-lg hover:bg-zinc-900 transition-all duration-150'>
					<LogOut
						size={16}
						strokeWidth={1.8}
					/>
					Log out
				</button>
			</div>
		</aside>
	);
}
