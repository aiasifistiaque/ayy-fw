'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
	LayoutDashboard,
	Search,
	List,
	LogOut,
	Menu,
	X,
	Settings,
	User,
	ChevronDown,
} from 'lucide-react';
import { logout } from '@/store/slices/authSlice';
import type { RootState } from '@/store';

const links = [
	{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
	{ href: '/generate', label: 'Generate Leads', icon: Search },
	{ href: '/leads', label: 'All Leads', icon: List },
];

function decodeToken(token: string | null): { name?: string; email?: string } {
	if (!token) return {};
	try {
		const raw = token.replace(/^Bearer\s+/i, '');
		const payload = raw.split('.')[1];
		return JSON.parse(atob(payload));
	} catch {
		return {};
	}
}

function SidebarContent({
	onNav,
	onLogoutRequest,
}: {
	onNav?: () => void;
	onLogoutRequest: () => void;
}) {
	const pathname = usePathname();

	return (
		<>
			{/* Brand */}
			<div className='px-6 py-6 border-b border-zinc-800 shrink-0'>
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
						onClick={onNav}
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
			<div className='px-3 py-4 border-t border-zinc-800 shrink-0'>
				<button
					onClick={onLogoutRequest}
					className='flex items-center gap-3 w-full text-zinc-500 hover:text-white text-sm font-medium px-3 py-2.5 rounded-lg hover:bg-zinc-900 transition-all duration-150'>
					<LogOut
						size={16}
						strokeWidth={1.8}
					/>
					Log out
				</button>
			</div>
		</>
	);
}

function LogoutConfirmDialog({
	onConfirm,
	onCancel,
}: {
	onConfirm: () => void;
	onCancel: () => void;
}) {
	return (
		<div className='fixed inset-0 z-100 flex items-center justify-center'>
			{/* Backdrop */}
			<div
				className='absolute inset-0 bg-black/50 backdrop-blur-sm'
				onClick={onCancel}
			/>
			{/* Dialog */}
			<div className='relative bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 w-full max-w-sm mx-4'>
				<div className='flex items-center justify-center w-12 h-12 rounded-full bg-zinc-100 mx-auto mb-4'>
					<LogOut
						size={22}
						className='text-zinc-700'
					/>
				</div>
				<h2 className='text-center text-lg font-semibold text-zinc-900 mb-1'>Log out?</h2>
				<p className='text-center text-sm text-zinc-500 mb-6'>
					Are you sure you want to log out of your account?
				</p>
				<div className='flex gap-3'>
					<button
						onClick={onCancel}
						className='flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors'>
						Cancel
					</button>
					<button
						onClick={onConfirm}
						className='flex-1 px-4 py-2.5 rounded-xl bg-black text-white text-sm font-medium hover:bg-zinc-800 transition-colors'>
						Log out
					</button>
				</div>
			</div>
		</div>
	);
}

export default function AppShell({ children }: { children: React.ReactNode }) {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);

	const pathname = usePathname();
	const dispatch = useDispatch();
	const router = useRouter();
	const token = useSelector((state: RootState) => state.auth.token);
	const userInfo = decodeToken(token);

	const pageTitle = links.find(l => pathname.startsWith(l.href))?.label ?? 'ayywith ai';

	const handleLogout = () => {
		dispatch(logout());
		router.replace('/login');
	};

	// Close dropdown when clicking outside
	useEffect(() => {
		function handleClickOutside(e: MouseEvent) {
			if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
				setDropdownOpen(false);
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const initials = userInfo.name
		? userInfo.name
				.split(' ')
				.map((w: string) => w[0])
				.join('')
				.toUpperCase()
				.slice(0, 2)
		: 'U';

	return (
		<div className='flex h-screen overflow-hidden bg-white'>
			{/* ── Desktop sidebar ─────────────────────────────── */}
			<aside className='hidden md:flex w-64 bg-black text-white flex-col h-screen sticky top-0 shrink-0 border-r border-zinc-800'>
				<SidebarContent onLogoutRequest={() => setShowLogoutConfirm(true)} />
			</aside>

			{/* ── Mobile drawer backdrop ──────────────────────── */}
			{drawerOpen && (
				<div
					className='fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden'
					onClick={() => setDrawerOpen(false)}
				/>
			)}

			{/* ── Mobile drawer ───────────────────────────────── */}
			<aside
				className={cn(
					'fixed left-0 top-0 z-50 h-screen w-72 bg-black text-white flex flex-col transition-transform duration-300 ease-in-out md:hidden',
					drawerOpen ? 'translate-x-0' : '-translate-x-full',
				)}>
				<div className='flex items-center justify-end px-4 pt-4 pb-2 shrink-0'>
					<button
						onClick={() => setDrawerOpen(false)}
						className='p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors'>
						<X size={18} />
					</button>
				</div>
				<SidebarContent
					onNav={() => setDrawerOpen(false)}
					onLogoutRequest={() => {
						setDrawerOpen(false);
						setShowLogoutConfirm(true);
					}}
				/>
			</aside>

			{/* ── Right side: navbar + scrollable content ─────── */}
			<div className='flex-1 flex flex-col h-screen overflow-hidden min-w-0'>
				{/* ── Desktop top navbar ──────────────────────── */}
				<header className='hidden md:flex items-center justify-between px-6 py-0 h-14 bg-white border-b border-zinc-100 shrink-0'>
					<span className='text-sm font-semibold text-zinc-800'>{pageTitle}</span>

					{/* Profile button + dropdown */}
					<div
						className='relative'
						ref={dropdownRef}>
						<button
							onClick={() => setDropdownOpen(o => !o)}
							className='flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-zinc-50 border border-zinc-200 transition-colors'>
							{/* Avatar */}
							<span className='flex items-center justify-center w-7 h-7 rounded-full bg-black text-white text-xs font-bold shrink-0'>
								{initials}
							</span>
							<span className='text-sm font-medium text-zinc-800 max-w-30 truncate'>
								{userInfo.name ?? 'Profile'}
							</span>
							<ChevronDown
								size={14}
								className={cn(
									'text-zinc-400 transition-transform duration-200',
									dropdownOpen && 'rotate-180',
								)}
							/>
						</button>

						{/* Dropdown */}
						{dropdownOpen && (
							<div className='absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-zinc-200 py-1 z-50'>
								{/* Name / View Profile */}
								<Link
									href='/profile'
									onClick={() => setDropdownOpen(false)}
									className='flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 transition-colors'>
									<div className='flex items-center justify-center w-8 h-8 rounded-full bg-zinc-100 shrink-0'>
										<User
											size={15}
											className='text-zinc-600'
										/>
									</div>
									<div className='min-w-0'>
										<p className='text-sm font-semibold text-zinc-900 truncate'>
											{userInfo.name ?? 'My Profile'}
										</p>
										<p className='text-xs text-zinc-400 truncate'>{userInfo.email ?? ''}</p>
									</div>
								</Link>

								<div className='h-px bg-zinc-100 my-1' />

								{/* Settings */}
								<Link
									href='/settings'
									onClick={() => setDropdownOpen(false)}
									className='flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors'>
									<Settings
										size={15}
										className='text-zinc-400'
									/>
									Settings
								</Link>

								{/* Log out */}
								<button
									onClick={() => {
										setDropdownOpen(false);
										setShowLogoutConfirm(true);
									}}
									className='flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors'>
									<LogOut
										size={15}
										className='text-red-400'
									/>
									Log out
								</button>
							</div>
						)}
					</div>
				</header>

				{/* ── Mobile top navbar ───────────────────────── */}
				<header className='md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shrink-0'>
					<h1 className='text-base font-bold tracking-tight'>
						ayywith<span className='text-zinc-400'> ai</span>
					</h1>
					<div className='flex items-center gap-3'>
						<span className='text-sm text-gray-500 font-medium'>{pageTitle}</span>
						<button
							onClick={() => setDrawerOpen(true)}
							className='p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700'>
							<Menu size={20} />
						</button>
					</div>
				</header>

				{/* Page content */}
				<main className='flex-1 overflow-y-auto'>{children}</main>
			</div>

			{/* ── Logout confirmation ──────────────────────────── */}
			{showLogoutConfirm && (
				<LogoutConfirmDialog
					onConfirm={handleLogout}
					onCancel={() => setShowLogoutConfirm(false)}
				/>
			)}
		</div>
	);
}
