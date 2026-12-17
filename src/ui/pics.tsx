import type { ReactElement, SVGProps } from 'react';
import { Cow } from '../ToddlerArt';

/**
 * Outlined illustrations for every picture used in the activities. Same style as ToddlerArt:
 * 120x120 box, 5px dark outline, round joins, flat bright fills. Keyed by the emoji they replace.
 */
const O = '#27415A';
const S = { stroke: O, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const SKIN = '#FFD0A6';
type P = SVGProps<SVGElement>;

const eye = (x: number, y: number, r = 5.5) => (
  <g key={`${x},${y}`}><circle cx={x} cy={y} r={r} fill={O} /><circle cx={x + r * 0.3} cy={y - r * 0.35} r={r * 0.38} fill="#fff" /></g>
);
const eyes = (y = 52, dx = 17, r = 5.5) => <>{eye(60 - dx, y, r)}{eye(60 + dx, y, r)}</>;
const smile = (y = 80, w = 9) => <path d={`M${60 - w} ${y}q${w} ${w} ${w * 2} 0`} fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />;
const cheeks = (y = 70, dx = 27) => <><circle cx={60 - dx} cy={y} r="5" fill="#FF8FA8" opacity=".6" /><circle cx={60 + dx} cy={y} r="5" fill="#FF8FA8" opacity=".6" /></>;
const shine = (d: string) => <path d={d} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity=".9" />;
const nose = (x = 60, y = 68, w = 8) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.72} fill={O} />;

/** Overlapping blobs with one merged outline: strokes first, then fills on top hide the inner lines. */
function Blob({ items, fill }: { items: ([number, number, number] | [number, number, number, number])[]; fill: string }) {
  const el = (it: number[], k: string, st: boolean) => it.length === 3
    ? <circle key={k} cx={it[0]} cy={it[1]} r={it[2]} fill={fill} {...(st ? S : {})} />
    : <ellipse key={k} cx={it[0]} cy={it[1]} rx={it[2]} ry={it[3]} fill={fill} {...(st ? S : {})} />;
  return <>{items.map((it, i) => el(it, 's' + i, true))}{items.map((it, i) => el(it, 'f' + i, false))}</>;
}
const ring = (cx: number, cy: number, rad: number, r: number, n: number, off = 0): [number, number, number][] =>
  Array.from({ length: n }, (_, i) => { const a = off + (i * 2 * Math.PI) / n; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a), r]; });
const Limb = ({ d, w, fill = SKIN }: { d: string; w: number; fill?: string }) => (
  <><path d={d} fill="none" stroke={O} strokeWidth={w + 10} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>
);

/* ---------- animals ---------- */
const Dog = () => <>
  <ellipse cx="22" cy="60" rx="13" ry="26" fill="#9A6A45" {...S} transform="rotate(10 22 60)" /><ellipse cx="98" cy="60" rx="13" ry="26" fill="#9A6A45" {...S} transform="rotate(-10 98 60)" />
  <rect x="26" y="18" width="68" height="84" rx="32" fill="#E3B27A" {...S} />
  <ellipse cx="60" cy="78" rx="25" ry="19" fill="#FFF3DC" {...S} />{nose(60, 68)}{eyes(50, 17)}
  <path d="M60 74v7M51 84q9 8 18 0" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
</>;
const Cat = () => <>
  <path d="M22 54L20 14l32 20z" fill="#FFA24D" {...S} /><path d="M98 54l2-40-32 20z" fill="#FFA24D" {...S} />
  <path d="M28 42l-1-14 13 8zM92 42l1-14-13 8z" fill="#FFB3C1" />
  <ellipse cx="60" cy="68" rx="42" ry="36" fill="#FFA24D" {...S} />
  <path d="M60 34v10M49 37l2 8M71 37l-2 8" stroke={O} strokeWidth={4} strokeLinecap="round" />
  <ellipse cx="60" cy="82" rx="16" ry="12" fill="#FFF3DC" />{eyes(62, 18, 6)}
  <path d="M54 73h12l-6 7z" fill="#FF6B8A" {...S} strokeWidth={3} /><path d="M60 80q-5 7-12 3M60 80q5 7 12 3" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
  <path d="M10 72h18M12 84l16-5M110 72H92M108 84l-16-5" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
</>;
const Duck = () => <>
  <path d="M60 20q-4-14 10-12" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
  <circle cx="60" cy="58" r="42" fill="#FFD93D" {...S} />{eyes(50, 20, 6)}{cheeks(68, 34)}
  <ellipse cx="60" cy="76" rx="27" ry="15" fill="#FF9A3C" {...S} /><path d="M38 76h44" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
</>;
const Sheep = () => <>
  <ellipse cx="26" cy="64" rx="14" ry="8" fill="#4A4A5A" {...S} transform="rotate(25 26 64)" /><ellipse cx="94" cy="64" rx="14" ry="8" fill="#4A4A5A" {...S} transform="rotate(-25 94 64)" />
  <Blob fill="#fff" items={[[30, 50, 20], [90, 50, 20], [42, 31, 20], [78, 31, 20], [60, 26, 19], [28, 78, 17], [92, 78, 17]]} />
  <ellipse cx="60" cy="68" rx="28" ry="34" fill="#4A4A5A" {...S} />
  <circle cx="48" cy="60" r="5.5" fill="#fff" /><circle cx="72" cy="60" r="5.5" fill="#fff" /><circle cx="49" cy="61" r="2.6" fill={O} /><circle cx="73" cy="61" r="2.6" fill={O} />
  <ellipse cx="60" cy="80" rx="6" ry="4.5" fill="#FFB3C1" /><path d="M60 84v4q-5 4-9 1M60 88q5 4 9 1" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
</>;
const Lion = () => <>
  <Blob fill="#F58A2E" items={ring(60, 60, 36, 20, 9, 0.3)} />
  <circle cx="60" cy="62" r="34" fill="#FFC46B" {...S} />{eyes(54, 15)}
  <ellipse cx="60" cy="74" rx="15" ry="11" fill="#FFF3DC" />{nose(60, 68, 7)}
  <path d="M60 72v6q-6 5-11 1M60 78q6 5 11 1" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
</>;
const Pig = () => <>
  <path d="M24 44L18 14l30 16zM96 44l6-30-30 16z" fill="#FF9DB4" {...S} />
  <ellipse cx="60" cy="64" rx="43" ry="38" fill="#FFB3C8" {...S} />{eyes(52, 22)}
  <ellipse cx="60" cy="74" rx="19" ry="14" fill="#FF8FAE" {...S} /><ellipse cx="53" cy="74" rx="3.5" ry="5.5" fill={O} /><ellipse cx="67" cy="74" rx="3.5" ry="5.5" fill={O} />{cheeks(78, 36)}
</>;
const Frog = () => <>
  <ellipse cx="60" cy="68" rx="46" ry="36" fill="#5ED07A" {...S} />
  <circle cx="36" cy="38" r="17" fill="#5ED07A" {...S} /><circle cx="84" cy="38" r="17" fill="#5ED07A" {...S} />
  <circle cx="36" cy="38" r="11" fill="#fff" /><circle cx="84" cy="38" r="11" fill="#fff" />{eye(38, 40, 6)}{eye(82, 40, 6)}
  <path d="M30 76q30 24 60 0" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />{cheeks(74, 38)}
  <circle cx="54" cy="62" r="2.5" fill={O} /><circle cx="66" cy="62" r="2.5" fill={O} />
</>;
const Horse = () => <>
  <path d="M34 20L30 4l16 10zM86 20l4-16-16 10z" fill="#C98A55" {...S} />
  <path d="M42 8Q22 30 30 70M78 8q20 22 12 62" fill="none" stroke="#5A3A25" strokeWidth={11} strokeLinecap="round" />
  <rect x="32" y="12" width="56" height="96" rx="26" fill="#C98A55" {...S} />
  <path d="M60 18v34" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity=".9" />{eyes(50, 18)}
  <ellipse cx="60" cy="88" rx="23" ry="16" fill="#EAC29A" {...S} /><ellipse cx="51" cy="88" rx="3.5" ry="5" fill={O} /><ellipse cx="69" cy="88" rx="3.5" ry="5" fill={O} />
</>;
const Rooster = () => <>
  <Blob fill="#FF5A5F" items={[[44, 26, 11], [60, 18, 13], [76, 26, 11]]} />
  <circle cx="60" cy="62" r="41" fill="#fff" {...S} />{eyes(54, 18)}
  <ellipse cx="60" cy="96" rx="9" ry="13" fill="#FF5A5F" {...S} /><path d="M46 68h28l-14 20z" fill="#FFB020" {...S} />
</>;
const Donkey = () => <>
  <ellipse cx="36" cy="26" rx="10" ry="24" fill="#9AA3B2" {...S} transform="rotate(-18 36 26)" /><ellipse cx="84" cy="26" rx="10" ry="24" fill="#9AA3B2" {...S} transform="rotate(18 84 26)" />
  <ellipse cx="36" cy="28" rx="4.5" ry="16" fill="#FFB3C1" transform="rotate(-18 36 28)" /><ellipse cx="84" cy="28" rx="4.5" ry="16" fill="#FFB3C1" transform="rotate(18 84 28)" />
  <ellipse cx="60" cy="62" rx="36" ry="42" fill="#A8B0BF" {...S} /><path d="M46 28q14-10 28 0" fill="none" stroke="#5A6272" strokeWidth={8} strokeLinecap="round" />
  {eyes(52, 19)}<ellipse cx="60" cy="88" rx="25" ry="17" fill="#F3EDE3" {...S} /><ellipse cx="51" cy="86" rx="3.5" ry="5" fill={O} /><ellipse cx="69" cy="86" rx="3.5" ry="5" fill={O} />
