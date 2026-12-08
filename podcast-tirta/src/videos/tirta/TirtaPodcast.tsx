// TirtaPodcast - Remotion graphics video from the dr. Tirta "Sehat Belum
// Tentu Bugar" podcast clip (TEST ONLY: audio milik Deddy Corbuzier + dr. Tirta).
//
// EDITING GRAMMAR (6 TikTok references, REFERENCES_TIKTOK.md):
// - One idea = one beat; visual changes every 2-3s; ~28 beats for 57.5s.
// - Hook 0-3s: biggest keyword on frame 1 (SEHAT vs BUGAR).
// - Keywords pop/scale 0.15-0.25s EXACTLY at the spoken frame (Whisper
//   timings from captions.ts, never guessed); keywords 2-3x connector words;
//   white + ONE consistent accent (gold #FBBF24).
// - Black full-screen cards for questions + punchlines ("Bedanya?", "Bugar?",
//   "Sehat enggak?", "Itu enggak bugar?", "Enggak bugar.").
// - Punch-in scale 100% -> 108-115% on key phrases.
// - Test names as GIANT text (no charts anywhere in the references).
// - Red stamp "BUKAN OLAHRAGA" on the myth beat.
// - All visuals from code (icons.tsx); no footage, no AI images, no film clips.
// - Speaker chips stay: dr. TIRTA teal / DEDDY amber (identity, not accent).
// - No music bed; SFX are baked into final_mix.wav (pops at segment starts,
//   thud at the stamp 46.60, ding at the close 55.00).
// - Zero em dash in any on-screen text.

import React from "react";
import {
	AbsoluteFill,
	Audio,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from "remotion";
import {useAudioData, visualizeAudio} from "@remotion/media-utils";
import {CAPTIONS, type CapSegment} from "./captions";
import {
	IconBattery,
	IconBroom,
	IconBucket,
	IconCalendar,
	IconChair,
	IconCheck,
	IconDumbbell,
	IconGauge,
	IconHang,
	IconLoop,
	IconPlank,
	IconRun,
	IconStairs,
	IconStand,
	IconWallSit,
} from "./icons";

const CARD = "#16283C";
const TIRTA = "#2DD4BF";
const DEDDY = "#FBBF24";
const GOLD = "#FBBF24";
const RED = "#EF4444";
const GREEN = "#22C55E";
const WHITE = "#FFFFFF";
const MUTED = "#9FB3C8";
const BLACK = "#000000";

const FONT = "'Poppins', sans-serif";

// ---------------------------------------------------------------- helpers

function speakerAt(t: number): "TIRTA" | "DEDDY" | null {
	for (const s of CAPTIONS) {
		if (t >= s.start && t <= s.end) return s.speaker;
	}
	return null;
}

// Snappy pop: settles in ~8-10 frames (0.25-0.33s) with a small overshoot.
function popValue(frame: number, startSec: number, fps: number) {
	return spring({
		frame: Math.max(0, frame - Math.round(startSec * fps)),
		fps,
		config: {damping: 11, mass: 0.6},
	});
}

function Word({
	text,
	start,
	size,
	color,
	marginRight = 18,
}: {
	text: string;
	start: number;
	size: number;
	color: string;
	marginRight?: number;
}) {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = popValue(frame, start, fps);
	const opacity = interpolate(p, [0, 0.3], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	return (
		<span
			style={{
				display: "inline-block",
				fontFamily: FONT,
				fontWeight: 800,
				fontSize: size,
				lineHeight: 1.08,
				color,
				opacity,
				whiteSpace: "nowrap",
				transform: `scale(${Math.max(0.05, 0.4 + 0.6 * p)})`,
				transformOrigin: "center bottom",
				marginRight,
			}}
		>
			{text}
		</span>
	);
}

// A whole row/card that pops in at `start` (checklist rows, test chips).
function Row({
	start,
	children,
	gap = 24,
}: {
	start: number;
	children: React.ReactNode;
	gap?: number;
}) {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = popValue(frame, start, fps);
	const opacity = interpolate(p, [0, 0.3], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				gap,
				opacity,
				transform: `scale(${Math.max(0.05, 0.5 + 0.5 * p)})`,
			}}
		>
			{children}
		</div>
	);
}

