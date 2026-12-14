import { useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { PinPad } from './Parent';
import { LockIcon } from './ui/Icons';

/** The only way into the parent area: hold for 1.5 seconds, then the PIN. */
export function ParentHold({ onParent, className }: { onParent: () => void; className: string }) {
  const { pin, childLock } = useStore();
  const [gate, setGate] = useState(false);
  const hold = useRef<number>();
  const start = () => { hold.current = window.setTimeout(() => (childLock ? setGate(true) : onParent()), 1500); };
  const stop = () => window.clearTimeout(hold.current);
  useEffect(() => stop, []);
  return (
    <>
      <button className={className} aria-label="Parents: press and hold" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}><LockIcon /></button>
      {gate && (
        <div className="lock">
          <PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setGate(false); onParent(); }} onCancel={() => setGate(false)} />
        </div>
      )}
    </>
  );
}