</>;
const Owl = () => <>
  <path d="M24 38L22 8l28 16zM96 38l2-30-28 16z" fill="#8A5F3B" {...S} />
  <ellipse cx="60" cy="66" rx="44" ry="46" fill="#A97850" {...S} /><path d="M40 98q20 12 40 0" fill="none" stroke="#7A5232" strokeWidth={5} strokeLinecap="round" />
  <circle cx="40" cy="54" r="19" fill="#fff" {...S} /><circle cx="80" cy="54" r="19" fill="#fff" {...S} />{eye(42, 55, 9)}{eye(78, 55, 9)}
  <path d="M52 68h16l-8 14z" fill="#FFB020" {...S} strokeWidth={4} />
</>;
const Snake = () => <>
  <Limb d="M22 100C22 76 64 86 64 62C64 44 40 46 44 32" w={20} fill="#6BD66B" />
  <path d="M30 94q-8-14 6-20M58 70q-4-10 4-14" fill="none" stroke="#2E9C46" strokeWidth={5} strokeLinecap="round" />
  <ellipse cx="44" cy="24" rx="20" ry="16" fill="#6BD66B" {...S} />{eye(37, 22, 4.5)}{eye(51, 22, 4.5)}
  <path d="M44 38v9M44 47l-5 5M44 47l5 5" fill="none" stroke="#FF5A5F" strokeWidth={3.5} strokeLinecap="round" />
</>;
const Bee = () => <>
  <ellipse cx="42" cy="34" rx="14" ry="22" fill="#CDEFFF" {...S} transform="rotate(-28 42 34)" /><ellipse cx="78" cy="34" rx="14" ry="22" fill="#CDEFFF" {...S} transform="rotate(28 78 34)" />
  <path d="M52 32Q46 14 36 12M68 32q6-18 16-20" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" /><circle cx="36" cy="12" r="4" fill={O} /><circle cx="84" cy="12" r="4" fill={O} />
  <ellipse cx="60" cy="70" rx="38" ry="34" fill="#FFD93D" {...S} />
  <path d="M30 82q30 12 60 0M36 98q24 8 48 0" fill="none" stroke={O} strokeWidth={9} strokeLinecap="round" />
  {eyes(60, 15)}{cheeks(70, 27)}{smile(70, 7)}
</>;
const Mouse = () => <>
  <circle cx="26" cy="34" r="21" fill="#C9CFD9" {...S} /><circle cx="94" cy="34" r="21" fill="#C9CFD9" {...S} /><circle cx="26" cy="34" r="12" fill="#FFB3C1" /><circle cx="94" cy="34" r="12" fill="#FFB3C1" />
  <ellipse cx="60" cy="68" rx="40" ry="36" fill="#C9CFD9" {...S} />{eyes(60, 18)}<circle cx="60" cy="74" r="6" fill="#FF8FA8" {...S} strokeWidth={3} />
  <path d="M60 80q-6 8-12 4M60 80q6 8 12 4" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" /><path d="M8 72h18M10 84l16-5M112 72H94M110 84l-16-5" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
</>;
const Elephant = () => <>
  <circle cx="28" cy="56" r="23" fill="#A7B3C8" {...S} /><circle cx="92" cy="56" r="23" fill="#A7B3C8" {...S} /><circle cx="28" cy="56" r="13" fill="#E4B9C8" /><circle cx="92" cy="56" r="13" fill="#E4B9C8" />
  <circle cx="60" cy="52" r="37" fill="#B7C3D8" {...S} />
  <Limb d="M60 62V92Q60 106 46 104" w={20} fill="#B7C3D8" />{eyes(44, 17)}{cheeks(58, 28)}
</>;
const Monkey = () => <>
  <circle cx="18" cy="60" r="14" fill="#A5693F" {...S} /><circle cx="102" cy="60" r="14" fill="#A5693F" {...S} /><circle cx="18" cy="60" r="7" fill="#FFD8AE" /><circle cx="102" cy="60" r="7" fill="#FFD8AE" />
  <circle cx="60" cy="54" r="40" fill="#A5693F" {...S} />
  <Blob fill="#FFD8AE" items={[[46, 54, 17], [74, 54, 17], [60, 74, 24, 20]]} />{eyes(52, 14)}
  <circle cx="54" cy="70" r="2.5" fill={O} /><circle cx="66" cy="70" r="2.5" fill={O} />{smile(80, 10)}
</>;
const Wolf = () => <>
  <path d="M22 54L20 8l34 24zM98 54l2-46-34 24z" fill="#8E9AAF" {...S} /><path d="M29 40l0-20 14 11zM91 40l0-20-14 11z" fill="#FFB3C1" />
  <ellipse cx="60" cy="68" rx="42" ry="38" fill="#8E9AAF" {...S} />{eyes(56, 20)}
  <ellipse cx="60" cy="86" rx="22" ry="16" fill="#EEF1F6" {...S} />{nose(60, 78, 8)}<path d="M60 84v6q-5 4-10 1M60 90q5 4 10 1" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
</>;
const Turkey = () => <g transform="translate(60 70) scale(.84) translate(-60 -70)">
  {[[-64, '#FF5A5F'], [-32, '#FFB020'], [0, '#FFD93D'], [32, '#3DDC84'], [64, '#3AA0FF']].map(([a, c]) => <ellipse key={a as number} cx="60" cy="34" rx="13" ry="30" fill={c as string} {...S} transform={`rotate(${a} 60 74)`} />)}
  <circle cx="60" cy="76" r="30" fill="#A5693F" {...S} />{eyes(68, 13, 5)}
  <path d="M52 78h16l-8 12z" fill="#FFB020" {...S} strokeWidth={4} /><ellipse cx="60" cy="98" rx="6" ry="9" fill="#FF5A5F" {...S} strokeWidth={4} />
</g>;
const Bird = () => <>
  <path d="M54 26q4-14 10-2M62 26q8-12 12 0" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
  <ellipse cx="60" cy="66" rx="42" ry="38" fill="#4CC9F0" {...S} /><ellipse cx="60" cy="80" rx="26" ry="19" fill="#D4F4FF" />{eyes(52, 19)}
  <path d="M50 62h20l-10 15z" fill="#FFB020" {...S} strokeWidth={4} />{cheeks(66, 32)}
  <path d="M48 104v10M72 104v10" stroke="#FF9A3C" strokeWidth={6} strokeLinecap="round" />
</>;
const Panda = () => <>
  <circle cx="26" cy="30" r="17" fill="#2F3441" {...S} /><circle cx="94" cy="30" r="17" fill="#2F3441" {...S} />
  <ellipse cx="60" cy="64" rx="42" ry="38" fill="#fff" {...S} />
  <ellipse cx="42" cy="56" rx="11" ry="15" fill="#2F3441" transform="rotate(25 42 56)" /><ellipse cx="78" cy="56" rx="11" ry="15" fill="#2F3441" transform="rotate(-25 78 56)" />
  <circle cx="43" cy="55" r="4.5" fill="#fff" /><circle cx="77" cy="55" r="4.5" fill="#fff" /><circle cx="44" cy="56" r="2.2" fill={O} /><circle cx="76" cy="56" r="2.2" fill={O} />
  <ellipse cx="60" cy="74" rx="8" ry="5.5" fill="#2F3441" />{smile(80, 8)}
</>;
const Tiger = () => <>
  <circle cx="26" cy="32" r="16" fill="#FFA024" {...S} /><circle cx="94" cy="32" r="16" fill="#FFA024" {...S} /><circle cx="26" cy="32" r="8" fill="#FFF3DC" /><circle cx="94" cy="32" r="8" fill="#FFF3DC" />
  <ellipse cx="60" cy="64" rx="42" ry="38" fill="#FFA024" {...S} />
  <path d="M60 28v14M46 32l3 12M74 32l-3 12M20 60h12M22 74l11-3M100 60H88M98 74l-11-3" stroke={O} strokeWidth={5} strokeLinecap="round" />
  <ellipse cx="60" cy="80" rx="20" ry="15" fill="#FFF3DC" />{eyes(56, 19)}{nose(60, 72, 7)}<path d="M60 76v5q-5 4-9 1M60 81q5 4 9 1" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
</>;
const Octopus = () => <>
  <path d="M20 66q-12 26 4 34M44 74q-6 24 6 32M76 74q6 24-6 32M100 66q12 26-4 34" fill="none" stroke={O} strokeWidth={21} strokeLinecap="round" />
  <path d="M20 66q-12 26 4 34M44 74q-6 24 6 32M76 74q6 24-6 32M100 66q12 26-4 34" fill="none" stroke="#B77CFF" strokeWidth={11} strokeLinecap="round" />
  <path d="M16 70Q10 12 60 12Q110 12 104 70Q60 84 16 70Z" fill="#B77CFF" {...S} />{eyes(48, 20, 7)}{smile(64, 9)}{cheeks(60, 34)}
