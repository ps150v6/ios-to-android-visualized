export type IOSLens = 'swiftui' | 'uikit';
export type AndroidToolkit = 'compose' | 'views';
export type ThemeMode = 'light' | 'dark';

export type VisualSceneId =
  | 'kotlin-value-vs-ref' | 'kotlin-sealed-branches' | 'kotlin-null-scope' | 'kotlin-arc-vs-gc'
  | 'lifecycle-rotation-phones' | 'lifecycle-timeline' | 'lifecycle-survival-vault' | 'lifecycle-process-death' | 'lifecycle-compose-effects'
  | 'compose-slot-table' | 'compose-stacks-phones' | 'compose-modifier-order' | 'compose-lazy-window' | 'compose-scaffold-phones'
  | 'state-udf-loop' | 'state-hoisting-flow' | 'state-recomposition-tree' | 'state-side-effects'
  | 'coroutines-suspend-timeline' | 'coroutines-dispatchers' | 'coroutines-scope-tree' | 'coroutines-flow-lifecycle'
  | 'nav-backstack-phones' | 'nav-system-back-phone' | 'nav-sheets-phones' | 'nav-deeplink-routing'
  | 'arch-udf-layers' | 'arch-hilt-scopes' | 'arch-di-wiring' | 'arch-multi-module'
  | 'views-constraintlayout' | 'views-fragment-leak' | 'views-recyclerview-pool' | 'views-compose-interop-phones' | 'views-incremental-migration'
  | 'test-gradle-graph' | 'test-virtual-time' | 'test-semantics-tree' | 'test-layout-inspector';

export interface MicroCode {
  swiftUI: string;
  uiKit?: string;
  compose: string;
  views?: string;
  iosFilename?: { swiftui: string; uikit?: string };
  androidFilename?: { compose: string; views?: string };
  tokenPairs?: { ios: string; iosUIKit?: string; android: string }[];
}

export interface VisualCard {
  id: string;
  deckId: string;
  index: number;
  eyebrow: string;
  title: string;
  caption: string;
  captionUIKit?: string;
  iosTag: { swiftui: string; uikit: string };
  androidTag: { compose: string; views?: string };
  gotchaOneLiner?: string;
  sceneId: VisualSceneId;
  code: MicroCode;
}

export interface VisualDeck {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  tagline: string;
  track: 'compose' | 'platform' | 'interop';
  accentHint: 'blue-green' | 'amber' | 'teal';
  iconName: string;
  cards: VisualCard[];
}

export type RosettaCategory =
  | 'Language' | 'Lifecycle' | 'UI & Layout' | 'State' | 'Concurrency'
  | 'Navigation' | 'Views & Interop' | 'Architecture & DI' | 'Testing & Build';

export interface VisualRosettaCard {
  id: string;
  category: RosettaCategory;
  concept: string;
  iosSwiftUI: string;
  iosUIKit: string;
  androidCompose: string;
  androidViews: string;
  gotcha: string;
  deckId: string;
  cardId?: string;
  swift: string;
  swiftUIKit?: string;
  kotlin: string;
  kotlinViews?: string;
}
