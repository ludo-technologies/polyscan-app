import { GRADE_TONE, type Grade, TONE_COLOR } from "@/lib/dashboard/grades";

const SIZE_CLASS = {
	sm: "size-7 rounded-md text-sm",
	lg: "size-12 rounded-xl text-2xl",
} as const;

export default function GradeBadge({
	grade,
	size = "sm",
}: {
	grade: Grade;
	size?: keyof typeof SIZE_CLASS;
}) {
	const color = TONE_COLOR[GRADE_TONE[grade]];
	return (
		<span
			className={`inline-flex items-center justify-center font-bold text-white ${SIZE_CLASS[size]}`}
			style={{ backgroundColor: color }}
		>
			{grade}
		</span>
	);
}