</>;
const Rabbit = () => <>
  <ellipse cx="44" cy="30" rx="13" ry="28" fill="#fff" {...S} transform="rotate(-8 44 30)" /><ellipse cx="76" cy="30" rx="13" ry="28" fill="#fff" {...S} transform="rotate(8 76 30)" />
  <ellipse cx="44" cy="32" rx="6" ry="19" fill="#FFB3C1" transform="rotate(-8 44 32)" /><ellipse cx="76" cy="32" rx="6" ry="19" fill="#FFB3C1" transform="rotate(8 76 32)" />
  <ellipse cx="60" cy="78" rx="40" ry="32" fill="#fff" {...S} />{eyes(72, 18)}{cheeks(84, 30)}
  <path d="M54 80h12l-6 6z" fill="#FF8FA8" {...S} strokeWidth={3} /><path d="M60 86q-6 6-11 2M60 86q6 6 11 2" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
  <rect x="55" y="90" width="10" height="10" rx="3" fill="#fff" {...S} strokeWidth={3.5} />
</>;
const Fox = () => <>
  <path d="M20 52L18 8l36 26zM100 52l2-44-36 26z" fill="#FF8A3D" {...S} /><path d="M28 38l0-16 12 9zM92 38l0-16-12 9z" fill="#2F3441" />
  <path d="M14 50Q60 14 106 50Q100 100 60 110Q20 100 14 50Z" fill="#FF8A3D" {...S} />
  <path d="M16 62Q40 98 60 108Q80 98 104 62Q82 86 60 86Q38 86 16 62Z" fill="#fff" />
  {eyes(58, 21)}<ellipse cx="60" cy="98" rx="7" ry="5" fill={O} />
</>;
const Goat = () => <>
  <path d="M42 18Q28 0 18 14Q26 10 36 26M78 18Q92 0 102 14Q94 10 84 26" fill="#F2E3C0" {...S} />
  <ellipse cx="22" cy="46" rx="15" ry="7" fill="#EAE3D6" {...S} transform="rotate(22 22 46)" /><ellipse cx="98" cy="46" rx="15" ry="7" fill="#EAE3D6" {...S} transform="rotate(-22 98 46)" />
  <rect x="36" y="16" width="48" height="84" rx="24" fill="#fff" {...S} />{eyes(50, 15)}
  <ellipse cx="60" cy="82" rx="15" ry="11" fill="#F3EDE3" /><ellipse cx="53" cy="80" rx="3" ry="4.5" fill={O} /><ellipse cx="67" cy="80" rx="3" ry="4.5" fill={O} />
  <path d="M52 100l8 14 8-14z" fill="#fff" {...S} strokeWidth={4} />
</>;
const Zebra = () => <>
  <path d="M34 20L30 4l16 10zM86 20l4-16-16 10z" fill="#fff" {...S} />
  <rect x="32" y="12" width="56" height="96" rx="26" fill="#fff" {...S} />
  <path d="M33 38h14M33 56h12M87 38H73M87 56H75M60 14v26M47 18l4 18M73 18l-4 18" stroke={O} strokeWidth={7} strokeLinecap="round" />
  {eyes(54, 18)}<ellipse cx="60" cy="90" rx="23" ry="16" fill="#7A8396" {...S} /><ellipse cx="51" cy="90" rx="3.5" ry="5" fill={O} /><ellipse cx="69" cy="90" rx="3.5" ry="5" fill={O} />
</>;
const Fish = () => <>
  <path d="M84 60l28-24-4 24 4 24z" fill="#FFB020" {...S} /><path d="M40 36q12-16 30-4" fill="#3AA0FF" {...S} />
  <ellipse cx="54" cy="60" rx="40" ry="28" fill="#3AA0FF" {...S} /><path d="M70 36q10 24 0 48" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" /><path d="M22 70q20 22 44 14" fill="#9FD8FF" opacity=".7" />
  {eye(30, 54, 6)}{smile(68, 6)}<circle cx="14" cy="34" r="5" fill="#fff" {...S} strokeWidth={3} />
</>;

/* ---------- things ---------- */
const Apple = () => <>
  <path d="M60 36C44 24 16 36 20 68C24 94 44 108 60 100C76 108 96 94 100 68C104 36 76 24 60 36Z" fill="#FF5A5F" {...S} />
  <path d="M60 36q0-14 8-22" fill="none" stroke="#7A4A25" strokeWidth={6} strokeLinecap="round" /><path d="M66 22q16-14 28-4q-8 14-28 4z" fill="#5ED07A" {...S} strokeWidth={4} />{shine('M30 56q2-12 12-16')}
</>;
const Ball = () => <>
  <circle cx="60" cy="60" r="46" fill="#fff" {...S} /><path d="M60 40l17 12-6 20H49l-6-20z" fill={O} {...S} strokeWidth={3} />
  <path d="M60 40V16M77 52l24-8M71 72l14 22M49 72L35 94M43 52l-24-8" stroke={O} strokeWidth={4.5} strokeLinecap="round" />
</>;
const Egg = () => <>
  <path d="M60 10C86 10 98 54 98 74C98 98 80 110 60 110C40 110 22 98 22 74C22 54 34 10 60 10Z" fill="#FFF3DC" {...S} />{shine('M36 74q0-22 10-38')}
  <circle cx="74" cy="82" r="4" fill="#F2D9A8" /><circle cx="60" cy="96" r="3" fill="#F2D9A8" /><circle cx="80" cy="64" r="3" fill="#F2D9A8" />
</>;
const Hat = () => <>
  <rect x="32" y="20" width="56" height="70" rx="9" fill="#3A3A4A" {...S} /><rect x="32" y="66" width="56" height="16" fill="#FF5A5F" {...S} />
  <ellipse cx="60" cy="92" rx="46" ry="13" fill="#3A3A4A" {...S} />{shine('M42 32v22')}
</>;
const IceCream = () => <>
  <path d="M34 60L60 112L86 60z" fill="#F2B66B" {...S} /><path d="M44 76l22 8M52 62l24 10M46 90l14-6" stroke="#C98A3B" strokeWidth={3.5} strokeLinecap="round" />
  <Blob fill="#FF9DB4" items={[[60, 44, 29], [34, 58, 12], [86, 58, 12], [60, 62, 26, 12]]} /><circle cx="60" cy="12" r="8" fill="#FF3B4A" {...S} strokeWidth={4} />{shine('M42 38q4-8 12-10')}
</>;
const Jam = () => <>
  <rect x="28" y="38" width="64" height="70" rx="16" fill="#E8F6FF" {...S} /><path d="M28 56H92V92Q92 108 76 108H44Q28 108 28 92Z" fill="#D6336C" {...S} />
  <rect x="32" y="20" width="56" height="20" rx="6" fill="#FFD93D" {...S} /><rect x="40" y="68" width="40" height="26" rx="7" fill="#fff" {...S} strokeWidth={4} /><path d="M60 88q-12-8-8-14q4-4 8 0q4-4 8 0q4 6-8 14z" fill="#FF5A5F" />
</>;
const Kite = () => <>
  <path d="M60 8L98 50L60 92L22 50Z" fill="#FF5A5F" {...S} /><path d="M60 8L98 50H60zM60 92L22 50H60z" fill="#FFD93D" /><path d="M60 8L98 50L60 92L22 50Z" fill="none" {...S} />
  <path d="M60 8V92M22 50H98" stroke={O} strokeWidth={4} />
  <path d="M60 92q-12 6 0 12q12 6 0 12" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" /><circle cx="52" cy="102" r="4" fill="#3AA0FF" {...S} strokeWidth={3} /><circle cx="68" cy="112" r="4" fill="#3DDC84" {...S} strokeWidth={3} />
</>;
const Moon = () => <>
  <path d="M76 12A48 48 0 1 0 108 80A38 38 0 0 1 76 12Z" fill="#FFE14D" {...S} />{shine('M30 70q-2-22 14-38')}
  <circle cx="44" cy="68" r="4" fill="#F2C94C" /><circle cx="58" cy="88" r="5" fill="#F2C94C" /><path d="M96 24l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff" {...S} strokeWidth={3} />
</>;
const Nest = () => <>
  <ellipse cx="60" cy="66" rx="46" ry="10" fill="#8A5530" {...S} />
  <ellipse cx="42" cy="58" rx="13" ry="17" fill="#CDEFFF" {...S} /><ellipse cx="66" cy="54" rx="13" ry="17" fill="#CDEFFF" {...S} /><ellipse cx="86" cy="62" rx="11" ry="15" fill="#CDEFFF" {...S} />
  <path d="M14 66Q14 108 60 108Q106 108 106 66Q60 82 14 66Z" fill="#B97A4A" {...S} /><path d="M30 84l18 8M52 80l18 14M76 82l16 6M40 96l14 4" stroke="#7A4A25" strokeWidth={4} strokeLinecap="round" />
</>;
const Orange = () => <>
  <circle cx="60" cy="66" r="42" fill="#FFA726" {...S} /><path d="M56 26q4-12 20-12q-2 14-20 12z" fill="#5ED07A" {...S} strokeWidth={4} />{shine('M32 62q2-16 16-24')}
  <circle cx="70" cy="78" r="2.5" fill="#E58A0D" /><circle cx="52" cy="88" r="2.5" fill="#E58A0D" /><circle cx="84" cy="62" r="2.5" fill="#E58A0D" />
