import { useEffect, useState } from 'react';
import ThemeButton from './components/Button/ThemeButton';
import PomodoroTimer from './components/PomodoroTimer/PomodoroTimer';
import Timer from './components/Timer/Timer';
import { RoomsPage } from './components/rooms';
import { useTelegram } from './hooks/useTelegram';

export default function App() {
  const [activeTab, setActiveTab] = useState('solo');
  useTelegram();

  useEffect(() => {
    if (!document.body.dataset.theme) {
      document.body.dataset.theme = 'pink-dark';
    }
  }, []);

  return (
    <div className="bg-page">
      <div className="header">
        <div className="logo">
          <img src="/StudyLofi/icon.webp" alt="Logo Pomofi" />
          <h1 className="logo-text">Pomofi</h1>
        </div>
        <div className="theme-container">
          <ThemeButton theme="pink-dark" />
          <ThemeButton theme="green-dark" />
          <ThemeButton theme="bege-light" />
        </div>
      </div>

      <div className="study-shell">
        <nav className="tab-bar" aria-label="Study mode">
          <button
            className={`tab-button ${activeTab === 'solo' ? 'active' : ''}`}
            onClick={() => setActiveTab('solo')}
          >
            Solo Focus
          </button>
          <button
            className={`tab-button ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Co-study Rooms
          </button>
        </nav>

        {activeTab === 'rooms' ? (
          <section className="rooms-shell">
            <RoomsPage />
          </section>
        ) : (
          <section className="solo-grid">
            <PomodoroTimer />
            <Timer />
          </section>
        )}
      </div>
    </div>
  );
}
