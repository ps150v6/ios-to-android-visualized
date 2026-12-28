import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Code2,
  Search,
  X,
} from 'lucide-react';
import type {
  AndroidToolkit,
  IOSLens,
  RosettaCategory,
  VisualRosettaCard,
} from '../types';
import { ROSETTA_CATEGORIES } from '../data';
import { CodePane } from './CodeDrawer';
import { renderInlineFormattedText } from './DeckPlayer';

interface VisualRosettaProps {
  cards: VisualRosettaCard[];
  iosLens: IOSLens;
  highlightId?: string;
  onJumpToDeck: (deckId: string, cardId?: string) => void;
}

interface RosettaTileProps {
  card: VisualRosettaCard;
  iosLens: IOSLens;
  isHighlighted: boolean;
  onJumpToDeck: (deckId: string, cardId?: string) => void;
}

const RosettaTile: React.FC<RosettaTileProps> = ({
  card,
  iosLens,
  isHighlighted,
  onJumpToDeck,
}) => {
  const [codeOpen, setCodeOpen] = useState(isHighlighted);
  const [toolkit, setToolkit] = useState<AndroidToolkit>('compose');
  const [mobileLang, setMobileLang] = useState<'swift' | 'kotlin'>('swift');

  useEffect(() => {
    if (isHighlighted) {
      setCodeOpen(true);
    }
  }, [isHighlighted]);

  const iosApi = iosLens === 'uikit' ? card.iosUIKit : card.iosSwiftUI;
  const swiftSnippet =
    iosLens === 'uikit' && card.swiftUIKit ? card.swiftUIKit : card.swift;
  const hasViewsSnippet = Boolean(card.kotlinViews && card.kotlinViews.trim());
  const effectiveToolkit: AndroidToolkit = hasViewsSnippet ? toolkit : 'compose';
  const kotlinSnippet =
    effectiveToolkit === 'views' && card.kotlinViews
      ? card.kotlinViews
      : card.kotlin;

  return (
    <article
      id={`rosetta-${card.id}`}
      className={`rosetta-tile${isHighlighted ? ' is-highlighted' : ''}${
        codeOpen ? ' is-expanded' : ''
      }`}
    >
      <div className="rosetta-tile-top">
        <span className="rosetta-tile-cat">{card.category}</span>
        <h2 className="rosetta-tile-concept">{card.concept}</h2>
      </div>

      <div className="rosetta-mapping-box">
        <div className="rosetta-api-row">
          <span className="rosetta-api-pill rosetta-api-pill--ios">
            <code className="api-code api-code--ios">{iosApi}</code>
          </span>
          <span className="rosetta-arrow" aria-hidden="true">
            →
          </span>
          <span className="rosetta-api-pill rosetta-api-pill--android">
            <code className="api-code api-code--android">
              {card.androidCompose}
            </code>
          </span>
        </div>

        {card.androidViews ? (
          <div className="rosetta-views-sub">
            <span className="rosetta-views-label">Views</span>
            <code className="api-code api-code--android rosetta-views-code">
              {card.androidViews}
            </code>
          </div>
        ) : null}
      </div>

      <div className="rosetta-gotcha">
        <AlertTriangle
          size={14}
          strokeWidth={2}
          className="rosetta-gotcha-icon"
          aria-hidden="true"
        />
        <p className="rosetta-gotcha-text">
          {renderInlineFormattedText(card.gotcha)}
        </p>
      </div>

      <div className="rosetta-tile-actions">
        <button
          type="button"
          className="rosetta-action-btn"
          onClick={() => setCodeOpen((prev) => !prev)}
          aria-expanded={codeOpen}
        >
          <Code2 size={14} strokeWidth={2} aria-hidden="true" />
          <span>{codeOpen ? 'Hide code' : 'Compare code'}</span>
          <ChevronDown
            size={14}
            strokeWidth={2}
            className={`code-drawer-chevron${codeOpen ? ' is-rotated' : ''}`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          className="rosetta-jump-btn"
          onClick={() => onJumpToDeck(card.deckId, card.cardId)}
        >
          <span>Open in Visual Deck</span>
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {codeOpen ? (
        <div className="rosetta-code-drawer">
          <div className="rosetta-code-controls">
            <div className="rosetta-lang-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mobileLang === 'swift'}
                className={`rosetta-lang-tab rosetta-lang-tab--swift${
                  mobileLang === 'swift' ? ' is-active' : ''
                }`}
                onClick={() => setMobileLang('swift')}
              >
                Swift
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileLang === 'kotlin'}
                className={`rosetta-lang-tab rosetta-lang-tab--kotlin${
                  mobileLang === 'kotlin' ? ' is-active' : ''
                }`}
                onClick={() => setMobileLang('kotlin')}
              >
                Kotlin
              </button>
            </div>

            {hasViewsSnippet ? (
              <div className="segmented-mini" role="radiogroup" aria-label="Android toolkit">
                <button
                  type="button"
                  role="radio"
                  aria-checked={effectiveToolkit === 'compose'}
                  className={`segmented-mini-btn${
                    effectiveToolkit === 'compose' ? ' is-active' : ''
                  }`}
                  onClick={() => setToolkit('compose')}
                >
                  Compose
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={effectiveToolkit === 'views'}
                  className={`segmented-mini-btn${
                    effectiveToolkit === 'views' ? ' is-active' : ''
                  }`}
                  onClick={() => setToolkit('views')}
                >
                  Views
                </button>
              </div>
            ) : null}
          </div>

          <div className="rosetta-code-pane-wrap">
            {mobileLang === 'swift' ? (
              <CodePane
                code={swiftSnippet}
                language="swift"
                ideLabel="Swift · Xcode"
              />
            ) : (
              <CodePane
                code={kotlinSnippet}
                language="kotlin"
                ideLabel={
                  effectiveToolkit === 'views' &&
                  kotlinSnippet.trimStart().startsWith('<')
                    ? 'XML · Android Studio'
                    : 'Kotlin · Android Studio'
                }
              />
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
};

export const VisualRosetta: React.FC<VisualRosettaProps> = ({
  cards,
  iosLens,
  highlightId,
  onJumpToDeck,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | RosettaCategory>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!highlightId) return;
    const el = document.getElementById(`rosetta-${highlightId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightId]);

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((card) => {
      if (selectedCategory !== 'All' && card.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        card.concept.toLowerCase().includes(q) ||
        card.category.toLowerCase().includes(q) ||
        card.iosSwiftUI.toLowerCase().includes(q) ||
        card.iosUIKit.toLowerCase().includes(q) ||
        card.androidCompose.toLowerCase().includes(q) ||
        card.androidViews.toLowerCase().includes(q) ||
        card.gotcha.toLowerCase().includes(q)
      );
    });
  }, [cards, selectedCategory, query]);

  return (
    <main className="rosetta-container">
      <header className="rosetta-header">
        <div className="rosetta-title-row">
          <div>
            <p className="rosetta-eyebrow">Quick Translation Index</p>
            <h1 className="rosetta-title">Visual Rosetta Stone</h1>
            <p className="rosetta-subtitle">
              Scan any {iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit'} primitive
              and its modern Android equivalent. Expand any tile for Xcode ↔
              Android Studio micro-code.
            </p>
          </div>
          <span className="rosetta-count-pill">
            {filteredCards.length} of {cards.length}
          </span>
        </div>

        <div className="rosetta-controls">
          <div className="rosetta-search-wrap">
            <Search size={16} strokeWidth={2} className="rosetta-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="rosetta-search-input"
              placeholder="Filter by API, concept, or gotcha (e.g. NavigationStack, StateFlow, Weak)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter Rosetta mappings"
            />
            {query ? (
              <button
                type="button"
                className="rosetta-clear-btn"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
              >
                <X size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div
            className="rosetta-cat-strip"
            role="tablist"
            aria-label="Filter by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              className={`rosetta-cat-pill${selectedCategory === 'All' ? ' is-active' : ''}`}
              onClick={() => setSelectedCategory('All')}
            >
              All
            </button>
            {ROSETTA_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`rosetta-cat-pill${
                  selectedCategory === category ? ' is-active' : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filteredCards.length === 0 ? (
        <div className="rosetta-empty">
          <p className="rosetta-empty-title">No matching API translations</p>
          <p className="rosetta-empty-sub">
            Try another keyword or clear your category filter.
          </p>
          <button
            type="button"
            className="rosetta-reset-btn"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <section className="rosetta-grid" aria-label="API translation tiles">
          {filteredCards.map((card) => (
            <RosettaTile
              key={card.id}
              card={card}
              iosLens={iosLens}
              isHighlighted={highlightId === card.id}
              onJumpToDeck={onJumpToDeck}
            />
          ))}
        </section>
      )}
    </main>
  );
};
