import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Layers, Search, X } from 'lucide-react';
import type { IOSLens, VisualDeck, VisualRosettaCard } from '../types';

interface QuickSearchProps {
  open: boolean;
  decks: VisualDeck[];
  rosettaCards: VisualRosettaCard[];
  iosLens: IOSLens;
  onClose: () => void;
  onSelectDeck: (deckId: string, cardId?: string) => void;
  onSelectRosetta: (tileId?: string) => void;
}

interface SearchHit {
  key: string;
  kind: 'deck' | 'card' | 'rosetta';
  title: string;
  subtitle: string;
  iosTag?: string;
  androidTag?: string;
  onSelect: () => void;
}

export const QuickSearch: React.FC<QuickSearchProps> = ({
  open,
  decks,
  rosettaCards,
  iosLens,
  onClose,
  onSelectDeck,
  onSelectRosetta,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const results: SearchHit[] = [];

    if (!q) {
      results.push({
        key: 'rosetta-all',
        kind: 'rosetta',
        title: 'Visual Rosetta Stone',
        subtitle: `Browse all ${rosettaCards.length} iOS ↔ Android API mappings`,
        onSelect: () => {
          onSelectRosetta();
          onClose();
        },
      });
      for (const deck of decks) {
        results.push({
          key: `deck-${deck.id}`,
          kind: 'deck',
          title: `${String(deck.number).padStart(2, '0')} · ${deck.title}`,
          subtitle: deck.tagline,
          onSelect: () => {
            onSelectDeck(deck.id);
            onClose();
          },
        });
      }
      return results;
    }

    for (const deck of decks) {
      if (
        deck.title.toLowerCase().includes(q) ||
        deck.tagline.toLowerCase().includes(q)
      ) {
        results.push({
          key: `deck-${deck.id}`,
          kind: 'deck',
          title: `${String(deck.number).padStart(2, '0')} · ${deck.title}`,
          subtitle: `${deck.cards.length} visuals · ${deck.tagline}`,
          onSelect: () => {
            onSelectDeck(deck.id);
            onClose();
          },
        });
      }

      deck.cards.forEach((card, cardIdx) => {
        const iosApi = iosLens === 'uikit' ? card.iosTag.uikit : card.iosTag.swiftui;
        const haystack = [
          card.title,
          card.eyebrow,
          card.caption,
          card.captionUIKit ?? '',
          card.iosTag.swiftui,
          card.iosTag.uikit,
          card.androidTag.compose,
          card.androidTag.views ?? '',
          card.gotchaOneLiner ?? '',
        ]
          .join(' ')
          .toLowerCase();

        if (haystack.includes(q)) {
          results.push({
            key: `card-${card.id}`,
            kind: 'card',
            title: card.title,
            subtitle: `${deck.shortTitle} · Card ${cardIdx + 1}`,
            iosTag: iosApi,
            androidTag: card.androidTag.compose,
            onSelect: () => {
              onSelectDeck(deck.id, card.id);
              onClose();
            },
          });
        }
      });
    }

    for (const tile of rosettaCards) {
      const iosApi = iosLens === 'uikit' ? tile.iosUIKit : tile.iosSwiftUI;
      const haystack = [
        tile.concept,
        tile.category,
        tile.iosSwiftUI,
        tile.iosUIKit,
        tile.androidCompose,
        tile.androidViews,
        tile.gotcha,
      ]
        .join(' ')
        .toLowerCase();

      if (haystack.includes(q)) {
        results.push({
          key: `rosetta-${tile.id}`,
          kind: 'rosetta',
          title: tile.concept,
          subtitle: `Rosetta · ${tile.category}`,
          iosTag: iosApi,
          androidTag: tile.androidCompose,
          onSelect: () => {
            onSelectRosetta(tile.id);
            onClose();
          },
        });
      }
    }

    return results.slice(0, 18);
  }, [query, decks, rosettaCards, iosLens, onClose, onSelectDeck, onSelectRosetta]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (hits.length ? (prev + 1) % hits.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          hits.length ? (prev - 1 + hits.length) % hits.length : 0
        );
      } else if (e.key === 'Enter' && hits[activeIdx]) {
        e.preventDefault();
        hits[activeIdx].onSelect();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, hits, activeIdx, onClose]);

  if (!open) return null;

  return (
    <div
      className="search-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-bar">
          <Search size={17} strokeWidth={2} className="search-modal-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="search-modal-input"
            placeholder="Jump to any visual, deck, or iOS / Android API..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search visuals and Rosetta mappings"
          />
          <button
            type="button"
            className="search-close-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="search-results" role="listbox">
          {hits.length === 0 ? (
            <div className="search-empty">No visuals or APIs matched “{query}”.</div>
          ) : (
            hits.map((hit, idx) => (
              <button
                key={hit.key}
                type="button"
                role="option"
                aria-selected={idx === activeIdx}
                className={`search-hit${idx === activeIdx ? ' is-selected' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={hit.onSelect}
              >
                <span className="search-hit-icon" aria-hidden="true">
                  {hit.kind === 'rosetta' ? (
                    <BookOpen size={15} strokeWidth={1.9} />
                  ) : (
                    <Layers size={15} strokeWidth={1.9} />
                  )}
                </span>
                <div className="search-hit-body">
                  <div className="search-hit-title">{hit.title}</div>
                  <div className="search-hit-sub">{hit.subtitle}</div>
                  {hit.iosTag && hit.androidTag ? (
                    <div className="search-hit-tags">
                      <code className="api-code api-code--ios">{hit.iosTag}</code>
                      <span className="search-hit-arrow" aria-hidden="true">
                        →
                      </span>
                      <code className="api-code api-code--android">
                        {hit.androidTag}
                      </code>
                    </div>
                  ) : null}
                </div>
                <ArrowRight
                  size={14}
                  strokeWidth={2}
                  className="search-hit-go"
                  aria-hidden="true"
                />
              </button>
            ))
          )}
        </div>

        <div className="search-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
};
