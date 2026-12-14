import { ArrowLeft, ArrowRight, Speaker } from './Icons';

/** Chunky 3D controls, styled like the home tiles (see `.kbtn` in styles.css). Colours come from the activity theme. */
export const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button className="kbtn back" aria-label="Back" onClick={onClick}><ArrowLeft /></button>
);
export const SayButton = ({ onClick, label = 'Listen' }: { onClick: () => void; label?: string }) => (
  <button className="kbtn say" aria-label={label} onClick={onClick}><Speaker /></button>
);
export const NextButton = ({ onClick, label = 'Next', disabled }: { onClick: () => void; label?: string; disabled?: boolean }) => (
  <button className="kbtn next" aria-label={label} disabled={disabled} onClick={onClick}><ArrowRight /></button>
);
export const PrevButton = ({ onClick, label = 'Previous' }: { onClick: () => void; label?: string }) => (
  <button className="kbtn prev" aria-label={label} onClick={onClick}><ArrowLeft /></button>
);