// Main beat area: y 200-1500, content vertically centered.
function BeatZone({
	children,
	punchAt,
	punchScale = 1.08,
}: {
	children: React.ReactNode;
	punchAt?: number;
	punchScale?: number;
}) {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const punch =
		punchAt !== undefined
			? interpolate(
					frame,
					[Math.round(punchAt * fps), Math.round(punchAt * fps) + 8],
					[1, punchScale],
					{extrapolateLeft: "clamp", extrapolateRight: "clamp"},
				)
			: 1;
	return (
		<div
			style={{
				position: "absolute",
				left: 80,
				right: 80,
				top: 200,
				height: 1300,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				textAlign: "center",
				transform: `scale(${punch})`,
			}}
		>
			{children}
		</div>
	);
}

function BlackCard({children}: {children: React.ReactNode}) {
	return (
		<AbsoluteFill
			style={{
				backgroundColor: BLACK,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				textAlign: "center",
				padding: "0 80px",
			}}
		>
			{children}
		</AbsoluteFill>
	);
}

// ---------------------------------------------------------------- chrome

function Waveform() {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const audioData = useAudioData(staticFile("audio/final_mix.wav"));
	if (!audioData) return null;
	const bars = visualizeAudio({
		fps,
		frame,
		audioData,
		numberOfSamples: 64,
	});
	const sp = speakerAt(frame / fps);
	const color = sp === "DEDDY" ? DEDDY : TIRTA;
	return (
		<div
			style={{
				position: "absolute",
				left: 80,
				right: 80,
				bottom: 150,
				height: 120,
				display: "flex",
				alignItems: "flex-end",
				gap: 6,
			}}
		>
			{bars.map((v, i) => {
				// visualizeAudio returns FFT magnitudes (~0.01-0.06 for speech);
				// sqrt scaling spreads them across the 120px band.
				const h = Math.max(8, Math.sqrt(Math.max(0, v)) * 400);
				return (
					<div
						key={i}
						style={{
							flex: 1,
							height: Math.min(120, h),
							backgroundColor: color,
							borderRadius: 4,
							opacity: 0.55 + Math.min(0.45, Math.sqrt(Math.max(0, v)) * 1.2),
						}}
					/>
				);
			})}
		</div>
	);
}

function SpeakerChip() {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sp = speakerAt(frame / fps);
	if (!sp) return null;
	const color = sp === "DEDDY" ? DEDDY : TIRTA;
	const label = sp === "DEDDY" ? "DEDDY" : "dr. TIRTA";
	return (
		<div
			style={{
				position: "absolute",
				top: 90,
				left: 80,
				backgroundColor: color,
				color: "#0D1B2A",
				fontFamily: FONT,
				fontWeight: 800,
				fontSize: 36,
				padding: "14px 30px",
				borderRadius: 999,
				letterSpacing: 2,
			}}
		>
			{label}
		</div>
	);
}

// ---------------------------------------------------------------- beats

// seg 0 (0.00-1.58): HOOK - biggest keyword on frame 1.
function HookBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone punchAt={0} punchScale={1.06}>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 6}}>
				<Word text={w[0].text.toUpperCase()} start={w[0].start} size={190} color={WHITE} marginRight={0} />
				<Word text={w[1].text} start={w[1].start} size={48} color={MUTED} marginRight={0} />
				<Word text={w[2].text.toUpperCase()} start={w[2].start} size={190} color={GOLD} marginRight={0} />
				<Word text={w[3].text} start={w[3].start} size={48} color={MUTED} marginRight={0} />
				<Word text="≠" start={w[4].start} size={190} color={GOLD} marginRight={0} />
			</div>
		</BeatZone>
	);
}

// seg 1, 3, 9, 12: black question cards. `lines` = word-index groups.
function QuestionBeat({
	seg,
	lines,
}: {
	seg: CapSegment;
	lines: {idxs: number[]; size: number; color: string}[];
}) {
	return (
		<BlackCard>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 10}}>
				{lines.map((ln, li) => (
					<div key={li}>
						{ln.idxs.map((wi) => (
							<Word
								key={wi}
								text={seg.words[wi].text.toUpperCase()}
								start={seg.words[wi].start}
								size={ln.size}
								color={ln.color}
							/>
						))}
					</div>
				))}
			</div>
		</BlackCard>
	);
}

