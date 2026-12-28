import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import type { IOSLens, VisualDeck } from '../types';
import { parseInlineCode } from '../utils/codeHighlight';
import { CodeDrawer } from './CodeDrawer';
import { SceneRegistry } from './scenes/SceneRegistry';

interface DeckPlayerProps {
  deck: VisualDeck;
  cardIndex: number;
  nextDeck?: VisualDeck;
  iosLens: IOSLens;
  searchOpen: boolean;
  onChangeCardIndex: (index: number) => void;
  onSelectDeck: (deckId: string) => void;
  onOpenRosetta: () => void;
}

export function renderInlineFormattedText(text: string): React.ReactNode {
  const segments = parseInlineCode(text);
  return segments.map((seg, idx) => {
    if (seg.type === 'text') {
      return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
    }
    const platformClass =
      seg.platform === 'ios'
        ? 'inline-code--ios'
        : seg.platform === 'android'
        ? 'inline-code--android'
        : 'inline-code--neutral';
    return (
      <code key={idx} className={`inline-code ${platformClass}`}>
        {seg.value}
      </code>
    );
  });
}

export const DeckPlayer: React.FC<DeckPlayerProps> = ({
  deck,
  cardIndex,
  nextDeck,
  iosLens,
  searchOpen,
  onChangeCardIndex,
  onSelectDeck,
  onOpenRosetta,
}) => {
  const safeIndex = Math.max(0, Math.min(cardIndex, deck.cards.length - 1));
  const card = deck.cards[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === deck.cards.length - 1;

  const touchStartRef = useRef<{
    x: number;
    y: number;
    blocked: boolean;
  } | null>(null);

  const goPrev = () => {
    if (!isFirst) {
      onChangeCardIndex(safeIndex - 1);
    }
  };

  const goNext = () => {
    if (!isLast) {
      onChangeCardIndex(safeIndex + 1);
    } else if (nextDeck) {
      onSelectDeck(nextDeck.id);
    }
  };

  // Scroll cleanly to top when switching cards
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [deck.id, safeIndex]);

  // Desktop ArrowLeft / ArrowRight navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (searchOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowLeft' && !isFirst) {
        event.preventDefault();
        onChangeCardIndex(safeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        if (!isLast) {
          event.preventDefault();
          onChangeCardIndex(safeIndex + 1);
        } else if (nextDeck) {
          event.preventDefault();
          onSelectDeck(nextDeck.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, isFirst, isLast, safeIndex, nextDeck, onChangeCardIndex, onSelectDeck]);

  const handleTouchStart: React.TouchEventHandler<HTMLElement> = (event) => {
    if (event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const target = event.target as HTMLElement | null;
    const blocked = Boolean(
      target?.closest('input, textarea, select, pre, .code-scroll, [data-no-swipe="true"]')
    );
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, blocked };
  };

  const handleTouchEnd: React.TouchEventHandler<HTMLElement> = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.blocked || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  if (!card) return null;

  const captionText =
    iosLens === 'uikit' && card.captionUIKit ? card.captionUIKit : card.caption;
  const iosBadge =
    iosLens === 'uikit' ? card.iosTag.uikit : card.iosTag.swiftui;

  return (
    <div
      className="deck-player-shell"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <main className="deck-stage">
        <div className="mobile-deck-strip" aria-label={`${deck.shortTitle} card navigation`}>
          <div className="mobile-deck-strip-meta">
            <span className="mobile-deck-name">
              {String(deck.number).padStart(2, '0')} · {deck.shortTitle}
            </span>
            <span className="mobile-deck-count">
              {safeIndex + 1} / {deck.cards.length}
            </span>
          </div>
          <div className="mobile-step-pills" role="tablist">
            {deck.cards.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`Card ${idx + 1}: ${c.title}`}
                className={`mobile-step-seg${idx === safeIndex ? ' is-active' : ''}`}
                onClick={() => onChangeCardIndex(idx)}
              />
            ))}
          </div>
        </div>

        <header className="card-header">
          <div className="card-eyebrow-row">
            <span className="card-eyebrow">
              Deck {String(deck.number).padStart(2, '0')} · {card.eyebrow}
            </span>
          </div>
          <h1 className="card-title">{card.title}</h1>
          <p className="card-caption">{renderInlineFormattedText(captionText)}</p>

          <div className="analogue-row" aria-label="Platform API mapping">
            <span className="analogue-pill analogue-pill--ios">
              <span className="analogue-platform">
                {iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit'}
              </span>
              <code className="api-code api-code--ios">{iosBadge}</code>
            </span>
            <span className="analogue-swap" aria-hidden="true">
              ↔
            </span>
            <span className="analogue-pill analogue-pill--android">
              <span className="analogue-platform">Android</span>
              <code className="api-code api-code--android">
                {card.androidTag.compose}
              </code>
            </span>
            {card.androidTag.views ? (
              <span className="analogue-pill analogue-pill--views">
                <span className="analogue-platform">Views</span>
                <code className="api-code api-code--android">
                  {card.androidTag.views}
                </code>
              </span>
            ) : null}
          </div>
        </header>

        <section className="visual-hero-stage" aria-label={`Interactive visual: ${card.title}`}>
          <SceneRegistry key={card.id} sceneId={card.sceneId} iosLens={iosLens} />
        </section>

        {card.gotchaOneLiner ? (
          <aside className="gotcha-strip" role="note" aria-label="Key gotcha">
            <AlertTriangle
              size={16}
              strokeWidth={2}
              className="gotcha-icon"
              aria-hidden="true"
            />
            <p className="gotcha-text">
              {renderInlineFormattedText(card.gotchaOneLiner)}
            </p>
          </aside>
        ) : null}

        <CodeDrawer code={card.code} iosLens={iosLens} resetKey={card.id} />
      </main>

      <footer className="thumb-bar" aria-label="Deck card controls">
        <div className="thumb-bar-inner">
          <button
            type="button"
            className="thumb-btn thumb-btn--prev"
            onClick={goPrev}
            disabled={isFirst}
          >
            <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <div className="thumb-status">
            <span className="thumb-deck-label">{deck.shortTitle}</span>
            <span className="thumb-counter">
              {safeIndex + 1} / {deck.cards.length}
            </span>
          </div>

          {!isLast ? (
            <button
              type="button"
              className="thumb-btn thumb-btn--next"
              onClick={goNext}
            >
              <span>Next</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : nextDeck ? (
            <button
              type="button"
              className="thumb-btn thumb-btn--next"
              onClick={() => onSelectDeck(nextDeck.id)}
            >
              <span>Next Deck</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="thumb-btn thumb-btn--next"
              onClick={onOpenRosetta}
            >
              <BookOpen size={15} strokeWidth={2} aria-hidden="true" />
              <span>Rosetta</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