</>;
const Crown = () => <>
  <path d="M16 90L12 36L40 62L60 22L80 62L108 36L104 90Z" fill="#FFD93D" {...S} /><rect x="16" y="84" width="88" height="18" rx="7" fill="#FFB020" {...S} />
  <circle cx="12" cy="34" r="6" fill="#FF5A5F" {...S} strokeWidth={4} /><circle cx="60" cy="20" r="6" fill="#3AA0FF" {...S} strokeWidth={4} /><circle cx="108" cy="34" r="6" fill="#FF5A5F" {...S} strokeWidth={4} /><circle cx="60" cy="68" r="7" fill="#B77CFF" {...S} strokeWidth={4} />
</>;
const Sun = () => <>
  {Array.from({ length: 10 }, (_, i) => <rect key={i} x="54" y="2" width="12" height="20" rx="6" fill="#FFB020" {...S} strokeWidth={4} transform={`rotate(${i * 36} 60 60)`} />)}
  <circle cx="60" cy="60" r="32" fill="#FFE14D" {...S} />{eyes(56, 12, 4.5)}{smile(68, 8)}{cheeks(68, 20)}
</>;
const Tree = () => <>
  <rect x="50" y="62" width="20" height="46" rx="6" fill="#9A6A45" {...S} />
  <Blob fill="#4ED07A" items={[[60, 34, 28], [34, 58, 24], [86, 58, 24], [60, 62, 22]]} />
  <circle cx="48" cy="40" r="4.5" fill="#FF5A5F" /><circle cx="74" cy="52" r="4.5" fill="#FF5A5F" /><circle cx="36" cy="64" r="4.5" fill="#FF5A5F" /><circle cx="84" cy="68" r="4.5" fill="#FF5A5F" />
</>;
const Umbrella = () => <>
  <path d="M60 64V96q0 14-14 12" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" />
  <path d="M8 68A52 52 0 0 1 112 68Q99 58 86 68Q73 58 60 68Q47 58 34 68Q21 58 8 68Z" fill="#FF5A5F" {...S} />
  <path d="M60 16Q34 30 34 68Q47 58 60 68ZM60 16Q86 30 86 68Q73 58 60 68Z" fill="#FFD93D" /><path d="M8 68A52 52 0 0 1 112 68Q99 58 86 68Q73 58 60 68Q47 58 34 68Q21 58 8 68Z" fill="none" {...S} /><path d="M60 16V68" stroke={O} strokeWidth={4} /><circle cx="60" cy="14" r="5" fill={O} />
</>;
const Van = () => <>
  <rect x="8" y="34" width="104" height="54" rx="14" fill="#4CC9F0" {...S} /><rect x="16" y="44" width="30" height="22" rx="6" fill="#E8F8FF" {...S} strokeWidth={4} /><rect x="52" y="44" width="30" height="22" rx="6" fill="#E8F8FF" {...S} strokeWidth={4} /><path d="M88 44h8q8 0 10 12v10H88z" fill="#E8F8FF" {...S} strokeWidth={4} />
  <path d="M10 76h100" stroke="#fff" strokeWidth={5} strokeLinecap="round" /><circle cx="34" cy="92" r="14" fill="#3A3A4A" {...S} /><circle cx="88" cy="92" r="14" fill="#3A3A4A" {...S} /><circle cx="34" cy="92" r="5" fill="#fff" /><circle cx="88" cy="92" r="5" fill="#fff" />
</>;
const Water = () => <>
  <path d="M60 8C60 8 22 52 22 76C22 98 38 112 60 112C82 112 98 98 98 76C98 52 60 8 60 8Z" fill="#4CC9F0" {...S} />{shine('M36 78q0-14 8-26')}{eyes(80, 13, 4.5)}{smile(92, 7)}
</>;
const YoYo = () => <>
  <path d="M60 40V14" stroke={O} strokeWidth={4} strokeLinecap="round" /><ellipse cx="60" cy="12" rx="10" ry="6" fill="none" stroke={O} strokeWidth={4} />
  <circle cx="60" cy="74" r="38" fill="#FF5A5F" {...S} /><circle cx="60" cy="74" r="20" fill="#FFD93D" {...S} /><circle cx="60" cy="74" r="6" fill={O} />{shine('M30 70q2-14 14-22')}
</>;

/* ---------- body ---------- */
const Eyes = () => <>
  <ellipse cx="34" cy="62" rx="25" ry="31" fill="#fff" {...S} /><ellipse cx="86" cy="62" rx="25" ry="31" fill="#fff" {...S} />
  <circle cx="40" cy="66" r="13" fill="#3A8DDE" {...S} strokeWidth={4} /><circle cx="80" cy="66" r="13" fill="#3A8DDE" {...S} strokeWidth={4} /><circle cx="40" cy="66" r="6" fill={O} /><circle cx="80" cy="66" r="6" fill={O} /><circle cx="44" cy="61" r="3.5" fill="#fff" /><circle cx="84" cy="61" r="3.5" fill="#fff" />
  <path d="M14 26q20-16 40-2M66 24q20-14 40 2" fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
</>;
const Ear = () => <>
  <path d="M62 12C34 8 24 36 32 60C38 76 44 80 42 94C42 108 58 112 66 100C70 94 66 88 76 80C94 64 98 38 86 26C80 16 72 12 62 12Z" fill={SKIN} {...S} />
  <path d="M60 34C46 34 44 52 52 62C57 68 52 76 52 82" fill="none" stroke="#D9945F" strokeWidth={5} strokeLinecap="round" />{shine('M40 30q-8 12-6 24')}
</>;
const Nose = () => <>
  <path d="M52 12Q60 6 68 12Q68 50 88 70Q98 86 82 96Q60 106 38 96Q22 86 32 70Q52 50 52 12Z" fill={SKIN} {...S} />
  <ellipse cx="46" cy="88" rx="7" ry="5" fill={O} /><ellipse cx="74" cy="88" rx="7" ry="5" fill={O} />{shine('M56 24q-2 20-10 34')}
</>;
const Mouth = () => <>
  <path d="M12 62C30 100 90 100 108 62C90 72 76 74 60 74C44 74 30 72 12 62Z" fill="#FF6B8A" {...S} />
  <path d="M12 62C32 38 50 44 60 54C70 44 88 38 108 62C90 70 76 72 60 72C44 72 30 70 12 62Z" fill="#FF3B6A" {...S} />{shine('M40 84q20 8 40 0')}
</>;
const Tongue = () => <>
  <path d="M16 36H104C104 86 82 108 60 108C38 108 16 86 16 36Z" fill="#7A2840" {...S} />
  <path d="M34 72C44 58 76 58 86 72C84 94 72 104 60 104C48 104 36 94 34 72Z" fill="#FF7B93" {...S} /><path d="M60 66v22" stroke="#D6486A" strokeWidth={4} strokeLinecap="round" />
  <rect x="32" y="36" width="56" height="16" rx="6" fill="#fff" {...S} strokeWidth={4} />
</>;
const Tooth = () => <>
  <path d="M28 24C28 10 48 12 60 20C72 12 92 10 92 24C96 48 86 58 82 86C80 104 66 106 64 90C62 78 58 78 56 90C54 106 40 104 38 86C34 58 24 48 28 24Z" fill="#fff" {...S} />{shine('M38 28q-4 14 0 26')}
  <path d="M88 8l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#FFE14D" {...S} strokeWidth={3} />
</>;
const Hand = () => <>
  <path d="M30 70V34a8 8 0 0 1 16 0V56V22a8 8 0 0 1 16 0V56V26a8 8 0 0 1 16 0V60V40a8 8 0 0 1 16 0V76C94 100 82 112 62 112C44 112 34 100 30 86L22 66a8 8 0 0 1 14-6Z" fill={SKIN} {...S} />{shine('M42 94q6 8 14 10')}
</>;
const Arm = () => <>
  <Limb d="M26 28V80H88" w={26} /><circle cx="26" cy="26" r="17" fill={SKIN} {...S} /><path d="M18 22h16M18 30h16" stroke="#D9945F" strokeWidth={3.5} strokeLinecap="round" />
  <circle cx="66" cy="56" r="17" fill={SKIN} {...S} /><path d="M58 52q6-6 14-2" fill="none" stroke="#D9945F" strokeWidth={3.5} strokeLinecap="round" />
  <rect x="86" y="66" width="22" height="30" rx="8" fill="#3AA0FF" {...S} />
</>;
const Leg = () => <>
  <Limb d="M50 22V84" w={24} />
  <path d="M36 88Q34 78 56 80L86 90Q98 98 86 106H42Q32 104 36 88Z" fill={SKIN} {...S} />
  <rect x="26" y="4" width="48" height="24" rx="8" fill="#3AA0FF" {...S} /><path d="M38 52q12 8 24 0" fill="none" stroke="#D9945F" strokeWidth={3.5} strokeLinecap="round" />
</>;
const Foot = () => <>
  {([[34, 42, 11], [52, 30, 9], [67, 31, 8], [79, 37, 7.5], [88, 47, 6.5]] as const).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={SKIN} {...S} />)}
  <ellipse cx="56" cy="78" rx="32" ry="34" fill={SKIN} {...S} /><path d="M32 54q2-8 10-10M52 46q-2 4 2 6" stroke="none" />{shine('M36 76q2 12 10 20')}