// seg 2 (2.14-6.58): SEHAT checklist - rows pop as spoken, big SEHAT close.
function ChecklistBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div
				style={{
					backgroundColor: CARD,
					borderRadius: 28,
					padding: "40px 48px",
					width: "100%",
					display: "flex",
					flexDirection: "column",
					gap: 24,
				}}
			>
				<div style={{textAlign: "left"}}>
					{w.slice(0, 5).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={54} color={MUTED} />
					))}
				</div>
				<Row start={w[5].start}>
					<IconCheck size={64} color={TIRTA} />
					<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: WHITE, whiteSpace: "nowrap"}}>
						bisa duduk
					</span>
				</Row>
				<Row start={w[7].start}>
					<IconCheck size={64} color={TIRTA} />
					<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: WHITE, whiteSpace: "nowrap"}}>
						bisa melek, bangun
					</span>
				</Row>
				<Row start={w[10].start}>
					<IconCheck size={64} color={TIRTA} />
					<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: WHITE, whiteSpace: "nowrap"}}>
						tensi normal
					</span>
				</Row>
				<Row start={w[13].start}>
					<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 120, color: GOLD}}>
						SEHAT
					</span>
					<IconCheck size={96} color={GREEN} />
				</Row>
			</div>
		</BeatZone>
	);
}

// seg 4 (7.08-11.42): BUGAR definition - giant word + runner + punch-in.
function DefinitionBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone punchAt={9.04} punchScale={1.1}>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
				<Word text="BUGAR" start={w[0].start} size={210} color={GOLD} marginRight={0} />
				<Row start={w[0].start}>
					<IconRun size={190} color={GOLD} />
				</Row>
				<div>
					{w.slice(1, 6).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={58} color={WHITE} />
					))}
				</div>
				<div>
					<Word text={w[6].text} start={w[6].start} size={120} color={GOLD} />
					<Word text={w[7].text} start={w[7].start} size={120} color={GOLD} />
				</div>
				<div>
					{w.slice(8).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={56} color={MUTED} />
					))}
				</div>
			</div>
		</BeatZone>
	);
}

// seg 5 (11.56-14.02): setup - TENSI NORMAL check, "tapi sulit buat duduk."
function SetupBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 30}}>
				<Row start={w[2].start}>
					<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 128, color: WHITE}}>
						TENSI NORMAL
					</span>
					<IconCheck size={96} color={GREEN} />
				</Row>
				<div>
					{w.slice(4).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={64} color={WHITE} />
					))}
				</div>
			</div>
		</BeatZone>
	);
}

// seg 6, 7, 8: symptom cards - icon + phrase, keyword giant gold.
function SymptomBeat({
	seg,
	icon,
	bigIdx,
	bigSize = 168,
}: {
	seg: CapSegment;
	icon: React.ReactNode;
	bigIdx: number[];
	bigSize?: number;
}) {
	return (
		<BeatZone punchAt={seg.words[bigIdx[0]].start} punchScale={1.1}>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 28}}>
				<Row start={seg.start}>{icon}</Row>
				<div>
					{seg.words.map((word, i) =>
						bigIdx.includes(i) ? (
							<Word key={i} text={word.text.toUpperCase()} start={word.start} size={bigSize} color={GOLD} />
						) : (
							<Word key={i} text={word.text} start={word.start} size={84} color={WHITE} />
						),
					)}
				</div>
			</div>
		</BeatZone>
	);
}

// seg 10 (19.64-21.06): "Sehat dia, dia bisa berdiri kok."
function AnswerBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 28}}>
				<Row start={w[0].start}>
					<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 150, color: WHITE}}>
						SEHAT DIA
					</span>
					<IconCheck size={96} color={GREEN} />
				</Row>
				<Row start={w[2].start}>
					<IconStand size={170} color={TIRTA} />
				</Row>
				<div>
					{w.slice(2).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={60} color={MUTED} />
					))}
				</div>
			</div>
		</BeatZone>
	);
}

