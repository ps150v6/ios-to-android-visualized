import React, { useCallback, useEffect, useState } from 'react';
import type { IOSLens, ThemeMode } from './types';
import {
  ALL_DECKS,
  VISUAL_ROSETTA,
  getCardIndexInDeck,
  getDeckById,
} from './data';
import { TopBar, type ActiveRoute } from './components/TopBar';
import { JourneyHome } from './components/JourneyHome';
import { DeckPlayer } from './components/DeckPlayer';
import { VisualRosetta } from './components/VisualRosetta';
import { QuickSearch } from './components/QuickSearch';

function parseHashRoute(): ActiveRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { view: 'home' };

  const parts = raw.split('/').map((p) => decodeURIComponent(p));
  if (parts[0] === 'rosetta') {
    return { view: 'rosetta', highlightId: parts[1] || undefined };
  }

  if (parts[0] === 'deck' && parts[1]) {
    const deck = getDeckById(parts[1]);
    if (deck) {
      const cardIndex = parts[2] ? getCardIndexInDeck(deck, parts[2]) : 0;
      return { view: 'deck', deckId: deck.id, cardIndex };
    }
  }

  return { view: 'home' };
}

function writeHashRoute(route: ActiveRoute) {
  let target = '#/';
  if (route.view === 'rosetta') {
    target = route.highlightId
      ? `#/rosetta/${encodeURIComponent(route.highlightId)}`
      : '#/rosetta';
  } else if (route.view === 'deck') {
    const deck = getDeckById(route.deckId);
    const card = deck?.cards[route.cardIndex];
    target = card
      ? `#/deck/${encodeURIComponent(route.deckId)}/${encodeURIComponent(card.id)}`
      : `#/deck/${encodeURIComponent(route.deckId)}`;
  }

  if (window.location.hash !== target) {
    window.history.pushState(null, '', target);
  }
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('ios-android-visualized-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashRoute());
  const [iosLens, setIOSLens] = useState<IOSLens>('swiftui');
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [searchOpen, setSearchOpen] = useState(false);

  // Sync theme attribute on root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('ios-android-visualized-theme', theme);
    } catch {
      // Ignore storage failures in restricted browsers
    }
  }, [theme]);

  // Listen to browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((next: ActiveRoute) => {
    setRoute(next);
    writeHashRoute(next);
    if (next.view !== 'rosetta' || !next.highlightId) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleGoHome = useCallback(() => {
    navigate({ view: 'home' });
  }, [navigate]);

  const handleSelectDeck = useCallback(
    (deckId: string, cardId?: string) => {
      const deck = getDeckById(deckId);
      if (!deck) return;
      const idx = getCardIndexInDeck(deck, cardId);
      navigate({ view: 'deck', deckId: deck.id, cardIndex: idx });
    },
    [navigate]
  );

  const handleChangeCardIndex = useCallback(
    (cardIndex: number) => {
      if (route.view !== 'deck') return;
      navigate({ view: 'deck', deckId: route.deckId, cardIndex });
    },
    [route, navigate]
  );

  const handleOpenRosetta = useCallback(
    (highlightId?: string) => {
      navigate({ view: 'rosetta', highlightId });
    },
    [navigate]
  );

  const activeDeck =
    route.view === 'deck' ? getDeckById(route.deckId) : undefined;
  const activeDeckPos = activeDeck
    ? ALL_DECKS.findIndex((d) => d.id === activeDeck.id)
    : -1;
  const nextDeck =
    activeDeckPos >= 0 && activeDeckPos + 1 < ALL_DECKS.length
      ? ALL_DECKS[activeDeckPos + 1]
      : undefined;

  return (
    <div className="app-shell">
      <TopBar
        route={route}
        activeDeck={activeDeck}
        iosLens={iosLens}
        theme={theme}
        onChangeIOSLens={setIOSLens}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onOpenSearch={() => setSearchOpen(true)}
        onGoHome={handleGoHome}
        onSelectCardIndex={handleChangeCardIndex}
      />

      {route.view === 'home' ? (
        <JourneyHome
          decks={ALL_DECKS}
          rosettaCount={VISUAL_ROSETTA.length}
          iosLens={iosLens}
          onSelectDeck={(deckId) => handleSelectDeck(deckId)}
          onOpenRosetta={() => handleOpenRosetta()}
        />
      ) : null}

      {route.view === 'deck' && activeDeck ? (
        <DeckPlayer
          deck={activeDeck}
          cardIndex={route.cardIndex}
          nextDeck={nextDeck}
          iosLens={iosLens}
          searchOpen={searchOpen}
          onChangeCardIndex={handleChangeCardIndex}
          onSelectDeck={(deckId) => handleSelectDeck(deckId)}
          onOpenRosetta={() => handleOpenRosetta()}
        />
      ) : null}

      {route.view === 'rosetta' ? (
        <VisualRosetta
          cards={VISUAL_ROSETTA}
          iosLens={iosLens}
          highlightId={route.highlightId}
          onJumpToDeck={handleSelectDeck}
        />
      ) : null}

      <QuickSearch
        open={searchOpen}
        decks={ALL_DECKS}
        rosettaCards={VISUAL_ROSETTA}
        iosLens={iosLens}
        onClose={() => setSearchOpen(false)}
        onSelectDeck={handleSelectDeck}
        onSelectRosetta={handleOpenRosetta}
      />
    </div>
  );
};

export default App;
