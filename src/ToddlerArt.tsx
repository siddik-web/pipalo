import type { ReactElement } from 'react';

/** Bold, picture-only artwork for the toddler home tiles. All shapes use a thick dark-ish outline and flat bright fills. */
const O = '#27415A'; // outline ink, matches --ink
const S = { stroke: O, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const Cow = () => (
  <>
    <ellipse cx="22" cy="40" rx="11" ry="7" fill="#FFF" {...S} transform="rotate(-25 22 40)" />
    <ellipse cx="98" cy="40" rx="11" ry="7" fill="#FFF" {...S} transform="rotate(25 98 40)" />
    <path d="M36 28 L30 8 M84 28 L90 8" {...S} strokeWidth={7} fill="none" stroke="#F2E3C0" />
    <rect x="22" y="24" width="76" height="76" rx="34" fill="#FFF" {...S} />
    <path d="M28 40c8-12 24-14 30-4-4 12-18 16-30 4z" fill="#3A3A4A" />
    <path d="M88 44c6 8 4 18-6 22-6-8-4-18 6-22z" fill="#3A3A4A" />
    <ellipse cx="60" cy="82" rx="30" ry="20" fill="#FFB3C1" {...S} />
    <ellipse cx="50" cy="82" rx="4.5" ry="6.5" fill={O} /><ellipse cx="70" cy="82" rx="4.5" ry="6.5" fill={O} />
    <circle cx="44" cy="54" r="7" fill={O} /><circle cx="76" cy="54" r="7" fill={O} />
    <circle cx="46" cy="52" r="2.5" fill="#fff" /><circle cx="78" cy="52" r="2.5" fill="#fff" />
  </>
);

const Bubbles = () => (
  <>
    {[[42, 72, 32, '#7FD6FF'], [82, 46, 24, '#C6A6FF'], [78, 90, 16, '#9BF0D0'], [40, 24, 12, '#FFD6F0']].map(([x, y, r, c], i) => (
      <g key={i}>
        <circle cx={x as number} cy={y as number} r={r as number} fill={c as string} fillOpacity=".75" {...S} />
        <path d={`M${(x as number) - (r as number) * 0.5} ${(y as number) - (r as number) * 0.1} a${(r as number) * 0.55} ${(r as number) * 0.55} 0 0 1 ${(r as number) * 0.4} ${-(r as number) * 0.4}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </g>
    ))}
  </>
);

const Colors = () => (
  <>
    {['#FF5A5F', '#FFB020', '#FFE14D', '#3DDC84', '#3AA0FF'].map((c, i) => (
      <path key={c} d={`M${12 + i * 8} 84 A${48 - i * 8} ${48 - i * 8} 0 0 1 ${108 - i * 8} 84`} fill="none" stroke={c} strokeWidth={9} />
    ))}
    <g transform="rotate(-20 60 100)">
      <rect x="34" y="82" width="18" height="30" rx="5" fill="#FF5A5F" {...S} strokeWidth={4} />
      <rect x="58" y="82" width="18" height="30" rx="5" fill="#3AA0FF" {...S} strokeWidth={4} />
      <rect x="82" y="82" width="18" height="30" rx="5" fill="#FFE14D" {...S} strokeWidth={4} />
    </g>
  </>
);

const Shapes = () => (
  <>
    <circle cx="36" cy="40" r="24" fill="#FF5A5F" {...S} />
    <rect x="66" y="18" width="42" height="42" rx="8" fill="#FFE14D" {...S} />
    <path d="M60 106 L30 58 L90 58 Z" transform="translate(0 4)" fill="#3DDC84" {...S} />
    <path d="M100 70 l6 12 13 2 -10 9 3 13 -12 -7 -12 7 3 -13 -10 -9 13 -2z" transform="translate(-4 8) scale(.85)" fill="#3AA0FF" {...S} />
  </>
);

const Hand = () => (
  <>
    <path d="M30 70 V34 a8 8 0 0 1 16 0 V56 V22 a8 8 0 0 1 16 0 V56 V26 a8 8 0 0 1 16 0 V60 V40 a8 8 0 0 1 16 0 V76 C94 100 82 112 62 112 C44 112 34 100 30 86 L22 66 a8 8 0 0 1 14-6 Z" fill="#FFD0A6" {...S} />
    <circle cx="46" cy="90" r="0" />
    <path d="M54 6 l4 8 9 1 -7 6 2 9 -8-5 -8 5 2-9 -7-6 9-1z" fill="#FFE14D" {...S} strokeWidth={3} transform="translate(-6 -2) scale(.8)" />
  </>
);

const Numbers = () => (
  <>
    {[["1", 2, '#FF5A5F', -8], ['2', 42, '#FFB020', 4], ["3", 82, '#3AA0FF', -4]].map(([t, x, c, r]) => (
      <g key={t as string} transform={`rotate(${r} ${(x as number) + 16} 60)`}>
        <rect x={x as number} y="18" width="34" height="84" rx="10" fill={c as string} {...S} />
        <text x={(x as number) + 17} y="76" textAnchor="middle" fontSize="48" fontWeight="900" fill="#fff" stroke={O} strokeWidth="2.5" paintOrder="stroke" fontFamily="ui-rounded,Nunito,system-ui,sans-serif">{t as string}</text>
      </g>
    ))}
  </>
);

/** Colourful toy alphabet blocks, not a grey keycap. */
const Blocks = () => (
  <>
    {[['A', 2, 46, '#FF5A5F', -8], ['B', 44, 30, '#FFE14D', 5], ['C', 80, 46, '#3AA0FF', -4]].map(([t, x, y, c, r]) => (
      <g key={t as string} transform={`rotate(${r} ${(x as number) + 18} ${(y as number) + 18})`}>
        <rect x={x as number} y={(y as number) + 5} width="38" height="38" rx="9" fill="rgba(0,0,0,.2)" />
        <rect x={x as number} y={y as number} width="38" height="38" rx="9" fill={c as string} {...S} />
        <text x={(x as number) + 19} y={(y as number) + 30} textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff" stroke={O} strokeWidth="2" paintOrder="stroke" fontFamily="ui-rounded,Nunito,system-ui,sans-serif">{t as string}</text>
      </g>
    ))}
    <rect x="22" y="84" width="38" height="30" rx="8" fill="#3DDC84" {...S} />
    <text x="41" y="107" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff" stroke={O} strokeWidth="2" paintOrder="stroke" fontFamily="ui-rounded,Nunito,system-ui,sans-serif">D</text>
    <rect x="64" y="84" width="38" height="30" rx="8" fill="#B07CFF" {...S} />
    <text x="83" y="107" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff" stroke={O} strokeWidth="2" paintOrder="stroke" fontFamily="ui-rounded,Nunito,system-ui,sans-serif">E</text>
  </>
);

const ART: Record<string, () => ReactElement> = {
  'animal-sounds': Cow, 'bubble-pop': Bubbles, 'color-tap': Colors, shapes: Shapes,
  'body-parts': Hand, numbers: Numbers, alphabet: Blocks,
};

export const hasToddlerArt = (id: string) => id in ART;
export function ToddlerArt({ id, className = 'tart' }: { id: string; className?: string }) {
  const Art = ART[id];
  return Art ? <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false"><Art /></svg> : null;
}
