import { hasPic, picFor } from './pics';
export { hasPic };

/** A friendly outlined illustration for an emoji key; falls back to the emoji itself when there is no drawing yet. */
export function Pic({ e, className = '' }: { e: string; className?: string }) {
  const Art = hasPic(e) ? picFor(e) : null;
  return Art
    ? <svg className={`pic ${className}`} viewBox="0 0 120 120" aria-hidden="true" focusable="false"><Art /></svg>
    : <span className={`pic em ${className}`} aria-hidden="true">{e}</span>;
}

/** Picture when we have one, otherwise the text itself (letters, words). */
export const PicOrText = ({ v }: { v: string }) => hasPic(v) ? <Pic e={v} /> : <>{v}</>;