</>;
const Brain = () => <>
  <Blob fill="#FF9DB4" items={[[36, 50, 21], [62, 34, 23], [88, 50, 21], [40, 78, 21], [80, 78, 21], [60, 62, 24]]} />
  <path d="M60 14v26M24 54q14 2 18 14M96 54q-14 2-18 14M44 88q8-8 18-4M76 88q-8-8-18-4M50 52q8 6 20 0" fill="none" stroke="#D6607D" strokeWidth={4.5} strokeLinecap="round" />
</>;
const Heart = () => <>
  <path d="M60 104C14 70 12 34 36 26C50 22 58 30 60 38C62 30 70 22 84 26C108 34 106 70 60 104Z" fill="#FF5A5F" {...S} />{shine('M30 44q2-10 10-12')}
</>;
const Lungs = () => <>
  <path d="M52 38C28 38 14 68 14 94C14 110 38 112 48 98C52 93 52 90 52 82Z" fill="#FF9DB4" {...S} /><path d="M68 38C92 38 106 68 106 94C106 110 82 112 72 98C68 93 68 90 68 82Z" fill="#FF9DB4" {...S} />
  <path d="M60 10V52M60 52L40 66M60 52L80 66" fill="none" stroke={O} strokeWidth={13} strokeLinecap="round" /><path d="M60 10V52M60 52L40 66M60 52L80 66" fill="none" stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />
</>;
const Bone = () => <>
  <Limb d="M34 86L86 34" w={20} fill="#fff" /><Blob fill="#fff" items={[[34, 98, 13], [20, 84, 13], [98, 34, 13], [84, 20, 13]]} />
</>;

/* ---------- first words, colours and story bits ---------- */
const dot = (c: string) => () => <><circle cx="60" cy="60" r="44" fill={c} {...S} />{shine('M32 56q2-14 14-22')}</>;
const Star = () => <><path d="M60 8l15 31 34 4-25 23 7 34-31-17-31 17 7-34L11 43l34-4z" fill="#FFD93D" {...S} /></>;
const Car = () => <>
  <path d="M10 76V62Q10 54 20 52L36 50L48 34Q52 30 58 30H78Q86 30 90 36L100 50Q110 54 110 62V76Z" fill="#FF5A5F" {...S} /><path d="M50 40L42 50H64V38ZM70 38V50H92L84 40Z" fill="#E8F8FF" {...S} strokeWidth={4} />
  <circle cx="34" cy="80" r="14" fill="#3A3A4A" {...S} /><circle cx="88" cy="80" r="14" fill="#3A3A4A" {...S} /><circle cx="34" cy="80" r="5" fill="#fff" /><circle cx="88" cy="80" r="5" fill="#fff" />
</>;
const Bus = () => <>
  <rect x="8" y="22" width="104" height="66" rx="14" fill="#FFD93D" {...S} />{[16, 46, 76].map(x => <rect key={x} x={x} y="32" width="26" height="22" rx="5" fill="#E8F8FF" {...S} strokeWidth={4} />)}
  <path d="M10 66h100" stroke={O} strokeWidth={4} /><circle cx="34" cy="92" r="13" fill="#3A3A4A" {...S} /><circle cx="86" cy="92" r="13" fill="#3A3A4A" {...S} /><circle cx="34" cy="92" r="5" fill="#fff" /><circle cx="86" cy="92" r="5" fill="#fff" />
</>;
const Boat = () => <>
  <path d="M60 10V74" stroke={O} strokeWidth={5} strokeLinecap="round" /><path d="M64 14L100 66H64Z" fill="#FF5A5F" {...S} /><path d="M56 26L26 66H56Z" fill="#fff" {...S} />
  <path d="M10 74H110Q104 100 84 100H36Q16 100 10 74Z" fill="#3AA0FF" {...S} /><path d="M20 108q10-8 20 0t20 0t20 0t20 0" fill="none" stroke="#7FD6FF" strokeWidth={5} strokeLinecap="round" />
</>;
const Plane = () => <>
  <path d="M14 70L44 62L72 24H88L74 60L104 56Q114 58 104 66L74 72L88 104H72L44 76L14 82Z" fill="#fff" {...S} /><path d="M24 70L18 76" stroke="#3AA0FF" strokeWidth={6} strokeLinecap="round" /><circle cx="94" cy="62" r="3" fill={O} />
</>;
const Train = () => <>
  <rect x="14" y="30" width="92" height="56" rx="14" fill="#3AA0FF" {...S} /><rect x="24" y="40" width="30" height="22" rx="6" fill="#E8F8FF" {...S} strokeWidth={4} /><rect x="64" y="40" width="30" height="22" rx="6" fill="#E8F8FF" {...S} strokeWidth={4} />
  <circle cx="38" cy="94" r="11" fill="#3A3A4A" {...S} /><circle cx="82" cy="94" r="11" fill="#3A3A4A" {...S} /><rect x="30" y="18" width="20" height="14" rx="4" fill="#FF5A5F" {...S} /><circle cx="60" cy="76" r="4" fill="#FFD93D" />
</>;
const Book = () => <>
  <path d="M10 28Q36 18 60 30Q84 18 110 28V94Q84 84 60 96Q36 84 10 94Z" fill="#fff" {...S} /><path d="M60 30V96" stroke={O} strokeWidth={5} /><path d="M20 44q18-4 32 4M20 60q18-4 32 4M68 48q14-8 32-4M68 64q14-8 32-4" fill="none" stroke="#B9C7D6" strokeWidth={4} strokeLinecap="round" />
</>;
const Bag = () => <>
  <path d="M42 30Q42 10 60 10Q78 10 78 30" fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" /><rect x="22" y="26" width="76" height="86" rx="22" fill="#B77CFF" {...S} />
  <rect x="34" y="62" width="52" height="34" rx="10" fill="#9B5CE8" {...S} strokeWidth={4} /><path d="M34 76h52" stroke={O} strokeWidth={4} /><circle cx="60" cy="76" r="4" fill="#FFD93D" />
</>;
const Cup = () => <>
  <path d="M92 44Q116 44 112 66Q108 84 86 84" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" /><path d="M92 44Q116 44 112 66Q108 84 86 84" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  <path d="M16 34H92V70Q92 100 54 100Q16 100 16 70Z" fill="#4CC9F0" {...S} />{shine('M28 46v20')}<path d="M36 22q-6-8 0-14M54 22q-6-8 0-14M72 22q-6-8 0-14" fill="none" stroke="#B9C7D6" strokeWidth={4.5} strokeLinecap="round" />
</>;
const Shirt = () => <>
  <path d="M40 16Q60 30 80 16L112 36L98 62L84 54V108H36V54L22 62L8 36Z" fill="#3AA0FF" {...S} /><path d="M40 16Q60 30 80 16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" /><circle cx="60" cy="68" r="8" fill="#FFD93D" {...S} strokeWidth={4} />
</>;
const Shoe = () => <>
  <path d="M12 60Q12 36 36 34L52 40Q60 52 86 56Q112 58 112 82V92H12Z" fill="#FF5A5F" {...S} /><rect x="10" y="88" width="104" height="16" rx="8" fill="#fff" {...S} /><path d="M40 52l8 8M52 58l8 8" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
</>;
const Sock = () => <>
  <path d="M36 12H80V62Q112 66 108 92Q104 108 78 104Q52 100 46 84Q40 70 36 62Z" fill="#B77CFF" {...S} /><rect x="32" y="8" width="52" height="20" rx="6" fill="#FFD93D" {...S} /><path d="M40 46H78M44 60H76" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
