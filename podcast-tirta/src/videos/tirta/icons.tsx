// Code-drawn icons for the Tirta podcast graphics video.
// All icons are simple bold-stroke SVGs (no images, no AI art) used as visual
// metaphors per beat, following the TikTok reference grammar: one idea, one
// metaphor image, 2-4s per beat. Stroke style matches the Poppins ExtraBold
// typography: thick, round caps, geometric.

import React from "react";

type IconProps = {
	size?: number;
	color?: string;
	strokeWidth?: number;
};

function Svg({
	size = 160,
	color = "#FFFFFF",
	strokeWidth = 9,
	children,
}: IconProps & {children: React.ReactNode}) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 100 100"
			fill="none"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{children}
		</svg>
	);
}

export const IconCheck = (p: IconProps) => (
	<Svg {...p}>
		<circle cx="50" cy="50" r="44" />
		<path d="M30 52 L44 66 L72 34" />
	</Svg>
);

export const IconCheckPlain = (p: IconProps) => (
	<Svg {...p}>
		<path d="M22 54 L42 74 L80 26" />
	</Svg>
);

export const IconX = (p: IconProps) => (
	<Svg {...p}>
		<path d="M28 28 L72 72 M72 28 L28 72" />
	</Svg>
);

export const IconChair = (p: IconProps) => (
	<Svg {...p}>
		<path d="M34 10 V52 H70" />
		<path d="M34 52 V88 M70 52 V88" />
		<path d="M34 66 H70" />
	</Svg>
);

export const IconDumbbell = (p: IconProps) => (
	<Svg {...p}>
		<rect x="10" y="38" width="11" height="24" rx="3" />
		<rect x="25" y="30" width="11" height="40" rx="3" />
		<path d="M36 50 H64" />
		<rect x="64" y="30" width="11" height="40" rx="3" />
		<rect x="79" y="38" width="11" height="24" rx="3" />
	</Svg>
);

export const IconStairs = (p: IconProps) => (
	<Svg {...p}>
		<path d="M12 88 H30 V70 H48 V52 H66 V34 H88" />
		<path d="M88 34 V88" />
	</Svg>
);

export const IconRun = (p: IconProps) => (
	<Svg {...p}>
		<circle cx="68" cy="14" r="9" />
		<path d="M60 28 L48 48 L58 68" />
		<path d="M48 48 L34 58" />
		<path d="M48 48 L64 42" />
		<path d="M58 68 L72 86" />
		<path d="M58 68 L42 84" />
	</Svg>
);

export const IconStand = (p: IconProps) => (
	<Svg {...p}>
		<circle cx="50" cy="15" r="9" />
		<path d="M50 28 V58" />
		<path d="M50 38 L32 50 M50 38 L68 50" />
		<path d="M50 58 L36 88 M50 58 L64 88" />
	</Svg>
);

export const IconGauge = (p: IconProps) => (
	<Svg {...p}>
		<path d="M14 72 A36 36 0 0 1 86 72" />
		<path d="M50 72 L72 44" />
		<circle cx="50" cy="72" r="5" fill={p.color ?? "#FFFFFF"} stroke="none" />
		<path d="M50 40 V48" />
	</Svg>
);

export const IconHang = (p: IconProps) => (
	<Svg {...p}>
		<path d="M10 14 H90" />
		<path d="M50 14 V32" />
		<circle cx="50" cy="40" r="8" />
		<path d="M50 48 V72" />
		<path d="M50 56 L34 64 M50 56 L66 64" />
	</Svg>
);

export const IconPlank = (p: IconProps) => (
	<Svg {...p}>
		<circle cx="16" cy="46" r="8" />
		<path d="M26 46 H84" />
		<path d="M36 46 L44 82" />
		<path d="M84 46 L74 82" />
	</Svg>
);

export const IconWallSit = (p: IconProps) => (
	<Svg {...p}>
		<path d="M86 8 V92" />
		<circle cx="60" cy="22" r="9" />
		<path d="M62 34 V58 H40 V86" />
		<path d="M62 44 L74 56" />
	</Svg>
);

export const IconBroom = (p: IconProps) => (
	<Svg {...p}>
		<path d="M66 8 L40 56" />
		<path d="M40 56 L10 92 L30 96 L52 88 Z" />
		<path d="M32 68 L48 62" />
	</Svg>
);

export const IconBucket = (p: IconProps) => (
	<Svg {...p}>
		<path d="M30 36 H70 L64 86 H36 Z" />
		<path d="M30 36 Q50 12 70 36" />
		<path d="M38 56 H62" />
	</Svg>
);

export const IconCalendar = (p: IconProps) => (
	<Svg {...p}>
		<rect x="14" y="18" width="72" height="68" rx="6" />
		<path d="M14 36 H86 M30 10 V26 M70 10 V26" />
		<path d="M30 52 H42 M58 52 H70 M30 66 H42 M58 66 H70" />
	</Svg>
);

export const IconBattery = (p: IconProps) => (
	<Svg {...p}>
		<rect x="10" y="32" width="70" height="36" rx="6" />
		<path d="M86 44 V56" />
		<rect
			x="17"
			y="39"
			width="12"
			height="22"
			rx="2"
			fill={p.color ?? "#FFFFFF"}
			stroke="none"
		/>
	</Svg>
);

export const IconLoop = (p: IconProps) => (
	<Svg {...p}>
		<path d="M80 50 A30 30 0 1 1 50 20" />
		<path d="M50 8 L64 22 L48 28" />
	</Svg>
);