// seg 11 (21.38-22.26): "Tapi naik tangga dikit," - stairs return, small.
function SymptomMiniBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 28}}>
				<Row start={seg.start}>
					<IconStairs size={150} color={GOLD} />
				</Row>
				<div>
					<Word text={w[0].text} start={w[0].start} size={84} color={MUTED} />
					<Word text={w[1].text} start={w[1].start} size={84} color={WHITE} />
					<Word text={w[2].text} start={w[2].start} size={110} color={GOLD} />
					<Word text={w[3].text} start={w[3].start} size={84} color={WHITE} />
				</div>
			</div>
		</BeatZone>
	);
}

// seg 13 (24.52-25.22): black punchline - ENGGAK BUGAR with a red X on BUGAR.
function PunchlineBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const xIn = interpolate(
		frame,
		[Math.round(w[1].start * fps), Math.round(w[1].start * fps) + 6],
		[0, 1],
		{extrapolateLeft: "clamp", extrapolateRight: "clamp"},
	);
	return (
		<BlackCard>
			<Word text={w[0].text.toUpperCase()} start={w[0].start} size={170} color={WHITE} marginRight={0} />
			<div style={{position: "relative", marginTop: 10}}>
				<Word text={w[1].text.toUpperCase()} start={w[1].start} size={210} color={GOLD} marginRight={0} />
				<div
					style={{
						position: "absolute",
						left: "-4%",
						right: "-4%",
						top: "46%",
						height: 18,
						backgroundColor: RED,
						borderRadius: 9,
						transform: `rotate(-10deg) scaleX(${xIn})`,
						transformOrigin: "center",
					}}
				/>
				<div
					style={{
						position: "absolute",
						left: "-4%",
						right: "-4%",
						top: "46%",
						height: 18,
						backgroundColor: RED,
						borderRadius: 9,
						transform: `rotate(10deg) scaleX(${xIn})`,
						transformOrigin: "center",
					}}
				/>
			</div>
		</BlackCard>
	);
}

// seg 14-19 (25.32-38.52): the 4 fitness tests - giant name + icon + progress.
const TESTS = [
	{name: ["GRIP", "STRENGTH"], seg: 15, short: "GRIP", icon: <IconGauge size={190} color={GOLD} />, nameStart: 28.5},
	{name: ["DEAD", "HANG"], seg: 16, short: "HANG", icon: <IconHang size={190} color={GOLD} />, nameStart: 30.36},
	{name: ["PLANK"], seg: 17, short: "PLANK", icon: <IconPlank size={190} color={GOLD} />, nameStart: 32.42},
	{name: ["WALL", "SIT"], seg: 18, short: "SIT", icon: <IconWallSit size={190} color={GOLD} />, nameStart: 34.78},
];

function TestChips({segIdx}: {segIdx: number}) {
	return (
		<div style={{display: "flex", gap: 18, marginTop: 44}}>
			{TESTS.map((test, i) => {
				const done = segIdx > test.seg;
				const active = segIdx === test.seg;
				return (
					<div
						key={i}
						style={{
							backgroundColor: active ? GOLD : done ? TIRTA : CARD,
							color: active || done ? "#0D1B2A" : MUTED,
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: 40,
							padding: "16px 26px",
							borderRadius: 999,
							letterSpacing: 1,
							transform: active ? "scale(1.12)" : "scale(1)",
						}}
					>
						{done ? "✓ " : ""}
						{i + 1} {test.short}
					</div>
				);
			})}
		</div>
	);
}

