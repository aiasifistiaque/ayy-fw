import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import StoreProvider from '@/store/StoreProvider';
import { Toaster } from 'sonner';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
	title: 'ayywith ai',
	description: 'AI-powered lead generation and outreach platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html
			lang='en'
			className='h-full'>
			<body className={`${geist.className} min-h-full bg-white`}>
				<StoreProvider>
					{children}
					<Toaster
						position='top-right'
						richColors
					/>
				</StoreProvider>
			</body>
		</html>
	);
}
