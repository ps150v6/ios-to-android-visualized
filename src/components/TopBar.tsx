import React from 'react';
import { ArrowLeft, Moon, Search, Sun } from 'lucide-react';
import type { IOSLens, ThemeMode, VisualDeck } from '../types';

export type ActiveRoute =
  | { view: 'home' }
  | { view: 'deck'; deckId: string; cardIndex: number }
  | { view: 'rosetta'; highlightId?: string };

interface TopBarProps {
  route: ActiveRoute;
  activeDeck?: VisualDeck;
  iosLens: IOSLens;
  theme: ThemeMode;
  onChangeIOSLens: (lens: IOSLens) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onGoHome: () => void;
  onSelectCardIndex: (index: number) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  route,
  activeDeck,
  iosLens,
  theme,
  onChangeIOSLens,
  onToggleTheme,
  onOpenSearch,
  onGoHome,
  onSelectCardIndex,
}) => {
  const isHome = route.view === 'home';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          {isHome ? (
            <button
              type="button"
              className="brand-btn"
              onClick={onGoHome}
              aria-label="iOS to Android Visualized home"
            >
              <span className="brand-mark" aria-hidden="true">
                <span className="brand-dot brand-dot--ios" />
                <span className="brand-arrow">→</span>
                <span className="brand-dot brand-dot--android" />
              </span>
              <span className="brand-name">iOS → Android</span>
            </button>
          ) : (
            <button
              type="button"
              className="back-btn"
              onClick={onGoHome}
              aria-label="Back to Journey"
            >
              <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
              <span className="back-btn-label">Journey</span>
            </button>
          )}
        </div>

        <div className="topbar-center">
          {route.view === 'deck' && activeDeck ? (
            <nav
              className="topbar-steps"
              aria-label={`${activeDeck.shortTitle} cards`}
            >
              <div className="topbar-step-pills" role="tablist">
                {activeDeck.cards.map((card, idx) => {
                  const isActive = idx === route.cardIndex;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Card ${idx + 1} of ${activeDeck.cards.length}: ${card.title}`}
                      className={`topbar-step-seg${isActive ? ' is-active' : ''}`}
                      onClick={() => onSelectCardIndex(idx)}
                      title={card.title}
                    />
                  );
                })}
              </div>
              <span className="topbar-step-counter">
                Card {route.cardIndex + 1} of {activeDeck.cards.length}
              </span>
            </nav>
          ) : route.view === 'rosetta' ? (
            <span className="topbar-context-title">Visual Rosetta Stone</span>
          ) : null}
        </div>

        <div className="topbar-right">
          <div
            className="lens-toggle"
            role="radiogroup"
            aria-label="iOS framework lens"
          >
            <button
              type="button"
              role="radio"
              aria-checked={iosLens === 'swiftui'}
              className={`lens-btn${iosLens === 'swiftui' ? ' is-active' : ''}`}
              onClick={() => onChangeIOSLens('swiftui')}
            >
              SwiftUI
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={iosLens === 'uikit'}
              className={`lens-btn${iosLens === 'uikit' ? ' is-active' : ''}`}
              onClick={() => onChangeIOSLens('uikit')}
            >
              UIKit
            </button>
          </div>

          <button
            type="button"
            className="icon-btn search-trigger"
            onClick={onOpenSearch}
            aria-label="Quick search (Command K)"
            title="Quick search (⌘K)"
          >
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            <kbd className="kbd-hint">⌘K</kbd>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
            }
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? (
              <Moon size={16} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Sun size={16} strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