function TestsBeat({segIdx, seg}: {segIdx: number; seg: CapSegment}) {
	const w = seg.words;
	if (segIdx === 14) {
		return (
			<BeatZone>
				<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
					<div>
						{w.slice(0, 6).map((word, i) => (
							<Word key={i} text={word.text} start={word.start} size={56} color={MUTED} />
						))}
					</div>
					<Word text="TES" start={w[6].start} size={150} color={GOLD} />
					<Word text="KEBUGARAN" start={w[7].start} size={150} color={GOLD} />
					<TestChips segIdx={segIdx} />
				</div>
			</BeatZone>
		);
	}
	if (segIdx === 19) {
		return (
			<BeatZone>
				<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
					<TestChips segIdx={segIdx} />
					<div style={{marginTop: 20}}>
						{w.map((word, i) => (
							<Word key={i} text={word.text} start={word.start} size={64} color={WHITE} />
						))}
					</div>
				</div>
			</BeatZone>
		);
	}
	const test = TESTS.find((t) => t.seg === segIdx);
	if (!test) return null;
	const nameSize = test.name.length === 1 ? 230 : 150;
	return (
		<BeatZone punchAt={test.nameStart} punchScale={1.1}>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 24}}>
				<Row start={test.nameStart}>{test.icon}</Row>
				<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 4}}>
					{test.name.map((line, i) => (
						<Word
							key={i}
							text={line}
							start={test.nameStart}
							size={nameSize}
							color={GOLD}
							marginRight={0}
						/>
					))}
				</div>
				<TestChips segIdx={segIdx} />
			</div>
		</BeatZone>
	);
}

// seg 20 (38.84-42.70): quote setup - "KATA BAPAK-BAPAK & IBU-IBU".
function QuoteSetupBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 22}}>
				<span style={{fontFamily: FONT, fontWeight: 800, fontSize: 220, lineHeight: 0.6, color: GOLD}}>
					&ldquo;
				</span>
				<div>
					{w.slice(0, 3).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={56} color={MUTED} />
					))}
				</div>
				<Word text="BAPAK-BAPAK" start={w[3].start} size={118} color={GOLD} marginRight={0} />
				<div>
					<Word text="&" start={w[4].start} size={118} color={WHITE} />
					<Word text="IBU-IBU" start={w[5].start} size={118} color={GOLD} />
				</div>
				<div>
					{w.slice(6).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={56} color={MUTED} />
					))}
				</div>
			</div>
		</BeatZone>
	);
}

// seg 21-22 (42.70-47.82): the quote card + red BUKAN OLAHRAGA stamp at 46.44.
function QuoteStampBeat({segIdx, seg}: {segIdx: number; seg: CapSegment}) {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const stampAt = 46.44;
	const stampFrame = Math.round(stampAt * fps);
	const f = frame - stampFrame;
	const stampP = spring({frame: Math.max(0, f), fps, config: {damping: 9, mass: 0.8}});
	const stampScale = 2.4 - 1.4 * stampP;
	const shake = f > 6 ? Math.sin(f * 1.2) * 1.5 * Math.exp(-(f - 6) / 10) : 0;
	const strike = interpolate(frame, [stampFrame, stampFrame + 8], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	// When the stamp lands, the quote behind dims so the stamp stays readable.
	const dim = interpolate(frame, [stampFrame, stampFrame + 6], [1, 0.22], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	const quote = CAPTIONS[21];
	const qw = quote.words;
	const seg22 = CAPTIONS[22];
	return (
		<BeatZone>
			<div
				style={{
					position: "relative",
					backgroundColor: CARD,
					borderRadius: 28,
					padding: "40px 48px",
					width: "100%",
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					gap: 22,
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 22,
						opacity: dim,
					}}
				>
				<Row start={quote.start}>
					<IconBroom size={110} color={GOLD} />
					<IconBucket size={110} color={GOLD} />
				</Row>
				<div>
					<Word text={qw[0].text} start={qw[0].start} size={88} color={WHITE} />
					<Word text={qw[1].text} start={qw[1].start} size={88} color={GOLD} />
					<Word text={qw[2].text} start={qw[2].start} size={88} color={GOLD} />
				</div>
				<div style={{position: "relative"}}>
					<Word text={qw[3].text.toUpperCase()} start={qw[3].start} size={88} color={WHITE} />
					<Word text={qw[4].text.toUpperCase()} start={qw[4].start} size={118} color={GOLD} />
					<Word text={qw[5].text.toUpperCase()} start={qw[5].start} size={118} color={GOLD} />
					{t >= stampAt && (
						<div
							style={{
								position: "absolute",
								left: "-2%",
								right: "-2%",
								top: "52%",
								height: 14,
								backgroundColor: RED,
								borderRadius: 7,
								transform: `rotate(-4deg) scaleX(${strike})`,
								transformOrigin: "center",
							}}
						/>
					)}
				</div>
				</div>
				{t >= stampAt && (
					<div
						style={{
							position: "absolute",
							left: 0,
							right: 0,
							top: "30%",
							display: "flex",
							justifyContent: "center",
							transform: `rotate(${-8 + shake}deg) scale(${Math.max(0.05, stampScale)})`,
							zIndex: 5,
						}}
					>
						<div
							style={{
								border: `10px solid ${RED}`,
								borderRadius: 20,
								padding: "18px 40px",
								color: RED,
								fontFamily: FONT,
								fontWeight: 800,
								fontSize: 96,
								lineHeight: 1.05,
								letterSpacing: 2,
								backgroundColor: "rgba(13,27,42,0.88)",
								textAlign: "center",
							}}
						>
							BUKAN
							<br />
							OLAHRAGA
						</div>
					</div>
				)}
			</div>
			{segIdx === 22 && (
				<div style={{marginTop: 40}}>
					{seg22.words.map((word, i) => (
						<Word
							key={i}
							text={word.text}
							start={word.start}
							size={56}
							color={i === 0 ? GOLD : WHITE}
						/>
					))}
				</div>
			)}
			{segIdx === 21 && <div style={{height: 56}} />}
		</BeatZone>
	);
}

// seg 23 (47.84-49.16): "Itu kegiatan sehari-hari."
function DailyBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
				<Row start={seg.start}>
					<IconCalendar size={180} color={GOLD} />
				</Row>
				<Word text={w[0].text} start={w[0].start} size={64} color={MUTED} marginRight={0} />
				<Word text={w[1].text.toUpperCase()} start={w[1].start} size={130} color={WHITE} marginRight={0} />
				<Word text={w[2].text.toUpperCase()} start={w[2].start} size={160} color={GOLD} marginRight={0} />
			</div>
		</BeatZone>
	);
}

