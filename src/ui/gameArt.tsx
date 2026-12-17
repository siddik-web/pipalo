const O = '#27415A';
const S = { stroke: O, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const Basket = ({ color = '#FFB547' }: { color?: string }) => <>
  <path d="M26 54Q30 12 60 12T94 54" fill="none" stroke={O} strokeWidth={15} /><path d="M26 54Q30 12 60 12T94 54" fill="none" stroke={color} strokeWidth={6} />
  <path d="M14 56h92l-12 54H26Z" fill={color} {...S} /><path d="M20 74h80M24 92h72M44 58l4 50M76 58l-4 50" stroke={O} strokeWidth={2.5} opacity=".35" /><rect x="8" y="48" width="104" height="15" rx="7" fill={color} {...S} />
</>;
const Bucket = ({ paint = '#B77CFF' }: { paint?: string }) => <>
  <path d="M20 40Q60-18 100 40" fill="none" {...S} /><path d="M18 40h84l-10 70H28Z" fill="#C9D6DF" {...S} /><ellipse cx="60" cy="40" rx="42" ry="13" fill={paint} {...S} />
  <path d="M34 48q2 26 8 26t6-22q2 36 8 36t8-36" fill={paint} stroke={paint} strokeWidth={4} strokeLinejoin="round" />
</>;
const Lines = () => <>
  <path d="M34 28L86 90M34 90L86 28" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
  {[['#FF6B8A', 22, 28], ['#3AA0FF', 22, 90], ['#3AA0FF', 98, 28], ['#FF6B8A', 98, 90]].map(([c, x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="18" fill={c as string} {...S} />)}
</>;
const Pattern = () => <>
  <circle cx="22" cy="60" r="16" fill="#FF6B8A" {...S} /><rect x="44" y="44" width="32" height="32" rx="5" fill="#3AA0FF" {...S} /><circle cx="98" cy="60" r="16" fill="#FF6B8A" {...S} />
</>;
const Shadow = () => <>
  <path d="M26 40L34 10L52 26h16L86 10l8 30q10 16 4 34q-8 32-38 32T22 74q-6-18 4-34Z" fill={O} /><text x="60" y="80" textAnchor="middle" fontSize="46" fontWeight="900" fill="#fff">?</text>
</>;
/** Engine and wagon share a 120x120 box; the wagon's letter is drawn as text over it. */
const Engine = () => <>
  <path d="M14 34h42v50H14Z" fill="#FF6B8A" {...S} /><path d="M56 52h48q8 16 0 32H56Z" fill="#FF6B8A" {...S} /><rect x="24" y="42" width="22" height="18" rx="4" fill="#EAF8FF" {...S} strokeWidth={4} />
  <path d="M8 34h54M80 52V30h16v22" fill="#FFD93D" {...S} /><circle cx="92" cy="64" r="3.5" fill={O} /><path d="M78 72q8 7 16 0" fill="none" {...S} strokeWidth={4} />
  <circle cx="32" cy="92" r="13" fill="#FFD93D" {...S} /><circle cx="82" cy="92" r="13" fill="#FFD93D" {...S} />
</>;
const Wagon = ({ color }: { color: string }) => <>
  <path d="M0 80h12M108 80h12" {...S} /><rect x="8" y="22" width="104" height="64" rx="12" fill={color} {...S} /><circle cx="34" cy="94" r="12" fill="#fff" {...S} /><circle cx="86" cy="94" r="12" fill="#fff" {...S} />
</>;
const TopHat = ({ color }: { color: string }) => <>
  <path d="M30 84L34 22q26-12 52 0l4 62Z" fill={color} {...S} /><path d="M30 66h60l1 16H29Z" fill="#FFD93D" {...S} strokeWidth={4} /><ellipse cx="60" cy="90" rx="54" ry="13" fill={color} {...S} />
  <path d="M60 30l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff" />
</>;

export const GAME_ART = { Basket, Bucket, Lines, Pattern, Shadow, Engine, Wagon, TopHat };
