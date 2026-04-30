import { cn } from '@/lib/utils';

interface Props {
	score: number | null;
}

export default function QualificationBadge({ score }: Props) {
	if (score === null || score === undefined) {
		return (
			<span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
				Unscored
			</span>
		);
	}

	const color =
		score >= 70
			? 'bg-green-100 text-green-800'
			: score >= 40
			? 'bg-yellow-100 text-yellow-800'
			: 'bg-red-100 text-red-800';

	return (
		<span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', color)}>
			{score}/100
		</span>
	);
}