// seg 24 (49.26-49.70): Deddy "Betul."
function BetulBeat({seg}: {seg: CapSegment}) {
	return (
		<BeatZone>
			<Word text={seg.words[0].text.toUpperCase()} start={seg.words[0].start} size={230} color={DEDDY} marginRight={0} />
		</BeatZone>
	);
}

// seg 25 (50.10-51.62): "Karena tidak ada power yang digunakan."
function PowerBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone punchAt={w[3].start} punchScale={1.1}>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
				<Row start={seg.start}>
					<IconBattery size={200} color={RED} />
				</Row>
				<div>
					<Word text={w[0].text} start={w[0].start} size={56} color={MUTED} />
					<Word text={w[1].text.toUpperCase()} start={w[1].start} size={110} color={WHITE} />
					<Word text={w[2].text.toUpperCase()} start={w[2].start} size={110} color={WHITE} />
				</div>
				<Word text={w[3].text.toUpperCase()} start={w[3].start} size={200} color={GOLD} marginRight={0} />
				<div>
					{w.slice(4).map((word, i) => (
						<Word key={i} text={word.text} start={word.start} size={56} color={MUTED} />
					))}
				</div>
			</div>
		</BeatZone>
	);
}

// seg 26 (51.84-54.48): "Karena terus-menerus dilakukan, jadi rutinitas ya."
function LoopBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone punchAt={w[4].start} punchScale={1.1}>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
				<Row start={seg.start}>
					<IconLoop size={180} color={GOLD} />
				</Row>
				<div>
					<Word text={w[0].text} start={w[0].start} size={56} color={MUTED} />
					<Word text={w[1].text.toUpperCase()} start={w[1].start} size={104} color={WHITE} />
				</div>
				<div>
					<Word text={w[2].text} start={w[2].start} size={60} color={WHITE} />
					<Word text={w[3].text} start={w[3].start} size={60} color={WHITE} />
				</div>
				<Word text={w[4].text.toUpperCase()} start={w[4].start} size={175} color={GOLD} marginRight={0} />
				<Word text={w[5].text} start={w[5].start} size={60} color={MUTED} marginRight={0} />
			</div>
		</BeatZone>
	);
}

