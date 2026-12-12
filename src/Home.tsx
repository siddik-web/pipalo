import { useState } from 'react';
import { useStore } from './store';
import { ACTIVITIES, GROUP_LABEL, Group, GROUP_LANG, isFree } from './data/registry';
import { Paywall } from './Paywall';
import { PinPad } from './Parent';
import { ToddlerHome } from './ToddlerHome';

type Section = 'home' | 'learn' | 'play' | 'rewards';
const ORDER: Group[] = ['letters', 'numbers', 'bn', 'ja', 'ko', 'art', 'play'];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export function Home({ onOpen, onParent }: { onOpen: (id: string) => void; onParent: () => void }) {
  const { age, langs, disabled, pin, childLock, profiles, activeProfile, stars, plus, best, progress } = useStore();
  const myBest = best[activeProfile] ?? {};
  const myProgress = progress[activeProfile] ?? {};
  const me = profiles.find(p => p.id === activeProfile);
  const myStars = stars[activeProfile] ?? 0;
  const [gate, setGate] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const [section, setSection] = useState<Section>('home');

  if (age === '2-3') return <ToddlerHome onOpen={onOpen} onParent={onParent} />;

  const visible = ACTIVITIES.filter(a => {
    if (disabled.includes(a.id)) return false;
    const gl = GROUP_LANG[a.group];
    if (gl && !langs.includes(gl)) return false;
    if (a.group === 'letters' && !langs.includes('en') && a.id !== 'writing-board') return false;
    return true;
  });

  const groups = section === 'play' ? ['art', 'play'] as Group[]
    : section === 'learn' ? ['letters', 'numbers', 'bn', 'ja', 'ko'] as Group[]
    : section === 'home' ? ['letters', 'numbers', 'play'] as Group[]
    : ORDER;
  const sorted = (items: typeof visible) => [...items].sort((x, y) =>
    Number(y.ages.includes(age)) - Number(x.ages.includes(age)) ||
    (myProgress[y.id] ?? 0) - (myProgress[x.id] ?? 0)
  );
  const featured = visible.find(a => a.id === 'alphabet') ?? visible[0];
  const alphabet = visible.find(a => a.id === 'alphabet');
  const tried = Object.keys(myProgress).length;
  const sessions = Object.values(myProgress).reduce((sum, n) => sum + n, 0);
  const openActivity = (id: string) => (plus || isFree(id) ? onOpen(id) : setPaywall(true));

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <div className="home-brand">
          <span className="home-mascot" aria-hidden="true">🐥</span>
          <div><div className="home-wordmark">pipalo<span>•</span></div><div className="home-kicker">LITTLE STEPS, BIG DISCOVERIES</div></div>
        </div>
        <div className="home-actions">
          <div className="home-star-count" aria-label={`${myStars} stars earned`}>⭐ <span>{myStars}</span></div>
          <button className="home-parent" onClick={() => (childLock ? setGate(true) : onParent())} aria-label="Open parent area">🔒 <span>Parents</span></button>
        </div>
      </header>

      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow">{greeting()}{me?.name ? `, ${me.name}` : ''}!</span>
          <h1>Ready to explore?</h1>
          <p>Choose something fun to learn today.</p>
          <button className="welcome-cta" onClick={() => featured && openActivity(featured.id)}>Let’s play <span>→</span></button>
        </div>
        <div className="welcome-art" aria-hidden="true"><span className="sun">☀️</span><span className="rainbow">🌈</span><span className="welcome-bird">🐥</span><span className="sparkle sparkle-one">✦</span><span className="sparkle sparkle-two">✧</span></div>
      </section>

      {section === 'home' && alphabet && (
        <section className="continue-card">
          <div className="continue-icon">🔤</div>
          <div className="continue-copy"><span className="eyebrow">A LITTLE MORE PRACTICE</span><strong>Alphabet adventure</strong><span>Letters are waiting for you!</span></div>
          <button aria-label="Start alphabet" onClick={() => openActivity('alphabet')}>▶</button>
        </section>
      )}

      <div className="home-section-heading">
        <div><span className="eyebrow">{section === 'rewards' ? 'LOOK HOW FAR YOU’VE COME' : 'PICK YOUR ADVENTURE'}</span><h2>{section === 'rewards' ? 'Your rewards' : section === 'play' ? 'Play and create' : section === 'learn' ? 'Explore learning' : 'What shall we do?'}</h2></div>
        {section !== 'rewards' && <span className="home-age">{age} years</span>}
      </div>

      {section === 'rewards' ? (
        <section className="rewards-panel">
          <div className="reward-total"><span>⭐</span><div><strong>{myStars}</strong><small>stars collected</small></div></div>
          <div className="reward-stats"><div><strong>{tried}</strong><span>activities tried</span></div><div><strong>{sessions}</strong><span>play sessions</span></div></div>
          <h3>Best results</h3>
          {Object.entries(myBest).filter(([, n]) => n > 0).length === 0 && <p className="home-empty">Your stars will appear here as you play. Have fun exploring!</p>}
          {Object.entries(myBest).filter(([, n]) => n > 0).map(([id, n]) => {
            const activity = ACTIVITIES.find(a => a.id === id);
            return <div className="reward-result" key={id}><span>{activity?.emoji ?? '🌟'} {activity?.title.en ?? id}</span><strong>{'★'.repeat(n)}{'☆'.repeat(3 - n)}</strong></div>;
          })}
        </section>
      ) : (
        <div className="home-groups">
          {groups.map(g => {
            const items = sorted(visible.filter(a => a.group === g));
            if (!items.length) return null;
            return <section className="activity-section" key={g}>
              <div className="activity-heading"><h3>{GROUP_LABEL[g]}</h3><span>{items.length} activities</span></div>
              <div className="activity-grid">
                {items.map(a => (
                  <button key={a.id} className="activity-card" style={{ '--activity-color': a.color } as React.CSSProperties} onClick={() => openActivity(a.id)}>
                    <span className="activity-art">{a.emoji}</span>
                    <span className="activity-name">{GROUP_LANG[a.group] ? (a.title[GROUP_LANG[a.group]!] ?? a.title.en) : a.title.en}</span>
                    <span className="activity-meta">{myBest[a.id] ? '★'.repeat(myBest[a.id]) : 'Tap to explore'}{!plus && !isFree(a.id) ? ' · 🔒' : ''}</span>
                    <span className="activity-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            </section>;
          })}
        </div>
      )}

      {paywall && <Paywall onClose={() => setPaywall(false)} />}
      {gate && <div className="lock"><PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setGate(false); onParent(); }} onCancel={() => setGate(false)} /></div>}

      <nav className="pipalo-nav" aria-label="Main navigation">
        <button className={section === 'home' ? 'active' : ''} onClick={() => setSection('home')}><span>⌂</span><small>Home</small></button>
        <button className={section === 'learn' ? 'active' : ''} onClick={() => setSection('learn')}><span>📚</span><small>Learn</small></button>
        <button className={section === 'play' ? 'active' : ''} onClick={() => setSection('play')}><span>🎨</span><small>Play</small></button>
        <button className={section === 'rewards' ? 'active' : ''} onClick={() => setSection('rewards')}><span>⭐</span><small>Rewards</small></button>
      </nav>
    </div>
  );
}
