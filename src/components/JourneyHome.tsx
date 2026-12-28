import React from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Boxes,
  Braces,
  Compass,
  FlaskConical,
  GitBranch,
  Layers,
  RotateCw,
  Workflow,
} from 'lucide-react';
import type { IOSLens, VisualDeck } from '../types';

interface JourneyHomeProps {
  decks: VisualDeck[];
  rosettaCount: number;
  iosLens: IOSLens;
  onSelectDeck: (deckId: string) => void;
  onOpenRosetta: () => void;
}

function renderDeckIcon(iconName: string) {
  const props = { size: 22, strokeWidth: 1.85, 'aria-hidden': true as const };
  switch (iconName) {
    case 'Braces':
      return <Braces {...props} />;
    case 'RotateCw':
      return <RotateCw {...props} />;
    case 'Layers':
      return <Layers {...props} />;
    case 'GitBranch':
      return <GitBranch {...props} />;
    case 'Workflow':
      return <Workflow {...props} />;
    case 'Compass':
      return <Compass {...props} />;
    case 'Boxes':
      return <Boxes {...props} />;
    case 'ArrowLeftRight':
      return <ArrowLeftRight {...props} />;
    case 'FlaskConical':
      return <FlaskConical {...props} />;
    default:
      return <Layers {...props} />;
  }
}

interface ChapterGroup {
  id: string;
  title: string;
  subtitle: string;
  decks: VisualDeck[];
}

export const JourneyHome: React.FC<JourneyHomeProps> = ({
  decks,
  rosettaCount,
  iosLens,
  onSelectDeck,
  onOpenRosetta,
}) => {
  const chapters: ChapterGroup[] = [
    {
      id: 'foundations',
      title: 'Foundations',
      subtitle: 'Language semantics, Android lifecycle shocks, and declarative UI primitives.',
      decks: decks.filter((d) => d.number >= 1 && d.number <= 3),
    },
    {
      id: 'state-async',
      title: 'State & Async',
      subtitle: 'Unidirectional state hoisting, smart recomposition, Coroutines, and Flow.',
      decks: decks.filter((d) => d.number >= 4 && d.number <= 5),
    },
    {
      id: 'architecture-interop',
      title: 'Architecture & Interop',
      subtitle: 'Navigation, Hilt DI, Legacy Views migration, Gradle, and testing.',
      decks: decks.filter((d) => d.number >= 6),
    },
  ].filter((c) => c.decks.length > 0);

  const totalVisuals = decks.reduce((sum, d) => sum + d.cards.length, 0);

  return (
    <main className="home-container">
      <section className="home-hero">
        <p className="home-eyebrow">
          Interactive Visual Studio · {totalVisuals} Hands-On Scenes
        </p>
        <h1 className="home-title">iOS → Android, Visualized</h1>
        <p className="home-subtitle">
          Understand Kotlin, Lifecycle, Jetpack Compose, and Coroutines through
          calm interactive models tailored to your{' '}
          <span className="lens-inline-ref">
            {iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit'}
          </span>{' '}
          intuition.
        </p>

        <button
          type="button"
          className="rosetta-banner"
          onClick={onOpenRosetta}
        >
          <div className="rosetta-banner-left">
            <span className="rosetta-banner-icon" aria-hidden="true">
              <BookOpen size={20} strokeWidth={1.9} />
            </span>
            <div className="rosetta-banner-copy">
              <span className="rosetta-banner-title">Visual Rosetta Stone</span>
              <span className="rosetta-banner-desc">
                {rosettaCount} instant iOS ↔ Android API translations with gotchas &amp; micro-code
              </span>
            </div>
          </div>
          <div className="rosetta-banner-right">
            <span className="rosetta-banner-preview" aria-hidden="true">
              <code className="api-code api-code--ios">
                {iosLens === 'swiftui' ? '@Observable' : 'UIViewController'}
              </code>
              <span className="banner-arrow-sep">→</span>
              <code className="api-code api-code--android">
                {iosLens === 'swiftui' ? 'StateFlow' : 'Activity'}
              </code>
            </span>
            <ArrowRight size={18} strokeWidth={2} className="rosetta-banner-chevron" aria-hidden="true" />
          </div>
        </button>
      </section>

      <div className="chapters-stack">
        {chapters.map((chapter) => (
          <section key={chapter.id} className="chapter-section">
            <div className="chapter-header">
              <h2 className="chapter-title">{chapter.title}</h2>
              <p className="chapter-subtitle">{chapter.subtitle}</p>
            </div>

            <div className="deck-path-grid">
              {chapter.decks.map((deck) => (
                <button
                  key={deck.id}
                  type="button"
                  className={`deck-card deck-card--${deck.accentHint}`}
                  onClick={() => onSelectDeck(deck.id)}
                >
                  <div className="deck-card-top">
                    <span className="deck-card-icon">
                      {renderDeckIcon(deck.iconName)}
                    </span>
                    <div className="deck-card-meta">
                      <span className="deck-card-num">
                        {String(deck.number).padStart(2, '0')}
                      </span>
                      <span className="deck-card-count">
                        {deck.cards.length} visuals
                      </span>
                    </div>
                  </div>

                  <div className="deck-card-body">
                    <h3 className="deck-card-title">{deck.title}</h3>
                    <p className="deck-card-tagline">{deck.tagline}</p>
                  </div>

                  <div className="deck-card-footer">
                    <span className="deck-card-cta">
                      Explore deck
                      <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
};