</>;
const Clock = () => <>
  <circle cx="60" cy="60" r="46" fill="#fff" {...S} /><circle cx="60" cy="60" r="38" fill="#FFF3DC" />{[0, 90, 180, 270].map(a => <path key={a} d="M60 24v8" stroke={O} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a} 60 60)`} />)}
  <path d="M60 60V38M60 60L80 70" stroke={O} strokeWidth={6} strokeLinecap="round" /><circle cx="60" cy="60" r="5" fill="#FF5A5F" />
</>;
const Lamp = () => <>
  <path d="M34 14H86L104 62H16Z" fill="#FFD93D" {...S} /><path d="M60 62V92" stroke={O} strokeWidth={8} strokeLinecap="round" /><rect x="34" y="92" width="52" height="14" rx="7" fill="#3AA0FF" {...S} />{shine('M38 28l-8 22')}
</>;
const Bed = () => <>
  <rect x="8" y="30" width="12" height="72" rx="5" fill="#B97A4A" {...S} /><rect x="100" y="48" width="12" height="54" rx="5" fill="#B97A4A" {...S} /><rect x="14" y="66" width="92" height="26" rx="8" fill="#3AA0FF" {...S} />
  <rect x="22" y="48" width="30" height="20" rx="9" fill="#fff" {...S} /><path d="M52 66V92" stroke="#fff" strokeWidth={5} />
</>;
const Door = () => <>
  <rect x="26" y="10" width="68" height="100" rx="10" fill="#B97A4A" {...S} /><rect x="38" y="22" width="44" height="30" rx="6" fill="#D69A64" {...S} strokeWidth={4} /><rect x="38" y="62" width="44" height="34" rx="6" fill="#D69A64" {...S} strokeWidth={4} /><circle cx="82" cy="66" r="5" fill="#FFD93D" {...S} strokeWidth={3} />
</>;
const Drum = () => <>
  <path d="M38 14L56 44M82 14L64 44" stroke={O} strokeWidth={6} strokeLinecap="round" /><ellipse cx="60" cy="52" rx="46" ry="16" fill="#fff" {...S} />
  <path d="M14 52V88Q14 104 60 104Q106 104 106 88V52Q106 68 60 68Q14 68 14 52Z" fill="#FF5A5F" {...S} /><path d="M30 68V102M60 70V106M90 68V102" stroke="#fff" strokeWidth={4} />
</>;
const Block = () => <>
  <path d="M60 14L104 36V84L60 106L16 84V36Z" fill="#FFD93D" {...S} /><path d="M16 36L60 58L104 36M60 58V106" fill="none" {...S} /><path d="M16 36L60 58V106L16 84Z" fill="#FF5A5F" {...S} /><path d="M60 58L104 36V84L60 106Z" fill="#3AA0FF" {...S} />
</>;
const Milk = () => <>
  <path d="M34 10H86L96 32V104Q96 112 88 112H32Q24 112 24 104V32Z" fill="#fff" {...S} /><path d="M24 32H96" stroke={O} strokeWidth={5} /><rect x="36" y="52" width="48" height="36" rx="8" fill="#4CC9F0" {...S} strokeWidth={4} /><path d="M60 82q-12-8-8-14q4-4 8 0q4-4 8 0q4 6-8 14z" fill="#fff" />
</>;
const Bread = () => <>
  <path d="M22 54Q8 52 10 36Q14 14 60 14Q106 14 110 36Q112 52 98 54V102Q98 108 92 108H28Q22 108 22 102Z" fill="#F2B66B" {...S} /><path d="M40 34q4 8 0 16M60 30q4 10 0 20M80 34q4 8 0 16" fill="none" stroke="#C98A3B" strokeWidth={4.5} strokeLinecap="round" />
</>;
const Rice = () => <>
  <path d="M10 56H110Q110 106 60 106Q10 106 10 56Z" fill="#3AA0FF" {...S} /><Blob fill="#fff" items={[[36, 52, 16], [60, 42, 20], [84, 52, 16], [60, 56, 24, 14]]} /><path d="M50 40q4 4 8 0M72 50q4 4 8 0" fill="none" stroke="#B9C7D6" strokeWidth={4} strokeLinecap="round" />
</>;
const Bear = () => <>
  <circle cx="26" cy="30" r="17" fill="#A5693F" {...S} /><circle cx="94" cy="30" r="17" fill="#A5693F" {...S} /><circle cx="26" cy="30" r="8" fill="#E8B98A" /><circle cx="94" cy="30" r="8" fill="#E8B98A" />
  <ellipse cx="60" cy="66" rx="42" ry="38" fill="#A5693F" {...S} />{eyes(56, 20)}<ellipse cx="60" cy="80" rx="19" ry="14" fill="#E8B98A" {...S} />{nose(60, 74, 7)}{smile(84, 6)}
</>;
const Balloon = () => <>
  <path d="M60 94Q52 104 62 112Q72 120 60 124" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" /><path d="M60 8C84 8 98 26 98 46C98 70 76 90 60 94C44 90 22 70 22 46C22 26 36 8 60 8Z" fill="#FF6B8A" {...S} /><path d="M54 94L60 100L66 94Z" fill="#D63F63" {...S} strokeWidth={4} />{shine('M36 44q2-16 16-24')}
</>;

/* ---------- stories, rhymes and floating scene bits ---------- */
const CloudShape = ({ f = '#fff' }: { f?: string }) => <Blob fill={f} items={[[38, 66, 22], [64, 50, 28], [88, 68, 20], [60, 76, 40, 16]]} />;
const Cloud = () => <><CloudShape />{shine('M30 64q2-8 8-12')}</>;
const SunCloud = () => <><g transform="translate(-12 -14) scale(.7) translate(40 30)"><Sun /></g><g transform="translate(14 22) scale(.8)"><CloudShape /></g></>;
const Rain = () => <><g transform="translate(0 -14)"><CloudShape f="#C9D6E6" /></g>{[[36, 84], [60, 92], [84, 84]].map(([x, y]) => <path key={x} d={`M${x} ${y}q-6 10 0 16q6-6 0-16z`} fill="#4CC9F0" {...S} strokeWidth={3.5} />)}</>;
const Seedling = () => <>
  <path d="M60 104V56" stroke={O} strokeWidth={13} strokeLinecap="round" /><path d="M60 104V56" stroke="#5ED07A" strokeWidth={5} strokeLinecap="round" />
  <path d="M60 62Q30 66 22 34Q52 28 60 62Z" fill="#5ED07A" {...S} /><path d="M60 52Q90 54 100 22Q68 18 60 52Z" fill="#3DDC84" {...S} /><path d="M26 108Q60 92 94 108Z" fill="#9A6A45" {...S} />
</>;
const Sunflower = () => <>
  <path d="M60 70V112" stroke="#3DA45E" strokeWidth={8} strokeLinecap="round" /><path d="M60 100Q40 96 34 84Q54 84 60 100Z" fill="#5ED07A" {...S} strokeWidth={4} />
  {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx="60" cy="22" rx="9" ry="16" fill="#FFD93D" {...S} strokeWidth={4} transform={`rotate(${i * 36} 60 46)`} />)}
  <circle cx="60" cy="46" r="19" fill="#9A6A45" {...S} />{eyes(44, 7, 3.2)}{smile(54, 5)}
</>;
const Handshake = () => <>
  <path d="M10 46L36 40L58 52L50 76L30 80L10 66Z" fill="#FFD0A6" {...S} /><path d="M110 46L84 40L62 52L70 76L90 80L110 66Z" fill="#E8B98A" {...S} />
  <path d="M40 56L62 48L82 62L60 86Q52 90 46 82L38 70Z" fill="#FFD0A6" {...S} /><path d="M52 74l6 6M60 68l6 6" stroke={O} strokeWidth={4} strokeLinecap="round" />
</>;
const Sleepy = () => <>
  <circle cx="52" cy="68" r="40" fill="#FFD93D" {...S} /><path d="M32 62q8 6 16 0M58 62q8 6 16 0" fill="none" stroke={O} strokeWidth={4.5} strokeLinecap="round" /><path d="M42 84q10 8 20 0" fill="none" stroke={O} strokeWidth={4.5} strokeLinecap="round" />
  <path d="M84 20h16l-16 16h16M96 4h12l-12 12h12" fill="none" stroke={O} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
</>;
const Sparkle = () => <path d="M60 8Q66 54 112 60Q66 66 60 112Q54 66 8 60Q54 54 60 8Z" fill="#FFE14D" {...S} />;
const Butterfly = () => <>
  <path d="M58 60Q20 10 14 46Q12 70 58 66Z" fill="#B77CFF" {...S} /><path d="M62 60Q100 10 106 46Q108 70 62 66Z" fill="#B77CFF" {...S} /><path d="M58 68Q24 76 36 100Q50 104 58 70Z" fill="#FF8FA8" {...S} /><path d="M62 68Q96 76 84 100Q70 104 62 70Z" fill="#FF8FA8" {...S} />
  <rect x="55" y="36" width="10" height="64" rx="5" fill={O} /><path d="M58 38Q50 20 42 18M62 38q8-18 16-20" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
</>;
const Daisy = () => <>
  <path d="M60 66V112" stroke="#3DA45E" strokeWidth={7} strokeLinecap="round" />{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="60" cy="24" rx="11" ry="20" fill="#fff" {...S} strokeWidth={4} transform={`rotate(${i * 45} 60 46)`} />)}<circle cx="60" cy="46" r="14" fill="#FFD93D" {...S} />
</>;
const Tulip = () => <>
  <path d="M60 64V112" stroke="#3DA45E" strokeWidth={7} strokeLinecap="round" /><path d="M60 100Q36 96 32 76Q54 80 60 100Z" fill="#5ED07A" {...S} strokeWidth={4} />
  <path d="M28 26Q28 70 60 70Q92 70 92 26L76 40L60 18L44 40Z" fill="#FF6B8A" {...S} />
</>;
const Ladybug = () => <>
  <path d="M46 24Q40 12 30 12M74 24q6-12 16-12" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" /><circle cx="60" cy="38" r="18" fill="#3A3A4A" {...S} />
  <ellipse cx="60" cy="72" rx="40" ry="38" fill="#FF5A5F" {...S} /><path d="M60 36V110" stroke={O} strokeWidth={4.5} />{[[40, 66], [80, 66], [46, 92], [74, 92]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="7" fill={O} />)}
</>;
const BubbleArt = () => <><circle cx="60" cy="60" r="44" fill="#CDEFFF" fillOpacity=".7" {...S} />{shine('M34 56q2-14 14-22')}</>;
const Shell = () => <>
  <path d="M60 14Q14 24 14 70Q14 104 60 108Q106 104 106 70Q106 24 60 14Z" fill="#FFB3C1" {...S} /><path d="M60 16V106M60 106L30 30M60 106L90 30M60 106L18 62M60 106L102 62" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
</>;
const Rainbow = () => <>
  {['#FF5A5F', '#FFB020', '#FFE14D', '#3DDC84', '#3AA0FF'].map((c, i) => <path key={c} d={`M${10 + i * 9} 96A${50 - i * 9} ${50 - i * 9} 0 0 1 ${110 - i * 9} 96`} fill="none" stroke={c} strokeWidth={10} />)}
  <Blob fill="#fff" items={[[16, 96, 12], [30, 100, 11], [104, 96, 12], [90, 100, 11]]} />
</>;
const Notes = () => <>
  <path d="M42 84V28L96 16V72" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /><path d="M42 84V28L96 16V72" fill="none" stroke="#FFD93D" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  <ellipse cx="30" cy="86" rx="16" ry="12" fill="#B77CFF" {...S} /><ellipse cx="84" cy="74" rx="16" ry="12" fill="#B77CFF" {...S} />
</>;
const Unicorn = () => <>
  <Horse /><path d="M60 -2L69 22H51Z" fill="#FFD93D" {...S} strokeWidth={4} />
  <path d="M42 8Q22 30 30 70M78 8q20 22 12 62" fill="none" stroke="#FF8FD0" strokeWidth={9} strokeLinecap="round" />
</>;
const Lolly = () => <>
  <path d="M60 70V112" stroke={O} strokeWidth={9} strokeLinecap="round" /><circle cx="60" cy="42" r="34" fill="#FF6B8A" {...S} /><circle cx="60" cy="42" r="21" fill="none" stroke="#fff" strokeWidth={6} /><circle cx="60" cy="42" r="8" fill="#fff" />
</>;

/* ---------- home tiles: tools and symbols ---------- */
const Magnifier = () => <><circle cx="50" cy="50" r="32" fill="#E8F8FF" {...S} /><path d="M74 74L106 106" stroke={O} strokeWidth={20} strokeLinecap="round" /><path d="M74 74L106 106" stroke="#FFB020" strokeWidth={9} strokeLinecap="round" />{shine('M30 46q2-12 14-18')}</>;
const Pencil = () => <>
  <path d="M84 12L108 36L44 100L14 106L20 76Z" fill="#FFD93D" {...S} /><path d="M84 12L108 36L96 48L72 24Z" fill="#FF8FA8" {...S} /><path d="M20 76L44 100L14 106Z" fill="#FFD0A6" {...S} /><path d="M17 94l-3 12 12-3z" fill={O} /><path d="M70 28L94 52" stroke={O} strokeWidth={4} />
</>;
const Plus = () => <><circle cx="60" cy="60" r="46" fill="#3AA0FF" {...S} /><path d="M60 34V86M34 60H86" stroke="#fff" strokeWidth={14} strokeLinecap="round" />{shine('M30 50q2-12 12-18')}</>;
const Times = () => <><circle cx="60" cy="60" r="46" fill="#B77CFF" {...S} /><path d="M40 40L80 80M80 40L40 80" stroke="#fff" strokeWidth={14} strokeLinecap="round" /></>;
const Headphones = () => <>
  <path d="M22 72V58Q22 18 60 18Q98 18 98 58V72" fill="none" stroke={O} strokeWidth={17} strokeLinecap="round" /><path d="M22 72V58Q22 18 60 18Q98 18 98 58V72" fill="none" stroke="#FF6B8A" strokeWidth={7} strokeLinecap="round" />
  <rect x="10" y="62" width="28" height="44" rx="12" fill="#4CC9F0" {...S} /><rect x="82" y="62" width="28" height="44" rx="12" fill="#4CC9F0" {...S} />
</>;
const Palette = () => <>
  <path d="M60 10C26 10 8 36 12 62C16 90 44 110 66 106C80 104 70 90 78 84C86 78 108 88 110 66C112 34 92 10 60 10Z" fill="#F2C48A" {...S} />
  <circle cx="38" cy="44" r="9" fill="#FF5A5F" {...S} strokeWidth={3.5} /><circle cx="64" cy="32" r="9" fill="#FFE14D" {...S} strokeWidth={3.5} /><circle cx="88" cy="48" r="9" fill="#3DDC84" {...S} strokeWidth={3.5} /><circle cx="30" cy="72" r="9" fill="#3AA0FF" {...S} strokeWidth={3.5} /><circle cx="56" cy="92" r="9" fill="#fff" {...S} strokeWidth={3.5} />
</>;
const PianoBig = () => <>
  <rect x="8" y="24" width="104" height="72" rx="12" fill="#fff" {...S} /><path d="M32 96V24M56 96V24M80 96V24" stroke={O} strokeWidth={4} />
  {[26, 50, 86].map(x => <rect key={x} x={x - 8} y="24" width="16" height="42" rx="4" fill={O} />)}
</>;
const Cards = () => <>
  <rect x="14" y="26" width="60" height="80" rx="10" fill="#FF6B8A" {...S} transform="rotate(-12 44 66)" />
  <rect x="46" y="14" width="60" height="80" rx="10" fill="#fff" {...S} transform="rotate(10 76 54)" /><g transform="rotate(10 76 54)"><path d="M76 66q-14-10-10-18q5-5 10 0q5-5 10 0q4 8-10 18z" fill="#FF5A5F" {...S} strokeWidth={3.5} /></g>
</>;
const Puzzle = () => <path d="M14 36H42Q36 18 52 14Q68 18 62 36H90V62Q108 56 112 72Q108 88 90 82V108H14Z" fill="#3DDC84" {...S} />;
const AaText = () => <>
  <text x="14" y="86" fontSize="76" fontWeight="900" fill="#FF6B8A" stroke={O} strokeWidth="4.5" paintOrder="stroke" fontFamily="ui-rounded,Nunito,system-ui,sans-serif">A</text>
  <text x="68" y="100" fontSize="52" fontWeight="900" fill="#FFD93D" stroke={O} strokeWidth="4" paintOrder="stroke" fontFamily="ui-rounded,Nunito,system-ui,sans-serif">a</text>
</>;
const SpeakerBig = () => <>
  <path d="M10 44H36L66 16V104L36 76H10Z" fill="#4CC9F0" {...S} />
  <path d="M82 40Q96 60 82 80M96 26Q122 60 96 94" fill="none" stroke={O} strokeWidth={9} strokeLinecap="round" />
  <path d="M82 40Q96 60 82 80M96 26Q122 60 96 94" fill="none" stroke="#FFD93D" strokeWidth={4} strokeLinecap="round" />
</>;
export const Chick = () => <>
  <path d="M60 14Q54 2 46 6M60 14Q64 0 74 4" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
  <ellipse cx="60" cy="66" rx="46" ry="42" fill="#FFD93D" {...S} />{eyes(58, 20, 6)}{cheeks(74, 32)}
  <path d="M50 70h20l-10 14z" fill="#FF9A3C" {...S} strokeWidth={4} /><path d="M46 108v8M74 108v8" stroke="#FF9A3C" strokeWidth={6} strokeLinecap="round" />
</>;

const MonkeyHide = () => <>
  <circle cx="18" cy="60" r="14" fill="#A5693F" {...S} /><circle cx="102" cy="60" r="14" fill="#A5693F" {...S} /><circle cx="18" cy="60" r="7" fill="#FFD8AE" /><circle cx="102" cy="60" r="7" fill="#FFD8AE" />
  <circle cx="60" cy="54" r="40" fill="#A5693F" {...S} />
  <Blob fill="#FFD8AE" items={[[46, 54, 17], [74, 54, 17], [60, 74, 24, 20]]} />
  <circle cx="54" cy="70" r="2.5" fill={O} /><circle cx="66" cy="70" r="2.5" fill={O} /><path d="M50 84q10 8 20 0" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
  <circle cx="42" cy="52" r="17" fill="#F0C896" {...S} /><circle cx="78" cy="52" r="17" fill="#F0C896" {...S} />
  <path d="M36 40v10M43 38v12M50 40v10M70 40v10M77 38v12M84 40v10" stroke="#8A5530" strokeWidth={3.5} strokeLinecap="round" />
</>;
export const TOOL_ART = { MonkeyHide, Magnifier, Pencil, Plus, Times, Headphones, Palette, PianoBig, Cards, Puzzle, AaText, SpeakerBig, Chick };

/* Steps and props for Daily Life, Nature, Clock and the sorting games */
const Palms = () => <>
  <path d="M14 112V84Q10 66 22 62V46q0-7 6-7t6 7V38q0-7 6-7t6 7v10q0-6 5-6t5 6v36Q54 100 46 112Z" fill={SKIN} {...S} strokeWidth={4} />
  <path d="M106 112V84Q110 66 98 62V46q0-7-6-7t-6 7V38q0-7-6-7t-6 7v10q0-6-5-6t-5 6v36Q66 100 74 112Z" fill={SKIN} {...S} strokeWidth={4} />
</>;
const drop = (x: number, y: number, k = 1) => <path key={`${x},${y}`} d={`M${x} ${y}q${8 * k} ${11 * k} 0 ${17 * k}q${-8 * k} ${-6 * k} 0 ${-17 * k}`} fill="#4CC9F0" stroke={O} strokeWidth={3} strokeLinejoin="round" />;
const Faucet = () => <path d="M36 6h34q16 0 16 14v8H70v-6H36Z" fill="#C9D6DF" {...S} strokeWidth={4} />;
const HandsWet = () => <><g transform="translate(0 14) scale(1 .9)"><Palms /></g><Faucet />{drop(78, 32)}{drop(60, 40)}{drop(36, 34)}</>;
const HandsSoap = () => <><Palms /><rect x="36" y="64" width="48" height="26" rx="12" fill="#FF8FA8" {...S} strokeWidth={4} />{shine('M46 72h14')}
  {[[24, 26, 11], [48, 16, 8], [76, 20, 12], [100, 32, 9], [60, 48, 9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#EAF8FF" {...S} strokeWidth={3.5} />)}</>;
const HandsRinse = () => <><g transform="translate(0 14) scale(1 .9)"><Palms /></g><Faucet /><path d="M70 30h16v40q-8 10-16 0Z" fill="#8EDCF7" {...S} strokeWidth={3.5} /><path d="M16 100q22-12 44 0t44 0v16H16Z" fill="#4CC9F0" {...S} strokeWidth={4} />{drop(26, 34)}{drop(50, 46)}</>;
const HandsDry = () => <><Palms /><path d="M12 66h96v42q-12 8-24 0t-24 0t-24 0t-24 0Z" fill="#FFD93D" {...S} strokeWidth={4} /><path d="M14 80h92M14 92h92" stroke="#fff" strokeWidth={5} /></>;
const brushBody = <><rect x="10" y="68" width="100" height="15" rx="7" fill="#4CC9F0" {...S} strokeWidth={4} /><path d="M14 50h36v18H14Z" fill="#fff" {...S} strokeWidth={4} /><path d="M23 52v14M32 52v14M41 52v14" stroke={O} strokeWidth={2.5} /></>;
const Toothbrush = () => brushBody;
const BrushPaste = () => <>{brushBody}<path d="M14 50q-4-12 8-12q2-10 12-6q14-2 14 10q4 6 0 8Z" fill="#FF8FA8" {...S} strokeWidth={4} /><g transform="rotate(20 84 28)"><path d="M62 14h40v28H62Z" fill="#3DDC84" {...S} strokeWidth={4} /><path d="M48 22h14v12H48Z" fill="#fff" {...S} strokeWidth={4} /></g></>;
const BrushTeeth = () => <><circle cx="60" cy="58" r="46" fill={SKIN} {...S} />{eyes(46, 18, 5)}<path d="M32 66h56q-4 26-28 26T32 66Z" fill="#fff" {...S} strokeWidth={4} /><path d="M46 67v20M60 67v24M74 67v20" stroke={O} strokeWidth={2.5} /><g transform="translate(38 44) rotate(-8 40 40) scale(.8)">{brushBody}</g></>;
const RinseCup = () => <><path d="M34 34h52l-7 72H41Z" fill="#FFB547" {...S} /><ellipse cx="60" cy="34" rx="26" ry="8" fill="#8EDCF7" {...S} strokeWidth={4} />{drop(26, 12)}{drop(60, 4)}{drop(94, 12)}</>;
const Spoon = () => <><ellipse cx="38" cy="36" rx="20" ry="25" transform="rotate(-40 38 36)" fill="#C9D6DF" {...S} /><path d="M54 52L102 104" stroke={O} strokeWidth={15} strokeLinecap="round" /><path d="M54 52L102 104" stroke="#C9D6DF" strokeWidth={6} strokeLinecap="round" /></>;
const Soil = ({ hole = false }: { hole?: boolean }) => <path d={hole ? 'M6 82h30q4 22 24 22t24-22h30v30H6Z' : 'M6 112q0-30 54-30t54 30Z'} fill="#A5693F" {...S} />;
const Dig = () => <><Soil hole /><g transform="rotate(28 70 50)"><path d="M70 8v46" stroke={O} strokeWidth={13} strokeLinecap="round" /><path d="M70 8v46" stroke="#FFB547" strokeWidth={5} strokeLinecap="round" /><path d="M54 50h32v20q-4 18-16 22q-12-4-16-22Z" fill="#C9D6DF" {...S} /></g></>;
const SowSeed = () => <><Soil hole /><path d="M60 46q18 22 0 36q-18-14 0-36Z" fill="#FFD93D" {...S} strokeWidth={4} /><path d="M60 8v22M50 22l10 10l10-10" fill="none" stroke="#FF6B8A" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></>;
const WaterCan = () => <><path d="M42 40h48v54H42Z" fill="#3AA0FF" {...S} /><path d="M50 40q16-30 32 0" fill="none" {...S} /><path d="M90 50q22 2 20 22t-20 14" fill="none" {...S} /><path d="M42 74L16 48" stroke={O} strokeWidth={15} strokeLinecap="round" /><path d="M42 74L16 48" stroke="#3AA0FF" strokeWidth={6} strokeLinecap="round" />{drop(10, 62)}{drop(24, 78)}{drop(8, 90)}</>;
const Banana = () => <><path d="M26 22q-6 66 46 78q24 4 34-10q-40 0-54-32q-6-16-10-38Z" fill="#FFE14D" {...S} /><path d="M26 22l4-10h10l2 10Z" fill="#8A5530" {...S} strokeWidth={4} />{shine('M36 40q4 26 20 40')}</>;
const Mango = () => <><path d="M62 24q40 2 40 40q0 38-40 40q-44 0-44-36q0-28 44-44Z" fill="#FFB547" {...S} /><path d="M62 24q2-14 24-16q-2 18-24 16Z" fill="#3DDC84" {...S} strokeWidth={4} />{shine('M34 62q4-12 14-18')}</>;
const Grapes = () => <><path d="M60 26V10" {...S} /><path d="M60 18q10-14 28-8q-6 16-28 8Z" fill="#3DDC84" {...S} strokeWidth={4} /><Blob fill="#B77CFF" items={[[36, 42, 14], [60, 40, 14], [84, 42, 14], [48, 64, 14], [72, 64, 14], [60, 88, 14]]} /></>;

const REG: Record<string, () => ReactElement> = {
  'hands-wet': HandsWet, 'hands-soap': HandsSoap, 'hands-rinse': HandsRinse, 'hands-dry': HandsDry, 'brush-paste': BrushPaste, 'brush-teeth': BrushTeeth, 'rinse-cup': RinseCup,
  dig: Dig, 'sow-seed': SowSeed, 'water-can': WaterCan, '🪥': Toothbrush, '🥄': Spoon, '🍌': Banana, '🥭': Mango, '🍇': Grapes, '🐤': () => <Chick />, '🐄': Cow,
  '🐮': Cow, '🐶': Dog, '🐱': Cat, '🦆': Duck, '🐑': Sheep, '🦁': Lion, '🐷': Pig, '🐸': Frog, '🐴': Horse, '🐓': Rooster, '🫏': Donkey, '🦉': Owl,
  '🐍': Snake, '🐝': Bee, '🐭': Mouse, '🐘': Elephant, '🐵': Monkey, '🐺': Wolf, '🦃': Turkey, '🐦': Bird, '🐼': Panda, '🐯': Tiger, '🐙': Octopus,
  '🐰': Rabbit, '🦊': Fox, '🐐': Goat, '🦓': Zebra, '🐟': Fish,
  '🍎': Apple, '⚽': Ball, '🥚': Egg, '🎩': Hat, '🍦': IceCream, '🍯': Jam, '🪁': Kite, '🌙': Moon, '🪺': Nest, '🍊': Orange, '👑': Crown, '☀': Sun,
  '🌳': Tree, '☂': Umbrella, '🚐': Van, '💧': Water, '🪀': YoYo,
  '👀': Eyes, '👁': Eyes, '👂': Ear, '👃': Nose, '👄': Mouth, '👅': Tongue, '🦷': Tooth, '✋': Hand, '💪': Arm, '🦵': Leg, '🦶': Foot, '🧠': Brain, '🫀': Heart, '🫁': Lungs, '🦴': Bone,
  '🔴': dot('#FF5A5F'), '🔵': dot('#3AA0FF'), '🟢': dot('#3DDC84'), '🟡': dot('#FFE14D'), '🟣': dot('#B77CFF'),
  '⭐': Star, '🚗': Car, '🚌': Bus, '⛵': Boat, '🚣': Boat, '✈': Plane, '🚆': Train, '📖': Book, '🎒': Bag, '☕': Cup, '👕': Shirt, '👟': Shoe, '🧦': Sock, '🕒': Clock,
  '💡': Lamp, '🛏': Bed, '🚪': Door, '🥁': Drum, '🧱': Block, '🥛': Milk, '🍞': Bread, '🍚': Rice, '🐻': Bear, '🎈': Balloon,
  '☁': Cloud, '🌤': SunCloud, '🌧': Rain, '🌱': Seedling, '🌻': Sunflower, '🤝': Handshake, '😴': Sleepy, '✨': Sparkle, '🌟': Star, '🦋': Butterfly, '🌼': Daisy, '🌷': Tulip,
  '🐞': Ladybug, '🫧': BubbleArt, '🐚': Shell, '🌈': Rainbow, '🎵': Notes, '🎶': Notes, '🦄': Unicorn, '🍭': Lolly, '🕊': Bird
};
/** Emoji with the variation selector removed, so '☀️' and '☀' find the same picture. */
export const picKey = (e: string) => e.replace(/️/g, '');
export const hasPic = (e?: string) => !!e && picKey(e) in REG;
export const picFor = (e: string) => REG[picKey(e)];
