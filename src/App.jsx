import React from 'react';

const activities = [
  {
    icon: '📖',
    title: 'Read a little',
    description: 'Pick a story and practice reading.',
    color: 'peach',
  },
  {
    icon: '🔤',
    title: 'Word of the day',
    description: 'Meet a new word and say it out loud.',
    color: 'blue',
  },
  {
    icon: '⭐',
    title: 'Earn a sticker',
    description: 'Every bit of practice is worth celebrating!',
    color: 'yellow',
  },
];

function App() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="First Grade Literacy Companion home">
          <span className="brand-icon" aria-hidden="true">📚</span>
          <span>Little Book Club</span>
        </a>
        <span className="welcome-pill">A happy place to learn</span>
      </header>

      <section className="hero" id="home" aria-labelledby="welcome-heading">
        <div className="hero-copy">
          <p className="eyebrow">READ · PLAY · GROW</p>
          <h1 id="welcome-heading">Every word is an adventure!</h1>
          <p className="hero-description">
            Read a story, discover a new word, and celebrate what you learn.
          </p>
          <button className="start-button" type="button" onClick={() => document.getElementById('activities')?.scrollIntoView({ behavior: 'smooth' })}>
            Let&apos;s explore <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="sun">☀️</span>
          <span className="book">📕</span>
          <span className="sparkle sparkle-one">✦</span>
          <span className="sparkle sparkle-two">✦</span>
        </div>
      </section>

      <section className="activities" id="activities" aria-labelledby="activities-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR NEXT ADVENTURE</p>
            <h2 id="activities-heading">What would you like to do?</h2>
          </div>
          <span className="sticker-count" aria-label="You have zero stickers">
            <span aria-hidden="true">🌟</span> 0 stickers
          </span>
        </div>
        <div className="activity-grid">
          {activities.map((activity) => (
            <article className={`activity-card ${activity.color}`} key={activity.title}>
              <span className="activity-icon" aria-hidden="true">{activity.icon}</span>
              <h3>{activity.title}</h3>
              <p>{activity.description}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer-note">
        <span aria-hidden="true">🌱</span> Small steps make strong readers.
      </footer>
    </main>
  );
}

export default App;