// seg 27 + hold to 57.5: "Betul sekali." closing card.
function ClosingBeat({seg}: {seg: CapSegment}) {
	const w = seg.words;
	return (
		<BeatZone>
			<div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 30}}>
				<Row start={w[1].start}>
					<IconCheck size={150} color={GREEN} />
				</Row>
				<Word text={w[0].text.toUpperCase()} start={w[0].start} size={150} color={WHITE} marginRight={0} />
				<Word text={w[1].text.toUpperCase()} start={w[1].start} size={200} color={GOLD} marginRight={0} />
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: MUTED, letterSpacing: 3, marginTop: 20}}>
					dr. TIRTA x DEDDY CORBUZIER
				</div>
			</div>
		</BeatZone>
	);
}

// ---------------------------------------------------------------- main

function renderBeat(segIdx: number, seg: CapSegment | null) {
	if (!seg) return null;
	switch (segIdx) {
		case 0:
			return <HookBeat seg={seg} />;
		case 1:
			return <QuestionBeat seg={seg} lines={[{idxs: [0], size: 210, color: GOLD}]} />;
		case 2:
			return <ChecklistBeat seg={seg} />;
		case 3:
			return <QuestionBeat seg={seg} lines={[{idxs: [0], size: 230, color: GOLD}]} />;
		case 4:
			return <DefinitionBeat seg={seg} />;
		case 5:
			return <SetupBeat seg={seg} />;
		case 6:
			return <SymptomBeat seg={seg} icon={<IconChair size={200} color={GOLD} />} bigIdx={[2]} />;
		case 7:
			return <SymptomBeat seg={seg} icon={<IconDumbbell size={200} color={GOLD} />} bigIdx={[3]} />;
		case 8:
			return <SymptomBeat seg={seg} icon={<IconStairs size={200} color={GOLD} />} bigIdx={[2]} bigSize={104} />;
		case 9:
			return (
				<QuestionBeat
					seg={seg}
					lines={[
						{idxs: [0], size: 150, color: WHITE},
						{idxs: [1], size: 210, color: GOLD},
					]}
				/>
			);
		case 10:
			return <AnswerBeat seg={seg} />;
		case 11:
			return <SymptomMiniBeat seg={seg} />;
		case 12:
			return (
				<QuestionBeat
					seg={seg}
					lines={[
						{idxs: [0], size: 100, color: WHITE},
						{idxs: [1, 2], size: 160, color: GOLD},
					]}
				/>
			);
		case 13:
			return <PunchlineBeat seg={seg} />;
		case 14:
		case 15:
		case 16:
		case 17:
		case 18:
		case 19:
			return <TestsBeat segIdx={segIdx} seg={seg} />;
		case 20:
			return <QuoteSetupBeat seg={seg} />;
		case 21:
		case 22:
			return <QuoteStampBeat segIdx={segIdx} seg={seg} />;
		case 23:
			return <DailyBeat seg={seg} />;
		case 24:
			return <BetulBeat seg={seg} />;
		case 25:
			return <PowerBeat seg={seg} />;
		case 26:
			return <LoopBeat seg={seg} />;
		case 27:
			return <ClosingBeat seg={seg} />;
		default:
			return null;
	}
}

const BLACK_BEATS = new Set([1, 3, 9, 12, 13]);

export const TirtaPodcast: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	// Last segment whose start is <= t (holds through speech gaps; the closing
	// card holds from 55.42 to 57.5).
	let segIdx = -1;
	for (let i = 0; i < CAPTIONS.length; i++) {
		if (t >= CAPTIONS[i].start) segIdx = i;
		else break;
	}
	const seg = segIdx >= 0 ? CAPTIONS[segIdx] : null;
	const isBlack = BLACK_BEATS.has(segIdx);
	return (
		<AbsoluteFill
			style={{
				background: "radial-gradient(1200px 800px at 50% 30%, #12263E 0%, #0D1B2A 60%)",
				fontFamily: FONT,
			}}
		>
			<Audio src={staticFile("audio/final_mix.wav")} />
			{renderBeat(segIdx, seg)}
			<SpeakerChip />
			{!isBlack && <Waveform />}
			{!isBlack && (
				<div
					style={{
						position: "absolute",
						bottom: 48,
						left: 0,
						right: 0,
						textAlign: "center",
						fontSize: 28,
						color: MUTED,
						letterSpacing: 3,
					}}
				>
					CLOSE THE DOOR • TEST ONLY
				</div>
			)}
		</AbsoluteFill>
	);
};
