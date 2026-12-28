import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUp,
  Battery,
  BatteryCharging,
  CheckCircle2,
  ChevronLeft,
  Heart,
  Link2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  StepForward,
  X,
  Zap,
} from 'lucide-react';
import type { IOSLens, VisualSceneId } from '../../types';
import './scenesGroupB.css';

interface SceneProps {
  iosLens: IOSLens;
}

/* ============================================================================
   1. state-udf-loop — Animated Unidirectional Data Flow Loop
   ============================================================================ */
const StateUdfLoopScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(42);
  const [step, setStep] = useState<number>(-1); // -1 idle, 0..3 loop stages
  const [isPlaying, setIsPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const triggerLikeCycle = () => {
    clearTimers();
    setIsPlaying(true);
    const nextLiked = !liked;
    setStep(0);
    timersRef.current.push(
      window.setTimeout(() => setStep(1), 420),
      window.setTimeout(() => {
        setStep(2);
        setLiked(nextLiked);
        setCount((prev) => (nextLiked ? prev + 1 : prev - 1));
      }, 920),
      window.setTimeout(() => setStep(3), 1440),
      window.setTimeout(() => setIsPlaying(false), 1920),
    );
  };

  const stepManual = () => {
    clearTimers();
    setIsPlaying(false);
    setStep((prev) => {
      const next = prev < 0 || prev >= 3 ? 0 : prev + 1;
      if (next === 2) {
        setLiked((cur) => {
          const nextLiked = !cur;
          setCount((c) => (nextLiked ? c + 1 : c - 1));
          return nextLiked;
        });
      }
      return next;
    });
  };

  const reset = () => {
    clearTimers();
    setIsPlaying(false);
    setLiked(false);
    setCount(42);
    setStep(-1);
  };

  const stageExplanations = [
    '1. User Event ↑: UI emits a lightweight lambda callback — it never mutates state directly.',
    '2. ViewModel.onLike(): Business logic runs in ViewModel and transforms the previous snapshot.',
    '3. MutableStateFlow.update: Atomic copy creates a new immutable UiState instance.',
    '4. StateFlow ↓: Read-only StateFlow emits downward; @Composable recomposes only affected nodes.',
  ];

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button
          type="button"
          className="vsb-btn vsb-btn-primary"
          onClick={triggerLikeCycle}
          disabled={isPlaying}
        >
          <Heart size={13} fill={liked ? 'currentColor' : 'none'} />
          Tap Like
        </button>
        <button type="button" className="vsb-btn" onClick={stepManual}>
          <StepForward size={13} />
          Play Step-by-Step
        </button>
        <button type="button" className="vsb-btn" onClick={reset} aria-label="Reset UDF loop">
          <RotateCcw size={13} />
          Reset
        </button>
        <span className="vsb-pill vsb-pill-and vsb-and-code">
          UiState(liked={String(liked)}, count={count})
        </span>
      </div>

      <div className="vsb-udf-stage">
        <div className="vsb-udf-loop-box">
          <div className="vsb-card-header">
            <span className="vsb-card-title">Android UDF Cycle</span>
            <span className="vsb-pill vsb-pill-and vsb-and-code">StateFlow&lt;UiState&gt;</span>
          </div>

          <div className="vsb-udf-ring">
            {/* Top-left: ViewModel.onLike() */}
            <div className={`vsb-udf-node ${step === 1 ? 'is-active' : ''}`}>
              <div className="vsb-udf-step-num">Step 2 · Handler</div>
              <div className="vsb-udf-node-title vsb-and-code">ViewModel.onLike()</div>
              <div className="vsb-udf-node-sub">Processes intent off UI layer</div>
            </div>

            <div className={`vsb-udf-arrow ${step === 2 ? 'is-lit' : ''}`} aria-hidden="true">
              →
            </div>

            {/* Top-right: MutableStateFlow.update */}
            <div className={`vsb-udf-node ${step === 2 ? 'is-active' : ''}`}>
              <div className="vsb-udf-step-num">Step 3 · Mutate</div>
              <div className="vsb-udf-node-title vsb-and-code">_uiState.update {'{'} ... {'}'}</div>
              <div className="vsb-udf-node-sub">Private MutableStateFlow</div>
            </div>

            {/* Middle row arrows: Up on left, Down on right */}
            <div className={`vsb-udf-arrow ${step === 0 || step === 1 ? 'is-lit-warn' : ''}`} aria-hidden="true">
              ↑
            </div>
            <div className="vsb-udf-arrow" aria-hidden="true" style={{ fontSize: 10, opacity: 0.7 }}>
              UDF
            </div>
            <div className={`vsb-udf-arrow ${step === 3 ? 'is-lit' : ''}`} aria-hidden="true">
              ↓
            </div>

            {/* Bottom-left: User Event ↑ */}
            <div className={`vsb-udf-node is-event ${step === 0 ? 'is-active' : ''}`}>
              <div className="vsb-udf-step-num">Step 1 · Event ↑</div>
              <div className="vsb-udf-node-title vsb-and-code">onClick = vm::onLike</div>
              <div className="vsb-udf-node-sub">User taps Like button</div>
            </div>

            <div className={`vsb-udf-arrow ${step === 0 ? 'is-lit-warn' : ''}`} aria-hidden="true">
              ←
            </div>

            {/* Bottom-right: @Composable UI */}
            <div className={`vsb-udf-node ${step === 3 ? 'is-active' : ''}`}>
              <div className="vsb-udf-step-num">Step 4 · State ↓</div>
              <div className="vsb-udf-node-title vsb-and-code">@Composable PostCard</div>
              <div className="vsb-udf-node-sub">Reads StateFlow snapshot</div>
            </div>
          </div>

          <div className="vsb-like-preview">
            <span className="vsb-muted">Rendered Composable preview</span>
            <button
              type="button"
              className={`vsb-like-chip ${liked ? 'is-liked' : ''}`}
              onClick={triggerLikeCycle}
            >
              <Heart size={13} fill={liked ? 'currentColor' : 'none'} />
              {liked ? 'Liked' : 'Like'} · {count}
            </button>
          </div>
        </div>

        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">
              iOS Parallel ({iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit'})
            </span>
            <span className="vsb-pill vsb-pill-ios vsb-ios-code">
              {iosLens === 'swiftui' ? '@Observable' : 'Delegate / Closure'}
            </span>
          </div>

          {iosLens === 'swiftui' ? (
            <>
              <div className="vsb-card-subtle">
                <div className="vsb-ios-code" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                  @Observable class PostVM
                </div>
                <div className="vsb-muted">
                  SwiftUI views often mutate <span className="vsb-ios-code">vm.isLiked.toggle()</span> or pass{' '}
                  <span className="vsb-ios-code">$vm.isLiked</span> directly.
                </div>
              </div>
              <div className="vsb-card-subtle">
                <div className="vsb-and-code" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                  Android Discipline
                </div>
                <div className="vsb-muted">
                  Keep <span className="vsb-and-code">_uiState: MutableStateFlow</span>{' '}
                  <strong>private</strong> and expose read-only{' '}
                  <span className="vsb-and-code">val uiState: StateFlow</span>. UI can never mutate state directly.
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="vsb-card-subtle">
                <div className="vsb-ios-code" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                  UIButton.addAction + Delegate
                </div>
                <div className="vsb-muted">
                  UIKit fires target-action/delegate callbacks up, then imperatively sets{' '}
                  <span className="vsb-ios-code">likeButton.isSelected = liked</span>.
                </div>
              </div>
              <div className="vsb-card-subtle">
                <div className="vsb-and-code" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                  Compose Shift
                </div>
                <div className="vsb-muted">
                  Events still flow up like delegates, but UI is derived automatically from one immutable{' '}
                  <span className="vsb-and-code">StateFlow</span> snapshot.
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={`vsb-caption-bar ${step >= 0 ? 'is-and' : ''}`}>
        <span>
          {step >= 0
            ? stageExplanations[step]
            : 'Click "Tap Like" or "Play Step-by-Step" to trace events flowing UP and immutable state flowing DOWN.'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   2. state-hoisting-flow — Two-Way $text vs State Hoisting (Value ↓ / Event ↑)
   ============================================================================ */
const StateHoistingFlowScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [query, setQuery] = useState('Compose');
  const [pulsePhase, setPulsePhase] = useState<'idle' | 'up' | 'parent' | 'down'>('idle');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const updateWithHoistPulse = (nextValue: string) => {
    clearTimers();
    setPulsePhase('up');
    timersRef.current.push(
      window.setTimeout(() => {
        setQuery(nextValue);
        setPulsePhase('parent');
      }, 210),
      window.setTimeout(() => setPulsePhase('down'), 440),
      window.setTimeout(() => setPulsePhase('idle'), 920),
    );
  };

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button
          type="button"
          className="vsb-btn vsb-btn-primary"
          onClick={() => updateWithHoistPulse(`${query}!`)}
        >
          <Plus size={13} />
          Append &apos;!&apos;
        </button>
        <button
          type="button"
          className="vsb-btn"
          onClick={() => updateWithHoistPulse('Kotlin')}
        >
          Set &quot;Kotlin&quot;
        </button>
        <button
          type="button"
          className="vsb-btn"
          onClick={() => updateWithHoistPulse('')}
        >
          <RotateCcw size={13} />
          Clear
        </button>
        <span className="vsb-pill vsb-pill-neutral">
          {pulsePhase === 'up'
            ? 'onValueChange ↑'
            : pulsePhase === 'parent'
              ? 'Parent updates query'
              : pulsePhase === 'down'
                ? 'value ↓ to child & siblings'
                : 'Type or tap button'}
        </span>
      </div>

      <div className="vsb-grid-2">
        {/* Left: iOS Comparison */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">
              iOS · {iosLens === 'swiftui' ? 'Two-Way Binding' : 'Mutable UITextField'}
            </span>
            <span className="vsb-pill vsb-pill-ios vsb-ios-code">
              {iosLens === 'swiftui' ? '@Binding $query' : 'UITextFieldDelegate'}
            </span>
          </div>

          <div className={`vsb-hoist-box ${pulsePhase === 'parent' ? 'is-pulse-ios' : ''}`}>
            <div className="vsb-ios-code" style={{ fontSize: 11.5, fontWeight: 700 }}>
              {iosLens === 'swiftui'
                ? `@State var query = "${query}"`
                : `var query: String = "${query}"`}
            </div>
            <div className="vsb-muted" style={{ marginTop: 2 }}>
              {iosLens === 'swiftui'
                ? 'Parent passes a bidirectional Binding reference.'
                : 'ViewController mirrors textField.text manually.'}
            </div>
          </div>

          <div className={`vsb-conduit ${pulsePhase !== 'idle' ? 'is-bidi' : ''}`}>
            <ArrowLeftRight size={13} />
            <span className="vsb-ios-code">
              {iosLens === 'swiftui' ? 'TextField("Search", text: $query)' : 'textFieldDidChangeSelection(_:)'}
            </span>
          </div>

          <div className={`vsb-hoist-box ${pulsePhase === 'down' ? 'is-pulse-ios' : ''}`}>
            <div className="vsb-muted" style={{ marginBottom: 4 }}>
              {iosLens === 'swiftui' ? 'Child reads & writes $query directly' : 'UITextField owns internal text buffer'}
            </div>
            <div className="vsb-ios-code" style={{ fontSize: 12, fontWeight: 700 }}>
              &quot;{query || ' '}&quot;
            </div>
          </div>
        </div>

        {/* Right: Android Compose Explicit State Hoisting */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">Android · State Hoisting</span>
            <span className="vsb-pill vsb-pill-and vsb-and-code">value ↓ / onValueChange ↑</span>
          </div>

          {/* Parent Holder */}
          <div className={`vsb-hoist-box ${pulsePhase === 'parent' ? 'is-pulse-and' : ''}`}>
            <div className="vsb-node-row">
              <span className="vsb-and-code" style={{ fontSize: 11.5, fontWeight: 700 }}>
                Parent: SearchScreen
              </span>
              <span className="vsb-pill vsb-pill-and vsb-and-code">Single Source of Truth</span>
            </div>
            <div className="vsb-and-code" style={{ fontSize: 11.5, marginTop: 4 }}>
              query = &quot;{query}&quot;
            </div>
          </div>

          {/* Split directional arrows */}
          <div className="vsb-hoist-conduits">
            <div className={`vsb-conduit ${pulsePhase === 'down' ? 'is-down' : ''}`}>
              <ArrowDown size={13} />
              <span className="vsb-and-code">value = query</span>
            </div>
            <div className={`vsb-conduit ${pulsePhase === 'up' ? 'is-up' : ''}`}>
              <ArrowUp size={13} />
              <span className="vsb-and-code">onValueChange</span>
            </div>
          </div>

          {/* Stateless Child TextField */}
          <div className={`vsb-hoist-box ${pulsePhase === 'up' ? 'is-pulse-and' : ''}`}>
            <div className="vsb-node-row" style={{ marginBottom: 5 }}>
              <span className="vsb-and-code" style={{ fontSize: 11, fontWeight: 700 }}>
                OutlinedTextField (Stateless Child)
              </span>
            </div>
            <input
              type="text"
              className="vsb-input"
              value={query}
              onChange={(e) => updateWithHoistPulse(e.target.value)}
              placeholder="Type here to hoist event ↑..."
              aria-label="Compose OutlinedTextField hoisted input"
            />
          </div>

          {/* Two Sibling Consumers updated simultaneously */}
          <div className="vsb-siblings-row">
            <div className={`vsb-hoist-box ${pulsePhase === 'down' ? 'is-pulse-and' : ''}`}>
              <div className="vsb-muted" style={{ fontSize: 10.5 }}>Sibling 1 · HeaderPreview</div>
              <div style={{ fontSize: 12, fontWeight: 700, wordBreak: 'break-word' }}>
                Results: {query ? `"${query}"` : '(empty)'}
              </div>
            </div>
            <div className={`vsb-hoist-box ${pulsePhase === 'down' ? 'is-pulse-and' : ''}`}>
              <div className="vsb-muted" style={{ fontSize: 10.5 }}>Sibling 2 · CharBadge</div>
              <div className="vsb-and-code" style={{ fontSize: 12, fontWeight: 700 }}>
                {query.length} chars · {query.trim() ? 'Valid' : 'Idle'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="vsb-caption-bar">
        <span>
          Compose has <strong>no two-way `$` binding</strong>. Hoisting{' '}
          <span className="vsb-and-code">query</span> into the parent lets multiple siblings stay in sync and makes the child trivially testable.
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   3. state-recomposition-tree — 5-Node Interactive Recomposition & Skipping Tree
   ============================================================================ */
const StateRecompositionTreeScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [counter, setCounter] = useState(0);
  const [useImmutable, setUseImmutable] = useState(false);
  const [strongSkipping, setStrongSkipping] = useState(false);
  const [tick, setTick] = useState(0);

  const [counts, setCounts] = useState({
    screen: 1,
    header: 1,
    filterBar: 1,
    counterNode: 1,
    feedList: 1,
  });

  const [statuses, setStatuses] = useState<Record<'screen' | 'header' | 'filterBar' | 'counterNode' | 'feedList', 'idle' | 'recomposed' | 'skipped'>>({
    screen: 'idle',
    header: 'idle',
    filterBar: 'idle',
    counterNode: 'idle',
    feedList: 'idle',
  });

  const increment = () => {
    const feedSkips = useImmutable || strongSkipping;
    setCounter((c) => c + 1);
    setTick((t) => t + 1);
    setCounts((prev) => ({
      screen: prev.screen + 1,
      header: prev.header,
      filterBar: prev.filterBar,
      counterNode: prev.counterNode + 1,
      feedList: feedSkips ? prev.feedList : prev.feedList + 1,
    }));
    setStatuses({
      screen: 'recomposed',
      header: 'skipped',
      filterBar: 'skipped',
      counterNode: 'recomposed',
      feedList: feedSkips ? 'skipped' : 'recomposed',
    });
  };

  const reset = () => {
    setCounter(0);
    setTick(0);
    setCounts({ screen: 1, header: 1, filterBar: 1, counterNode: 1, feedList: 1 });
    setStatuses({
      screen: 'idle',
      header: 'idle',
      filterBar: 'idle',
      counterNode: 'idle',
      feedList: 'idle',
    });
  };

  const feedIsSkipped = useImmutable || strongSkipping;

  const badgeFor = (key: 'screen' | 'header' | 'filterBar' | 'counterNode' | 'feedList', count: number) => {
    const st = statuses[key];
    if (st === 'recomposed') {
      return <span className="vsb-pill vsb-pill-warn">Recomposed #{count}</span>;
    }
    if (st === 'skipped') {
      return <span className="vsb-pill vsb-pill-and">Skipped (#{count})</span>;
    }
    return <span className="vsb-pill vsb-pill-neutral">Init #{count}</span>;
  };

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button type="button" className="vsb-btn vsb-btn-primary" onClick={increment}>
          <Plus size={13} />
          +1 Counter ({counter})
        </button>

        <div className="vsb-btn-group" role="group" aria-label="List stability type">
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${!useImmutable ? 'is-active-warn' : ''}`}
            onClick={() => setUseImmutable(false)}
          >
            List&lt;Item&gt;
          </button>
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${useImmutable ? 'is-active-and' : ''}`}
            onClick={() => setUseImmutable(true)}
          >
            ImmutableList
          </button>
        </div>

        <button
          type="button"
          className={`vsb-btn ${strongSkipping ? 'vsb-btn-primary' : ''}`}
          aria-pressed={strongSkipping}
          onClick={() => setStrongSkipping((s) => !s)}
        >
          Strong Skipping: {strongSkipping ? 'ON' : 'OFF'}
        </button>

        <button type="button" className="vsb-btn" onClick={reset}>
          <RotateCcw size={13} />
          Reset
        </button>
      </div>

      <div className="vsb-grid-asymmetric">
        {/* Android Compose 5-node tree */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">Compose Recomposition Tree</span>
            <span className="vsb-pill vsb-pill-and vsb-and-code">Compose 1.7+</span>
          </div>

          <div className="vsb-tree-root" key={tick}>
            {/* Root: Screen */}
            <div className={`vsb-tree-node ${statuses.screen === 'recomposed' ? 'is-recomposed' : ''}`}>
              <div className="vsb-node-row">
                <span className="vsb-node-name vsb-and-code">Screen(count = {counter})</span>
                {badgeFor('screen', counts.screen)}
              </div>
              <div className="vsb-muted">Reads count → parent scope re-runs</div>
            </div>

            <div className="vsb-tree-stem" aria-hidden="true" />

            {/* 4 Child Nodes */}
            <div className="vsb-tree-children">
              <div className={`vsb-tree-node ${statuses.header === 'skipped' ? 'is-skipped' : ''}`}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">Header</span>
                  {badgeFor('header', counts.header)}
                </div>
                <div className="vsb-muted vsb-and-code">title: String (stable)</div>
              </div>

              <div className={`vsb-tree-node ${statuses.filterBar === 'skipped' ? 'is-skipped' : ''}`}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">FilterBar</span>
                  {badgeFor('filterBar', counts.filterBar)}
                </div>
                <div className="vsb-muted vsb-and-code">active: Boolean (stable)</div>
              </div>

              <div className={`vsb-tree-node ${statuses.counterNode === 'recomposed' ? 'is-recomposed' : ''}`}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">Counter</span>
                  {badgeFor('counterNode', counts.counterNode)}
                </div>
                <div className="vsb-muted vsb-and-code">count = {counter} (changed)</div>
              </div>

              <div
                className={`vsb-tree-node ${
                  statuses.feedList === 'recomposed'
                    ? 'is-recomposed'
                    : statuses.feedList === 'skipped'
                      ? 'is-skipped'
                      : ''
                }`}
              >
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">FeedList</span>
                  {badgeFor('feedList', counts.feedList)}
                </div>
                <div className="vsb-muted vsb-and-code">
                  {useImmutable
                    ? 'ImmutableList (@Immutable)'
                    : strongSkipping
                      ? 'List (=== instance equal!)'
                      : 'kotlin.collections.List (unstable!)'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* iOS Side-by-Side Comparison */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">
              iOS · {iosLens === 'swiftui' ? 'SwiftUI Body Diff' : 'UIKit Direct Mutation'}
            </span>
            <span className="vsb-pill vsb-pill-ios vsb-ios-code">
              {iosLens === 'swiftui' ? 'struct View' : 'UILabel.text'}
            </span>
          </div>

          {iosLens === 'swiftui' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className={`vsb-tree-node ${tick > 0 ? 'is-ios-diff' : ''}`}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-ios-code">Screen.body</span>
                  <span className="vsb-pill vsb-pill-ios">Eval #{tick + 1}</span>
                </div>
                <div className="vsb-muted">Re-evaluates value-type struct descriptors.</div>
              </div>
              <div className="vsb-card-subtle">
                <div className="vsb-ios-code" style={{ fontSize: 11, fontWeight: 700 }}>
                  FeedList(items: [Item])
                </div>
                <div className="vsb-muted" style={{ marginTop: 3 }}>
                  Swift <span className="vsb-ios-code">Array</span> is a copy-on-write <strong>value type</strong>.
                  SwiftUI diffs <span className="vsb-ios-code">FeedList</span> struct fields without needing an{' '}
                  <span className="vsb-and-code">@Immutable</span> wrapper!
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className={`vsb-tree-node ${tick > 0 ? 'is-ios-diff' : ''}`}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-ios-code">counterLabel.text</span>
                  <span className="vsb-pill vsb-pill-ios">Set &quot;{counter}&quot;</span>
                </div>
                <div className="vsb-muted">Imperative UIKit only mutates the target view instance.</div>
              </div>
              <div className="vsb-card-subtle">
                <div className="vsb-muted">
                  Compose re-invokes functions declaratively, so skipping unchanged subtrees is what keeps 60–120fps smooth.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`vsb-caption-bar ${tick > 0 && !feedIsSkipped ? 'is-warn' : 'is-and'}`}>
        <span>
          {feedIsSkipped
            ? strongSkipping && !useImmutable
              ? 'Strong Skipping ON: Compose compares unstable List by instance equality (===) and skips FeedList cleanly.'
              : 'ImmutableList is guaranteed stable at compile time, so FeedList skips even without Strong Skipping.'
            : 'Because kotlin.collections.List could be a MutableList underneath, FeedList recomposes on every tick unless you use ImmutableList or Strong Skipping!'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   4. state-side-effects — LaunchedEffect(userId) vs .task(id:) Key-Change Timeline
   ============================================================================ */
interface EffectRun {
  id: number;
  userId: number;
  progress: number; // 0..100
  status: 'running' | 'done' | 'cancelled';
  reason?: string;
}

const StateSideEffectsScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [userId, setUserId] = useState(1);
  const [runs, setRuns] = useState<EffectRun[]>([
    { id: 1, userId: 1, progress: 100, status: 'done', reason: 'Loaded Alice' },
  ]);
  const [disposed, setDisposed] = useState(false);
  const nextRunIdRef = useRef(2);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const launchFetchFor = (targetUser: number) => {
    clearTimers();
    setDisposed(false);
    setUserId(targetUser);
    const runId = nextRunIdRef.current++;

    setRuns((prev) => {
      const updated = prev.map((r) =>
        r.status === 'running'
          ? { ...r, status: 'cancelled' as const, reason: 'CancellationException (key changed)' }
          : r,
      );
      return [...updated.slice(-2), { id: runId, userId: targetUser, progress: 22, status: 'running' as const }];
    });

    timersRef.current.push(
      window.setTimeout(() => {
        setRuns((prev) =>
          prev.map((r) => (r.id === runId && r.status === 'running' ? { ...r, progress: 64 } : r)),
        );
      }, 450),
      window.setTimeout(() => {
        setRuns((prev) =>
          prev.map((r) =>
            r.id === runId && r.status === 'running'
              ? {
                  ...r,
                  progress: 100,
                  status: 'done',
                  reason: `Loaded User #${targetUser}`,
                }
              : r,
          ),
        );
      }, 1250),
    );
  };

  const playMidFlightCancelDemo = () => {
    clearTimers();
    setDisposed(false);
    const idA = nextRunIdRef.current++;
    const idB = nextRunIdRef.current++;
    setUserId(1);
    setRuns([{ id: idA, userId: 1, progress: 24, status: 'running' }]);

    timersRef.current.push(
      window.setTimeout(() => {
        setRuns([{ id: idA, userId: 1, progress: 52, status: 'running' }]);
      }, 360),
      window.setTimeout(() => {
        setUserId(2);
        setRuns([
          { id: idA, userId: 1, progress: 52, status: 'cancelled', reason: 'Auto-cancelled (userId 1 → 2)' },
          { id: idB, userId: 2, progress: 25, status: 'running' },
        ]);
      }, 780),
      window.setTimeout(() => {
        setRuns((prev) => prev.map((r) => (r.id === idB ? { ...r, progress: 72 } : r)));
      }, 1180),
      window.setTimeout(() => {
        setRuns((prev) =>
          prev.map((r) =>
            r.id === idB ? { ...r, progress: 100, status: 'done', reason: '200 OK · User #2 rendered' } : r,
          ),
        );
      }, 1680),
    );
  };

  const leaveScreen = () => {
    clearTimers();
    setDisposed(true);
    setRuns((prev) =>
      prev.map((r) =>
        r.status === 'running'
          ? { ...r, status: 'cancelled', reason: 'Cancelled on composition exit' }
          : r,
      ),
    );
  };

  const nextUser = userId >= 3 ? 1 : userId + 1;

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button
          type="button"
          className="vsb-btn vsb-btn-primary"
          onClick={() => launchFetchFor(nextUser)}
        >
          <Zap size={13} />
          Change userId: {userId} → {nextUser}
        </button>
        <button type="button" className="vsb-btn" onClick={playMidFlightCancelDemo}>
          <Play size={13} />
          Play Cancel Demo (1 → 2)
        </button>
        <button type="button" className="vsb-btn vsb-btn-warn" onClick={leaveScreen}>
          Leave Screen (Dispose)
        </button>
      </div>

      <div className="vsb-card">
        <div className="vsb-card-header">
          <span className="vsb-card-title">
            Key-Driven Coroutine Timeline
            <span className="vsb-pill vsb-pill-and vsb-and-code">
              LaunchedEffect(userId = {userId})
            </span>
          </span>
          <span className="vsb-pill vsb-pill-ios vsb-ios-code">
            {iosLens === 'swiftui' ? `.task(id: ${userId})` : 'task?.cancel() in didSet'}
          </span>
        </div>

        <div className="vsb-timeline-tracks">
          {runs.map((run) => (
            <div className="vsb-track-row" key={run.id}>
              <div className="vsb-track-label">
                <span className="vsb-and-code">userId = {run.userId}</span>
                <span style={{ fontSize: 10, fontWeight: 600, opacity: 0.78 }}>
                  {run.status === 'running' ? 'In-flight…' : run.status === 'cancelled' ? 'Cancelled' : 'Complete'}
                </span>
              </div>
              <div className="vsb-track-bar-bg">
                <div
                  className={`vsb-track-fill ${
                    run.status === 'running'
                      ? 'is-running'
                      : run.status === 'cancelled'
                        ? 'is-cancelled'
                        : 'is-done'
                  }`}
                  style={{ width: `${run.progress}%` }}
                >
                  {run.status === 'running'
                    ? `GET /users/${run.userId} (${run.progress}%)`
                    : run.reason ?? 'Done'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {disposed && (
          <div className="vsb-caption-bar is-warn">
            <span>
              <strong>Left Composition:</strong> Compose automatically cancels{' '}
              <span className="vsb-and-code">LaunchedEffect</span> and runs{' '}
              <span className="vsb-and-code">DisposableEffect.onDispose</span> — just like{' '}
              <span className="vsb-ios-code">
                {iosLens === 'swiftui' ? '.task disappearing' : 'deinit { task?.cancel() }'}
              </span>.
            </span>
          </div>
        )}
      </div>

      <div className="vsb-caption-bar">
        <span>
          {iosLens === 'swiftui' ? (
            <>
              <strong>1-to-1 mental model:</strong> Compose{' '}
              <span className="vsb-and-code">LaunchedEffect(userId)</span> behaves almost identically to SwiftUI{' '}
              <span className="vsb-ios-code">.task(id: userId)</span> — changing the key cancels the previous coroutine before launching the next.
            </>
          ) : (
            <>
              Unlike UIKit where you manually store &amp; cancel a <span className="vsb-ios-code">Task</span> on property change and{' '}
              <span className="vsb-ios-code">deinit</span>, Compose ties <span className="vsb-and-code">LaunchedEffect(userId)</span> directly to the composition slot.
            </>
          )}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   5. coroutines-suspend-timeline — Blocking (ANR) vs suspend fun (60fps Main)
   ============================================================================ */
const CoroutinesSuspendTimelineScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [mode, setMode] = useState<'blocking' | 'suspend'>('suspend');
  const [frameIdx, setFrameIdx] = useState<number>(-1);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  useEffect(() => () => stop(), []);

  const play = () => {
    stop();
    setFrameIdx(0);
    setRunning(true);
    let cur = 0;
    timerRef.current = window.setInterval(() => {
      cur += 1;
      if (cur >= 12) {
        stop();
      } else {
        setFrameIdx(cur);
      }
    }, 240);
  };

  const reset = () => {
    stop();
    setFrameIdx(-1);
  };

  const isBlockedNow = mode === 'blocking' && frameIdx >= 3 && frameIdx <= 8;
  const isSuspendedOffThread = mode === 'suspend' && frameIdx >= 3 && frameIdx <= 8;

  return (
    <div className="vsb-scene">
      <div className="vsb-controls-split">
        <div className="vsb-btn-group" role="group" aria-label="Execution mode">
          <button
            type="button"
            className={`vsb-seg ${mode === 'blocking' ? 'is-active-danger' : ''}`}
            onClick={() => {
              setMode('blocking');
              reset();
            }}
          >
            Blocking Call (ANR!)
          </button>
          <button
            type="button"
            className={`vsb-seg ${mode === 'suspend' ? 'is-active-and' : ''}`}
            onClick={() => {
              setMode('suspend');
              reset();
            }}
          >
            suspend fun (Non-blocking)
          </button>
        </div>

        <div className="vsb-controls" style={{ width: 'auto' }}>
          <button type="button" className="vsb-btn vsb-btn-primary" onClick={play}>
            <Play size={13} />
            {running ? 'Replay' : 'Play'}
          </button>
          <button type="button" className="vsb-btn" onClick={reset}>
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
      </div>

      {/* Main Thread 60fps Lane */}
      <div className="vsb-lane">
        <div className="vsb-card-header">
          <span className="vsb-card-title">
            Main Thread (UI · 16.6ms frames)
            <span
              className={`vsb-ui-pulse-dot ${isBlockedNow ? 'is-frozen' : ''}`}
              style={{
                transform:
                  frameIdx >= 0 && !isBlockedNow
                    ? `translateX(${(frameIdx % 2) * 5}px)`
                    : 'translateX(0px)',
              }}
              title={isBlockedNow ? 'UI Frozen' : 'UI Responsive'}
            />
          </span>
          <span className={`vsb-pill ${isBlockedNow ? 'vsb-pill-danger' : 'vsb-pill-and'}`}>
            {isBlockedNow ? 'FROZEN · 6 Dropped Frames!' : '60fps Responsive'}
          </span>
        </div>

        <div className="vsb-frames-strip">
          {Array.from({ length: 12 }, (_, i) => {
            const reached = frameIdx >= i;
            const isWorkWindow = i >= 3 && i <= 8;
            let cls = 'vsb-frame-cell';
            let label = `F${i + 1}`;

            if (reached) {
              if (mode === 'blocking' && isWorkWindow) {
                cls += ' is-blocked';
                label = 'ANR';
              } else if (mode === 'suspend' && (i === 3 || i === 9)) {
                cls += ' is-suspend-mark';
                label = i === 3 ? 'Park' : 'Res';
              } else {
                cls += ' is-ok';
              }
            }
            if (frameIdx === i) cls += ' is-head';

            return (
              <div key={i} className={cls}>
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Worker Pool Lane */}
      <div className="vsb-lane">
        <div className="vsb-card-header">
          <span className="vsb-card-title vsb-and-code">Dispatchers.IO Worker</span>
          <span className="vsb-pill vsb-pill-ios vsb-ios-code">
            {iosLens === 'swiftui' ? 'Swift: @MainActor + await' : 'UIKit: DispatchQueue.global()'}
          </span>
        </div>

        <div className="vsb-track-bar-bg">
          <div
            className={`vsb-track-fill ${
              mode === 'suspend' && frameIdx >= 3
                ? frameIdx >= 9
                  ? 'is-done'
                  : 'is-running'
                : ''
            }`}
            style={{
              width:
                mode === 'suspend' && frameIdx >= 3
                  ? `${Math.min(100, ((Math.min(frameIdx, 9) - 2) / 7) * 100)}%`
                  : '0%',
            }}
          >
            {mode === 'suspend' && frameIdx >= 3
              ? frameIdx >= 9
                ? 'fetchProfile() done → resumed on Main'
                : 'Executing network I/O off Main thread…'
              : ''}
          </div>
          {(mode === 'blocking' || frameIdx < 3) && (
            <span className="vsb-muted" style={{ paddingLeft: 10, fontSize: 11 }}>
              {mode === 'blocking'
                ? 'Idle — blocking call trapped the Main Thread instead!'
                : 'Press Play to watch suspend park & resume without blocking UI frames.'}
            </span>
          )}
        </div>
      </div>

      <div className={`vsb-caption-bar ${mode === 'blocking' ? 'is-danger' : 'is-and'}`}>
        <span>
          {mode === 'blocking'
            ? 'Blocking I/O holds the Main Thread hostage, dropping frames and risking an Android ANR ("App Not Responding") dialog after 5s.'
            : isSuspendedOffThread
              ? 'Coroutine suspended! Its continuation is parked in RAM while the Main Thread stays 100% free to draw 60fps UI frames.'
              : 'Kotlin suspend functions work like Swift async/await: suspending frees the Main Thread instead of blocking it.'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   6. coroutines-dispatchers — 3-Lane Highway (Main / IO / Default)
   ============================================================================ */
interface HopStep {
  lane: 'main' | 'io' | 'default';
  slotIndex: number;
  label: string;
  code: string;
  detail: string;
}

const DISPATCHER_HOPS: HopStep[] = [
  {
    lane: 'main',
    slotIndex: 0,
    label: 'Start UI',
    code: 'viewModelScope.launch',
    detail: 'Starts on Dispatchers.Main.immediate — sets loading = true.',
  },
  {
    lane: 'io',
    slotIndex: 1,
    label: 'Fetch JSON',
    code: 'withContext(Dispatchers.IO)',
    detail: 'Hops to IO pool (up to 64+ threads) for blocking HTTP/Room disk I/O.',
  },
  {
    lane: 'default',
    slotIndex: 2,
    label: 'Parse & Sort',
    code: 'withContext(Dispatchers.Default)',
    detail: 'Hops to CPU-core-sized Default pool for heavy JSON parsing & sorting.',
  },
  {
    lane: 'main',
    slotIndex: 3,
    label: 'Render UI',
    code: '_uiState.value = Ready(items)',
    detail: 'Automatically resumes back on Dispatchers.Main to publish UI state!',
  },
];

const CoroutinesDispatchersScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [hop, setHop] = useState<number>(-1);
  const [playing, setPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const runFlow = () => {
    clearTimers();
    setPlaying(true);
    setHop(0);
    timersRef.current.push(
      window.setTimeout(() => setHop(1), 520),
      window.setTimeout(() => setHop(2), 1100),
      window.setTimeout(() => setHop(3), 1680),
      window.setTimeout(() => setPlaying(false), 2100),
    );
  };

  const stepHop = () => {
    clearTimers();
    setPlaying(false);
    setHop((prev) => (prev >= 3 ? 0 : prev + 1));
  };

  const reset = () => {
    clearTimers();
    setPlaying(false);
    setHop(-1);
  };

  const lanes: { id: 'main' | 'io' | 'default'; title: string; sub: string; ios: string }[] = [
    {
      id: 'main',
      title: 'Dispatchers.Main',
      sub: 'UI updates & light work',
      ios: iosLens === 'swiftui' ? '@MainActor' : 'DispatchQueue.main',
    },
    {
      id: 'io',
      title: 'Dispatchers.IO',
      sub: 'Network & Disk (64+ threads)',
      ios: iosLens === 'swiftui' ? 'URLSession async' : 'global(qos: .utility)',
    },
    {
      id: 'default',
      title: 'Dispatchers.Default',
      sub: 'CPU parse/sort (core count)',
      ios: iosLens === 'swiftui' ? 'Cooperative Pool' : 'global(qos: .userInitiated)',
    },
  ];

  const activeStep = hop >= 0 ? DISPATCHER_HOPS[hop] : null;

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button type="button" className="vsb-btn vsb-btn-primary" onClick={runFlow} disabled={playing}>
          <Play size={13} />
          Run withContext Flow
        </button>
        <button type="button" className="vsb-btn" onClick={stepHop}>
          <StepForward size={13} />
          Step Hop
        </button>
        <button type="button" className="vsb-btn" onClick={reset}>
          <RotateCcw size={13} />
          Reset
        </button>
        {activeStep && (
          <span className="vsb-pill vsb-pill-and vsb-and-code">{activeStep.code}</span>
        )}
      </div>

      <div className="vsb-highway">
        {lanes.map((lane) => {
          const isLaneActive = activeStep?.lane === lane.id;
          return (
            <div key={lane.id} className={`vsb-highway-lane ${isLaneActive ? 'is-active' : ''}`}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                <span className="vsb-and-code" style={{ fontSize: 12, fontWeight: 700 }}>
                  {lane.title}
                </span>
                <span className="vsb-muted" style={{ fontSize: 10.5 }}>
                  {lane.sub}
                </span>
                <span className="vsb-pill vsb-pill-ios vsb-ios-code" style={{ alignSelf: 'flex-start' }}>
                  iOS: {lane.ios}
                </span>
              </div>

              <div className="vsb-highway-slots">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const hopForCell = DISPATCHER_HOPS.find(
                    (h) => h.lane === lane.id && h.slotIndex === slotIdx,
                  );
                  const isCurrent = hop === slotIdx && hopForCell !== undefined;
                  const isVisited = hop > slotIdx && hopForCell !== undefined;
                  return (
                    <div
                      key={slotIdx}
                      className={`vsb-slot ${
                        isCurrent ? 'is-packet' : isVisited ? 'is-visited' : ''
                      }`}
                    >
                      {hopForCell ? `${slotIdx + 1}. ${hopForCell.label}` : '·'}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className={`vsb-caption-bar ${activeStep ? 'is-and' : ''}`}>
        <span>
          {activeStep
            ? activeStep.detail
            : 'Unlike Swift’s single bounded Cooperative Pool, Kotlin lets you choose Dispatchers.IO (blocking I/O) vs Dispatchers.Default (CPU-bound work) via withContext.'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   7. coroutines-scope-tree — Structured Concurrency & SupervisorJob Isolation
   ============================================================================ */
type JobStatus = 'running' | 'failed' | 'cancelled';

const CoroutinesScopeTreeScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [isSupervisor, setIsSupervisor] = useState(true);
  const [statuses, setStatuses] = useState<{
    parent: JobStatus;
    fetchProfile: JobStatus;
    fetchFeed: JobStatus;
    rankItems: JobStatus;
    liveStream: JobStatus;
  }>({
    parent: 'running',
    fetchProfile: 'running',
    fetchFeed: 'running',
    rankItems: 'running',
    liveStream: 'running',
  });
  const [eventLog, setEventLog] = useState(
    'All jobs are structured under viewModelScope. Fail fetchFeed or cancel the parent to compare failure propagation.',
  );

  const reset = (nextSupervisor = isSupervisor) => {
    setStatuses({
      parent: 'running',
      fetchProfile: 'running',
      fetchFeed: 'running',
      rankItems: 'running',
      liveStream: 'running',
    });
    setEventLog(
      nextSupervisor
        ? 'SupervisorJob() active: a child failure cancels its own subtree without killing healthy siblings.'
        : 'coroutineScope {} active: any uncaught child exception cancels parent and every sibling (fail-fast).',
    );
  };

  const failFetchFeed = () => {
    if (isSupervisor) {
      setStatuses({
        parent: 'running',
        fetchProfile: 'running',
        fetchFeed: 'failed',
        rankItems: 'cancelled',
        liveStream: 'running',
      });
      setEventLog(
        'SupervisorJob isolated the crash: fetchFeed failed & cancelled its child rankItems, while fetchProfile and liveStream stayed alive!',
      );
    } else {
      setStatuses({
        parent: 'cancelled',
        fetchProfile: 'cancelled',
        fetchFeed: 'failed',
        rankItems: 'cancelled',
        liveStream: 'cancelled',
      });
      setEventLog(
        'Fail-fast cascade! fetchFeed threw IOException → propagated up to coroutineScope → cancelled fetchProfile, rankItems & liveStream (just like Swift withThrowingTaskGroup).',
      );
    }
  };

  const cancelParent = () => {
    setStatuses({
      parent: 'cancelled',
      fetchProfile: 'cancelled',
      fetchFeed: 'cancelled',
      rankItems: 'cancelled',
      liveStream: 'cancelled',
    });
    setEventLog(
      'ViewModel.onCleared() cancelled viewModelScope → every child & grandchild cancelled cleanly with zero leaked coroutines.',
    );
  };

  const statusPill = (st: JobStatus) => {
    if (st === 'failed') return <span className="vsb-pill vsb-pill-danger">IOException</span>;
    if (st === 'cancelled') return <span className="vsb-pill vsb-pill-warn">Cancelled</span>;
    return <span className="vsb-pill vsb-pill-and">Active</span>;
  };

  const nodeCls = (st: JobStatus) =>
    `vsb-job-node ${st === 'failed' ? 'is-failed' : st === 'cancelled' ? 'is-cancelled' : 'is-running'}`;

  return (
    <div className="vsb-scene">
      <div className="vsb-controls-split">
        <div className="vsb-btn-group" role="group" aria-label="Job supervision strategy">
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${isSupervisor ? 'is-active-and' : ''}`}
            onClick={() => {
              setIsSupervisor(true);
              reset(true);
            }}
          >
            SupervisorJob()
          </button>
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${!isSupervisor ? 'is-active-warn' : ''}`}
            onClick={() => {
              setIsSupervisor(false);
              reset(false);
            }}
          >
            coroutineScope {'{}'}
          </button>
        </div>

        <div className="vsb-controls" style={{ width: 'auto' }}>
          <button type="button" className="vsb-btn vsb-btn-danger" onClick={failFetchFeed}>
            <AlertTriangle size={13} />
            Fail fetchFeed
          </button>
          <button type="button" className="vsb-btn vsb-btn-warn" onClick={cancelParent}>
            Cancel Parent
          </button>
          <button type="button" className="vsb-btn" onClick={() => reset()}>
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
      </div>

      <div className="vsb-card">
        <div className="vsb-card-header">
          <span className="vsb-card-title">Structured Concurrency Tree</span>
          <span className="vsb-pill vsb-pill-ios vsb-ios-code">
            {iosLens === 'swiftui'
              ? isSupervisor
                ? 'iOS: Independent Task {}'
                : 'iOS: withThrowingTaskGroup'
              : 'UIKit: Manual Task cancel in deinit'}
          </span>
        </div>

        <div className="vsb-tree-root">
          {/* Root */}
          <div className={nodeCls(statuses.parent)} style={{ maxWidth: 360 }}>
            <div className="vsb-node-row">
              <span className="vsb-node-name vsb-and-code">
                viewModelScope ({isSupervisor ? 'SupervisorJob' : 'coroutineScope'})
              </span>
              {statusPill(statuses.parent)}
            </div>
            <div className="vsb-muted">Owns all child jobs · auto-cancels in onCleared()</div>
          </div>

          <div className="vsb-tree-stem" aria-hidden="true" />

          {/* 3 Child Branches */}
          <div className="vsb-scope-children">
            <div className="vsb-scope-branch">
              <div className={nodeCls(statuses.fetchProfile)}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">fetchProfile</span>
                  {statusPill(statuses.fetchProfile)}
                </div>
                <div className="vsb-muted">GET /me</div>
              </div>
            </div>

            <div className="vsb-scope-branch">
              <div className={nodeCls(statuses.fetchFeed)}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">fetchFeed</span>
                  {statusPill(statuses.fetchFeed)}
                </div>
                <div className="vsb-muted">GET /feed</div>
              </div>
              <div className="vsb-tree-stem" aria-hidden="true" />
              <div className={nodeCls(statuses.rankItems)}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">rankItems</span>
                  {statusPill(statuses.rankItems)}
                </div>
                <div className="vsb-muted">Child of fetchFeed</div>
              </div>
            </div>

            <div className="vsb-scope-branch">
              <div className={nodeCls(statuses.liveStream)}>
                <div className="vsb-node-row">
                  <span className="vsb-node-name vsb-and-code">liveStream</span>
                  {statusPill(statuses.liveStream)}
                </div>
                <div className="vsb-muted">WebSocket Flow</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`vsb-caption-bar ${
          statuses.fetchFeed === 'failed'
            ? isSupervisor
              ? 'is-and'
              : 'is-danger'
            : statuses.parent === 'cancelled'
              ? 'is-warn'
              : ''
        }`}
      >
        <span>{eventLog}</span>
      </div>
    </div>
  );
};

/* ============================================================================
   8. coroutines-flow-lifecycle — collectAsState() vs collectAsStateWithLifecycle()
   ============================================================================ */
const CoroutinesFlowLifecycleScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [collector, setCollector] = useState<'naive' | 'lifecycle'>('lifecycle');
  const [inBackground, setInBackground] = useState(false);
  const [pulseStep, setPulseStep] = useState(0);
  const [bgEmissions, setBgEmissions] = useState(0);
  const [totalEmissions, setTotalEmissions] = useState(3);

  const isStreaming = !inBackground || collector === 'naive';

  useEffect(() => {
    if (!isStreaming) return;
    const id = window.setInterval(() => {
      setPulseStep((p) => (p + 1) % 5);
      setTotalEmissions((t) => t + 1);
      if (inBackground && collector === 'naive') {
        setBgEmissions((b) => b + 1);
      }
    }, 650);
    return () => window.clearInterval(id);
  }, [isStreaming, inBackground, collector]);

  const toggleBackground = () => {
    setInBackground((prev) => !prev);
  };

  const switchCollector = (next: 'naive' | 'lifecycle') => {
    setCollector(next);
    if (next === 'lifecycle') {
      setBgEmissions(0);
    }
  };

  return (
    <div className="vsb-scene">
      <div className="vsb-controls-split">
        <div className="vsb-btn-group" role="group" aria-label="Flow collector">
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${collector === 'naive' ? 'is-active-danger' : ''}`}
            onClick={() => switchCollector('naive')}
          >
            collectAsState()
          </button>
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${collector === 'lifecycle' ? 'is-active-and' : ''}`}
            onClick={() => switchCollector('lifecycle')}
          >
            collectAsStateWithLifecycle()
          </button>
        </div>

        <button
          type="button"
          className={`vsb-btn ${inBackground ? 'vsb-btn-primary' : 'vsb-btn-warn'}`}
          onClick={toggleBackground}
        >
          {inBackground ? <Play size={13} /> : <Pause size={13} />}
          {inBackground ? 'Return to Foreground (ON_START)' : 'Send App to Background (ON_STOP)'}
        </button>
      </div>

      <div className="vsb-card">
        <div className="vsb-card-header">
          <div className="vsb-lifecycle-strip">
            <span className={`vsb-lc-state ${inBackground ? 'is-current-bg' : ''}`}>
              {inBackground ? 'ON_STOP (Background)' : 'CREATED'}
            </span>
            <span className="vsb-muted">→</span>
            <span className={`vsb-lc-state ${!inBackground ? 'is-current-fg' : ''}`}>
              ON_START / RESUMED
            </span>
          </div>
          <span className="vsb-pill vsb-pill-ios vsb-ios-code">
            {iosLens === 'swiftui' ? 'iOS: .onChange(scenePhase)' : 'UIKit: sceneDidEnterBackground'}
          </span>
        </div>

        <div className="vsb-stream-pipe">
          {/* Upstream Producer */}
          <div className="vsb-card-subtle">
            <div className="vsb-and-code" style={{ fontSize: 11.5, fontWeight: 700 }}>
              GPS / Socket Flow
            </div>
            <div className="vsb-muted" style={{ marginTop: 2 }}>
              {isStreaming ? 'Upstream ACTIVE' : 'Upstream PAUSED (WhileSubscribed)'}
            </div>
          </div>

          {/* Animated Pipe */}
          <div
            className={`vsb-pipe-channel ${
              !isStreaming ? 'is-paused' : inBackground && collector === 'naive' ? 'is-leaking' : ''
            }`}
          >
            {isStreaming ? (
              [0, 1, 2, 3, 4].map((dotIdx) => (
                <span
                  key={dotIdx}
                  className={`vsb-dot ${
                    pulseStep === dotIdx
                      ? inBackground && collector === 'naive'
                        ? 'is-lit-danger'
                        : 'is-lit-ok'
                      : ''
                  }`}
                />
              ))
            ) : (
              <span
                className="vsb-and-code"
                style={{ fontSize: 11, fontWeight: 700, margin: '0 auto', color: 'var(--android-accent, #0d9488)' }}
              >
                Paused cleanly at ON_STOP
              </span>
            )}
          </div>

          {/* Collector & Battery */}
          <div className="vsb-card-subtle">
            <div className="vsb-node-row">
              <span style={{ fontSize: 11.5, fontWeight: 700 }}>
                {inBackground && collector === 'naive' ? (
                  <span style={{ color: 'var(--danger-accent, #dc2626)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Battery size={13} /> Draining!
                  </span>
                ) : (
                  <span style={{ color: 'var(--android-accent, #0d9488)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <BatteryCharging size={13} /> {inBackground ? '0% BG Drain' : 'Collecting'}
                  </span>
                )}
              </span>
            </div>
            <div className="vsb-muted" style={{ marginTop: 2 }}>
              Events: <strong>{totalEmissions}</strong>
              {bgEmissions > 0 && (
                <span style={{ color: 'var(--danger-accent, #dc2626)', fontWeight: 700 }}>
                  {' '}({bgEmissions} wasted in BG!)
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className={`vsb-caption-bar ${
          inBackground && collector === 'naive' ? 'is-danger' : inBackground ? 'is-and' : ''
        }`}
      >
        <span>
          {inBackground && collector === 'naive'
            ? 'GOTCHA: collectAsState() ignores Android Activity lifecycle! GPS/WebSocket keeps running after ON_STOP until the process dies.'
            : inBackground
              ? 'collectAsStateWithLifecycle() stops collecting at ON_STOP and automatically restarts at ON_START — always the Android default.'
              : 'Toggle Background to see why Android teams enforce collectAsStateWithLifecycle() over plain collectAsState().'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   9. nav-backstack-phones — Dual Miniature Phone Preview (iPhone + Pixel)
   ============================================================================ */
type NavRoute = 'Home' | 'Detail(42)' | 'Checkout';

const NavBackstackPhonesScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [stack, setStack] = useState<NavRoute[]>(['Home']);
  const top = stack[stack.length - 1];

  const pushDetail = () => {
    if (top === 'Home') setStack(['Home', 'Detail(42)']);
  };
  const pushCheckout = () => {
    if (top === 'Detail(42)') setStack(['Home', 'Detail(42)', 'Checkout']);
    else if (top === 'Home') setStack(['Home', 'Detail(42)', 'Checkout']);
  };
  const pop = () => {
    if (stack.length > 1) setStack((prev) => prev.slice(0, -1));
  };
  const popToRoot = () => {
    setStack(['Home']);
  };

  const renderScreenContent = (platform: 'ios' | 'android') => {
    if (top === 'Home') {
      return (
        <div className="vsb-screen-body" key={`${platform}-home`}>
          <span className={`vsb-pill ${platform === 'ios' ? 'vsb-pill-ios vsb-ios-code' : 'vsb-pill-and vsb-and-code'}`}>
            {platform === 'ios' ? 'RootView' : '@Serializable data object Home'}
          </span>
          <div className="vsb-card-subtle" style={{ padding: 8 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700 }}>Featured Sneaker #42</div>
            <div className="vsb-muted" style={{ fontSize: 10.5 }}>$129 · Tap Push Detail</div>
          </div>
          <button
            type="button"
            className={`vsb-mini-btn ${platform === 'ios' ? 'is-ios' : 'is-and'}`}
            onClick={pushDetail}
          >
            Open Detail #42 →
          </button>
        </div>
      );
    }
    if (top === 'Detail(42)') {
      return (
        <div className="vsb-screen-body" key={`${platform}-detail`}>
          <span className={`vsb-pill ${platform === 'ios' ? 'vsb-pill-ios vsb-ios-code' : 'vsb-pill-and vsb-and-code'}`}>
            {platform === 'ios' ? 'DetailView(id: 42)' : 'Detail(id = 42)'}
          </span>
          <div className="vsb-card-subtle" style={{ padding: 8 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700 }}>Item #42 Specs</div>
            <div className="vsb-muted" style={{ fontSize: 10.5 }}>Type-safe route arg passed</div>
          </div>
          <button
            type="button"
            className={`vsb-mini-btn ${platform === 'ios' ? 'is-ios' : 'is-and'}`}
            onClick={pushCheckout}
          >
            Proceed to Checkout →
          </button>
        </div>
      );
    }
    return (
      <div className="vsb-screen-body" key={`${platform}-checkout`}>
        <span className={`vsb-pill ${platform === 'ios' ? 'vsb-pill-ios vsb-ios-code' : 'vsb-pill-and vsb-and-code'}`}>
          {platform === 'ios' ? 'CheckoutView' : '@Serializable data object Checkout'}
        </span>
        <div className="vsb-card-subtle" style={{ padding: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700 }}>Order Total · $129</div>
          <div className="vsb-muted" style={{ fontSize: 10.5 }}>Ready to popUpTo&lt;Home&gt;</div>
        </div>
        <button
          type="button"
          className={`vsb-mini-btn ${platform === 'ios' ? 'is-ios' : 'is-and'}`}
          onClick={popToRoot}
        >
          Finish · Pop to Root
        </button>
      </div>
    );
  };

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button
          type="button"
          className="vsb-btn vsb-btn-primary"
          onClick={pushDetail}
          disabled={top !== 'Home'}
        >
          Push Detail
        </button>
        <button
          type="button"
          className="vsb-btn vsb-btn-primary"
          onClick={pushCheckout}
          disabled={top === 'Checkout'}
        >
          Push Checkout
        </button>
        <button type="button" className="vsb-btn" onClick={pop} disabled={stack.length <= 1}>
          Pop
        </button>
        <button type="button" className="vsb-btn vsb-btn-warn" onClick={popToRoot} disabled={stack.length <= 1}>
          Pop to Root (popUpTo)
        </button>
      </div>

      {/* Dual Miniature Phones */}
      <div className="vsb-phones-row">
        {/* iPhone Frame */}
        <div className="vsb-phone-col">
          <span className="vsb-pill vsb-pill-ios vsb-ios-code">
            {iosLens === 'swiftui' ? 'NavigationStack(path:)' : 'UINavigationController'}
          </span>
          <div className="vsb-phone vsb-phone-ios">
            <div className="vsb-phone-status">
              <span>9:41</span>
              <span className="vsb-dynamic-island" aria-hidden="true" />
              <span>5G</span>
            </div>
            <div className="vsb-phone-screen">
              <div className="vsb-appbar">
                {stack.length > 1 ? (
                  <button type="button" className="vsb-appbar-back is-ios" onClick={pop}>
                    <ChevronLeft size={14} />
                    Back
                  </button>
                ) : (
                  <span style={{ width: 42 }} />
                )}
                <span>{top === 'Detail(42)' ? 'Detail' : top}</span>
                <span style={{ width: 42 }} />
              </div>
              {renderScreenContent('ios')}
            </div>
            <div className="vsb-phone-footer">
              <span className="vsb-home-bar" />
            </div>
          </div>
        </div>

        {/* Android Pixel Frame */}
        <div className="vsb-phone-col">
          <span className="vsb-pill vsb-pill-and vsb-and-code">NavHost + @Serializable</span>
          <div className="vsb-phone vsb-phone-and">
            <div className="vsb-phone-status">
              <span>9:41</span>
              <span className="vsb-punch-hole" aria-hidden="true" />
              <span>5G</span>
            </div>
            <div className="vsb-phone-screen">
              <div className="vsb-appbar" style={{ justifyContent: 'flex-start' }}>
                {stack.length > 1 && (
                  <button
                    type="button"
                    className="vsb-appbar-back is-and"
                    onClick={pop}
                    aria-label="Android Up button"
                  >
                    <ArrowLeft size={14} />
                  </button>
                )}
                <span>{top === 'Detail(42)' ? 'Detail #42' : top}</span>
              </div>
              {renderScreenContent('android')}
            </div>
            <div className="vsb-phone-footer">
              <span className="vsb-home-bar" />
            </div>
          </div>
        </div>
      </div>

      {/* Live Back Stack Tray */}
      <div className="vsb-stack-tray">
        <span className="vsb-muted" style={{ fontWeight: 700 }}>
          Back Stack ({stack.length}):
        </span>
        {stack.map((route, idx) => (
          <React.Fragment key={route}>
            {idx > 0 && <span className="vsb-muted">→</span>}
            <span className={`vsb-stack-chip vsb-and-code ${idx === stack.length - 1 ? 'is-top' : ''}`}>
              {route}
              {idx === stack.length - 1 ? ' (Top)' : ''}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   10. nav-system-back-phone — Interactive Pixel Phone + BackHandler Intercept
   ============================================================================ */
const NavSystemBackPhoneScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [hasDraft, setHasDraft] = useState(true);
  const [screen, setScreen] = useState<'editor' | 'list'>('editor');
  const [showConfirm, setShowConfirm] = useState(false);
  const [interceptLog, setInterceptLog] = useState(
    'Tap Android’s System Back (◁) or Left-Edge Swipe pill while "Unsaved Draft" is ON.',
  );

  const triggerSystemBack = (source: 'triangle' | 'gesture') => {
    if (screen === 'list') {
      setInterceptLog('Already on root List screen — System Back would exit the app.');
      return;
    }
    if (hasDraft) {
      setShowConfirm(true);
      setInterceptLog(
        `Intercepted via ${source === 'triangle' ? '◁ System Back' : 'Predictive Back Edge Swipe'}! BackHandler(enabled = true) blocked pop and opened confirmation dialog.`,
      );
    } else {
      setShowConfirm(false);
      setScreen('list');
      setInterceptLog(
        'hasDraft = false → BackHandler disabled → NavController popped straight back to List.',
      );
    }
  };

  const reset = () => {
    setScreen('editor');
    setShowConfirm(false);
    setHasDraft(true);
    setInterceptLog('Back on Editor screen with unsaved draft changes.');
  };

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button
          type="button"
          className={`vsb-btn ${hasDraft ? 'vsb-btn-warn' : ''}`}
          aria-pressed={hasDraft}
          onClick={() => {
            setHasDraft((d) => !d);
            setShowConfirm(false);
          }}
        >
          <ShieldAlert size={13} />
          Unsaved Draft Changes: {hasDraft ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          className="vsb-btn vsb-btn-primary"
          onClick={() => triggerSystemBack('triangle')}
        >
          ◁ Tap System Back
        </button>

        <button type="button" className="vsb-btn" onClick={reset}>
          <RotateCcw size={13} />
          Reset Editor
        </button>
      </div>

      <div className="vsb-grid-2" style={{ alignItems: 'center' }}>
        {/* Interactive Miniature Pixel Phone */}
        <div className="vsb-phone-col">
          <span className="vsb-pill vsb-pill-and vsb-and-code">
            BackHandler(enabled = {String(hasDraft)})
          </span>
          <div className="vsb-phone vsb-phone-and">
            <div className="vsb-phone-status">
              <span>9:41</span>
              <span className="vsb-punch-hole" aria-hidden="true" />
              <span>5G</span>
            </div>

            <div className="vsb-phone-screen vsb-phone-screen-tall">
              {/* Interactive edge swipe trigger */}
              {screen === 'editor' && !showConfirm && (
                <button
                  type="button"
                  className="vsb-edge-pill"
                  onClick={() => triggerSystemBack('gesture')}
                  title="Simulate Android Predictive Back edge swipe"
                  aria-label="Simulate edge swipe back"
                >
                  ‹
                </button>
              )}

              <div className="vsb-appbar" style={{ justifyContent: 'flex-start' }}>
                {screen === 'editor' && (
                  <button
                    type="button"
                    className="vsb-appbar-back is-and"
                    onClick={() => triggerSystemBack('triangle')}
                    aria-label="Navigate up"
                  >
                    <ArrowLeft size={14} />
                  </button>
                )}
                <span>{screen === 'editor' ? 'Edit Note' : 'All Notes'}</span>
              </div>

              {screen === 'editor' ? (
                <div className="vsb-screen-body" key="editor">
                  <div className="vsb-card-subtle" style={{ padding: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700 }}>Migration Notes</div>
                    <div className="vsb-muted" style={{ fontSize: 10.5, marginTop: 2 }}>
                      {hasDraft
                        ? '• Remember BackHandler for drafts… (edited)'
                        : '• All changes synced ✓'}
                    </div>
                  </div>
                  <span className={`vsb-pill ${hasDraft ? 'vsb-pill-warn' : 'vsb-pill-and'}`}>
                    {hasDraft ? 'hasDraft = true (Protected)' : 'hasDraft = false (Clean)'}
                  </span>
                  <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                    Tap <strong>◁ Back</strong> below or the left-edge swipe tab!
                  </div>
                </div>
              ) : (
                <div className="vsb-screen-body" key="list">
                  <span className="vsb-pill vsb-pill-and">
                    <CheckCircle2 size={11} /> Popped to Previous Screen
                  </span>
                  <div className="vsb-card-subtle" style={{ padding: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700 }}>Notes Inbox (3)</div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      Back navigation completed safely.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="vsb-mini-btn is-and"
                    onClick={() => {
                      setScreen('editor');
                      setShowConfirm(false);
                    }}
                  >
                    Re-open Editor
                  </button>
                </div>
              )}

              {/* Material 3 Discard Dialog */}
              {showConfirm && (
                <div className="vsb-scrim is-center">
                  <div className="vsb-dialog vsb-dialog-and" role="dialog" aria-label="Discard draft">
                    <div style={{ fontSize: 12, fontWeight: 700 }}>Discard unsaved draft?</div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      Intercepted by <span className="vsb-and-code">BackHandler</span>.
                    </div>
                    <div className="vsb-dialog-actions">
                      <button
                        type="button"
                        className="vsb-mini-btn"
                        onClick={() => {
                          setShowConfirm(false);
                          setInterceptLog('User kept editing — screen stayed on Back Stack.');
                        }}
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        className="vsb-mini-btn is-danger"
                        onClick={() => {
                          setShowConfirm(false);
                          setHasDraft(false);
                          setScreen('list');
                          setInterceptLog('User confirmed discard → navigated back to All Notes.');
                        }}
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Android System Navigation Bar with interactive Back Triangle */}
            <div className="vsb-and-navbar">
              <button
                type="button"
                className="vsb-sys-back-btn"
                onClick={() => triggerSystemBack('triangle')}
                aria-label="Android System Back Triangle"
              >
                ◁ Back
              </button>
              <span style={{ fontSize: 11, opacity: 0.45 }} aria-hidden="true">
                ○
              </span>
              <span style={{ fontSize: 11, opacity: 0.45 }} aria-hidden="true">
                □
              </span>
            </div>
          </div>
        </div>

        {/* iOS UX Contrast Card */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">Why Android Differs from iOS</span>
            <span className="vsb-pill vsb-pill-ios vsb-ios-code">
              {iosLens === 'swiftui' ? '.interactiveDismissDisabled' : 'UIAdaptivePresentationDelegate'}
            </span>
          </div>

          <div className="vsb-card-subtle">
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 3 }}>
              Universal OS Back Gesture
            </div>
            <div className="vsb-muted">
              Every Android device has a system-wide Back gesture (left/right edge) or ◁ button — even inside modal sheets, drawers, and custom overlays.
            </div>
          </div>

          <div className="vsb-card-subtle">
            <div className="vsb-and-code" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 3 }}>
              BackHandler(enabled = hasDraft)
            </div>
            <div className="vsb-muted">
              Keep <span className="vsb-and-code">enabled</span> strictly scoped to dirty state so Android 14+ <strong>Predictive Back</strong> animations still work smoothly when clean!
            </div>
          </div>

          <div className="vsb-card-subtle">
            <div className="vsb-ios-code" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 3 }}>
              {iosLens === 'swiftui' ? 'iOS SwiftUI Parallel' : 'iOS UIKit Parallel'}
            </div>
            <div className="vsb-muted">
              {iosLens === 'swiftui'
                ? 'On iOS, hiding the back button or applying .interactiveDismissDisabled(hasDraft) on a sheet covers most exit paths.'
                : 'On UIKit, you guard dismiss via UIAdaptivePresentationControllerDelegate or custom barButtonItem handlers.'}
            </div>
          </div>
        </div>
      </div>

      <div className={`vsb-caption-bar ${showConfirm ? 'is-warn' : 'is-and'}`}>
        <span>{interceptLog}</span>
      </div>
    </div>
  );
};

/* ============================================================================
   11. nav-sheets-phones — Dual Miniature Phone Preview (Sheets & Alert Dialogs)
   ============================================================================ */
type OverlayState = 'none' | 'half' | 'full' | 'alert';

const NavSheetsPhonesScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [overlay, setOverlay] = useState<OverlayState>('half');

  return (
    <div className="vsb-scene">
      <div className="vsb-controls">
        <button
          type="button"
          className={`vsb-btn ${overlay === 'half' ? 'vsb-btn-primary' : ''}`}
          onClick={() => setOverlay('half')}
        >
          Open Sheet (Half)
        </button>
        <button
          type="button"
          className={`vsb-btn ${overlay === 'full' ? 'vsb-btn-primary' : ''}`}
          onClick={() => setOverlay('full')}
        >
          Expand Full
        </button>
        <button
          type="button"
          className={`vsb-btn ${overlay === 'alert' ? 'vsb-btn-warn' : ''}`}
          onClick={() => setOverlay('alert')}
        >
          Show Alert Dialog
        </button>
        <button
          type="button"
          className="vsb-btn"
          onClick={() => setOverlay('none')}
          disabled={overlay === 'none'}
        >
          <X size={13} />
          Dismiss
        </button>
      </div>

      <div className="vsb-phones-row">
        {/* iOS iPhone Preview */}
        <div className="vsb-phone-col">
          <span className="vsb-pill vsb-pill-ios vsb-ios-code">
            {overlay === 'alert'
              ? iosLens === 'swiftui'
                ? '.alert("Delete?", ...)'
                : 'UIAlertController(.alert)'
              : iosLens === 'swiftui'
                ? '.sheet + .presentationDetents'
                : 'UISheetPresentationController'}
          </span>
          <div className="vsb-phone vsb-phone-ios">
            <div className="vsb-phone-status">
              <span>9:41</span>
              <span className="vsb-dynamic-island" aria-hidden="true" />
              <span>5G</span>
            </div>
            <div className="vsb-phone-screen vsb-phone-screen-tall">
              <div className="vsb-appbar">
                <span>Library</span>
                <span className="vsb-ios-code" style={{ fontSize: 10.5, color: 'var(--ios-accent, #007aff)' }}>
                  iOS
                </span>
              </div>
              <div className="vsb-screen-body">
                <div className="vsb-card-subtle" style={{ padding: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700 }}>Filter &amp; Sort</div>
                  <div className="vsb-muted" style={{ fontSize: 10 }}>
                    Tap buttons above to animate sheet detents &amp; alert.
                  </div>
                </div>
              </div>

              {(overlay === 'half' || overlay === 'full') && (
                <div className="vsb-scrim" onClick={() => setOverlay('none')}>
                  <div
                    className={`vsb-sheet ${overlay === 'full' ? 'is-full' : 'is-half'}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="vsb-sheet-handle" />
                    <div className="vsb-node-row">
                      <span style={{ fontSize: 11.5, fontWeight: 700 }}>Filter Options</span>
                      <span className="vsb-pill vsb-pill-ios vsb-ios-code">
                        {overlay === 'full' ? '.large' : '.medium'}
                      </span>
                    </div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      {iosLens === 'swiftui'
                        ? '.presentationDetents([.medium, .large])'
                        : 'detents = [.medium(), .large()]'}
                    </div>
                    {overlay === 'full' && (
                      <div className="vsb-card-subtle" style={{ padding: 7, fontSize: 10.5 }}>
                        Expanded detent reveals advanced filters &amp; categories.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {overlay === 'alert' && (
                <div className="vsb-scrim is-center" onClick={() => setOverlay('none')}>
                  <div className="vsb-dialog vsb-dialog-ios" onClick={(e) => e.stopPropagation()}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>Delete Item?</div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      This cannot be undone.
                    </div>
                    <div className="vsb-dialog-actions">
                      <button type="button" className="vsb-mini-btn" onClick={() => setOverlay('none')}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="vsb-mini-btn is-danger"
                        onClick={() => setOverlay('none')}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="vsb-phone-footer">
              <span className="vsb-home-bar" />
            </div>
          </div>
        </div>

        {/* Android Pixel Preview */}
        <div className="vsb-phone-col">
          <span className="vsb-pill vsb-pill-and vsb-and-code">
            {overlay === 'alert' ? 'Material 3 AlertDialog' : 'ModalBottomSheet'}
          </span>
          <div className="vsb-phone vsb-phone-and">
            <div className="vsb-phone-status">
              <span>9:41</span>
              <span className="vsb-punch-hole" aria-hidden="true" />
              <span>5G</span>
            </div>
            <div className="vsb-phone-screen vsb-phone-screen-tall">
              <div className="vsb-appbar">
                <span>Library</span>
                <span className="vsb-and-code" style={{ fontSize: 10.5, color: 'var(--android-accent, #0d9488)' }}>
                  M3
                </span>
              </div>
              <div className="vsb-screen-body">
                <div className="vsb-card-subtle" style={{ padding: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700 }}>Filter &amp; Sort</div>
                  <div className="vsb-muted" style={{ fontSize: 10 }}>
                    Driven by boolean state + SheetState.
                  </div>
                </div>
              </div>

              {(overlay === 'half' || overlay === 'full') && (
                <div className="vsb-scrim" onClick={() => setOverlay('none')}>
                  <div
                    className={`vsb-sheet ${overlay === 'full' ? 'is-full' : 'is-half'}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="vsb-sheet-handle" />
                    <div className="vsb-node-row">
                      <span style={{ fontSize: 11.5, fontWeight: 700 }}>Filter Options</span>
                      <span className="vsb-pill vsb-pill-and vsb-and-code">
                        {overlay === 'full' ? 'Expanded' : 'PartiallyExpanded'}
                      </span>
                    </div>
                    <div className="vsb-muted vsb-and-code" style={{ fontSize: 10 }}>
                      rememberModalBottomSheetState()
                    </div>
                    {overlay === 'full' && (
                      <div className="vsb-card-subtle" style={{ padding: 7, fontSize: 10.5 }}>
                        Swipe handle or tap scrim / System Back to call onDismissRequest.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {overlay === 'alert' && (
                <div className="vsb-scrim is-center" onClick={() => setOverlay('none')}>
                  <div className="vsb-dialog vsb-dialog-and" onClick={(e) => e.stopPropagation()}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>Delete item?</div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      This action removes it permanently.
                    </div>
                    <div className="vsb-dialog-actions">
                      <button type="button" className="vsb-mini-btn" onClick={() => setOverlay('none')}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="vsb-mini-btn is-and"
                        onClick={() => setOverlay('none')}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="vsb-phone-footer">
              <span className="vsb-home-bar" />
            </div>
          </div>
        </div>
      </div>

      <div className="vsb-caption-bar">
        <span>
          Compose renders <span className="vsb-and-code">ModalBottomSheet</span> and{' '}
          <span className="vsb-and-code">AlertDialog</span> conditionally via{' '}
          <span className="vsb-and-code">if (showSheet) {'{ ... }'}</span> and always requires an{' '}
          <span className="vsb-and-code">onDismissRequest</span> callback for scrim &amp; System Back taps.
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   12. nav-deeplink-routing — Interactive URL-to-Screen Router
   ============================================================================ */
type LinkPresetId = 'https' | 'scheme';

interface LinkPreset {
  id: LinkPresetId;
  uri: string;
  kindLabel: string;
  iosSteps: { title: string; code: string; desc: string }[];
  andSteps: { title: string; code: string; desc: string }[];
  stackResult: string[];
}

const LINK_PRESETS: Record<LinkPresetId, LinkPreset> = {
  https: {
    id: 'https',
    uri: 'https://app.co/item/42',
    kindLabel: 'Universal Link / Android App Link',
    iosSteps: [
      {
        title: 'Domain Verification',
        code: 'apple-app-site-association',
        desc: 'iOS checks /.well-known/apple-app-site-association on app.co.',
      },
      {
        title: 'URL Handoff',
        code: '.onOpenURL { url in ... }',
        desc: 'Delivers URL to SwiftUI scene (or scene(_:openURLContexts:) in UIKit).',
      },
      {
        title: 'Manual Path Push',
        code: 'path.append(Route.item(42))',
        desc: 'You parse URL components and append to NavigationPath yourself.',
      },
    ],
    andSteps: [
      {
        title: 'Domain Verification',
        code: 'assetlinks.json + autoVerify="true"',
        desc: 'Android verifies /.well-known/assetlinks.json with your SHA-256 cert.',
      },
      {
        title: 'Intent Dispatch',
        code: 'Intent(ACTION_VIEW, uri)',
        desc: 'OS launches Activity matching <intent-filter> without chooser dialog.',
      },
      {
        title: 'NavDeepLink Match',
        code: 'navDeepLink<ItemDetail>(basePath)',
        desc: 'Navigation extracts id = 42 automatically & synthesizes [Home → ItemDetail(42)].',
      },
    ],
    stackResult: ['Home (Synthesized)', 'ItemDetail(id = 42)'],
  },
  scheme: {
    id: 'scheme',
    uri: 'myapp://profile/alex',
    kindLabel: 'Custom URL Scheme',
    iosSteps: [
      {
        title: 'Scheme Registration',
        code: 'Info.plist · CFBundleURLTypes',
        desc: 'Registers myapp:// scheme locally (no web domain verification).',
      },
      {
        title: 'URL Handoff',
        code: '.onOpenURL { url in ... }',
        desc: 'Opens app directly with myapp://profile/alex.',
      },
      {
        title: 'Manual Route Parse',
        code: 'path.append(Route.profile("alex"))',
        desc: 'App parses host/path and builds navigation stack manually.',
      },
    ],
    andSteps: [
      {
        title: 'Manifest Intent Filter',
        code: '<data android:scheme="myapp" />',
        desc: 'Declared inside AndroidManifest.xml on the host Activity.',
      },
      {
        title: 'Intent Dispatch',
        code: 'Intent(ACTION_VIEW, uri)',
        desc: 'System routes URI directly into NavHost.',
      },
      {
        title: 'NavDeepLink Match',
        code: 'navDeepLink<Profile>("myapp://profile")',
        desc: 'Deserializes handle = "alex" & synthesizes [Home → Profile("alex")].',
      },
    ],
    stackResult: ['Home (Synthesized)', 'Profile(handle = "alex")'],
  },
};

const NavDeeplinkRoutingScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [presetId, setPresetId] = useState<LinkPresetId>('https');
  const [activeStage, setActiveStage] = useState<number>(-1); // -1 idle, 0..2 pipeline steps, 3 complete
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const preset = LINK_PRESETS[presetId];

  const dispatchLink = () => {
    clearTimers();
    setActiveStage(0);
    timersRef.current.push(
      window.setTimeout(() => setActiveStage(1), 480),
      window.setTimeout(() => setActiveStage(2), 980),
      window.setTimeout(() => setActiveStage(3), 1480),
    );
  };

  const selectPreset = (next: LinkPresetId) => {
    clearTimers();
    setPresetId(next);
    setActiveStage(-1);
  };

  return (
    <div className="vsb-scene">
      <div className="vsb-controls-split">
        <div className="vsb-btn-group" role="group" aria-label="Deep link sample">
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${presetId === 'https' ? 'is-active-and' : ''}`}
            onClick={() => selectPreset('https')}
          >
            https://app.co/item/42
          </button>
          <button
            type="button"
            className={`vsb-seg vsb-and-code ${presetId === 'scheme' ? 'is-active-and' : ''}`}
            onClick={() => selectPreset('scheme')}
          >
            myapp://profile/alex
          </button>
        </div>

        <button type="button" className="vsb-btn vsb-btn-primary" onClick={dispatchLink}>
          <Send size={13} />
          Dispatch Link
        </button>
      </div>

      {/* URI Bar */}
      <div className="vsb-uri-bar">
        <Link2 size={14} style={{ color: 'var(--android-accent, #0d9488)', flexShrink: 0 }} />
        <span className="vsb-and-code" style={{ fontWeight: 700 }}>
          {preset.uri}
        </span>
        <span className="vsb-pill vsb-pill-neutral">{preset.kindLabel}</span>
      </div>

      {/* Side-by-side Pipelines */}
      <div className="vsb-grid-2">
        {/* iOS Pipeline */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">iOS Deep Link Flow</span>
            <span className="vsb-pill vsb-pill-ios vsb-ios-code">
              {iosLens === 'swiftui' ? '.onOpenURL' : 'scene(_:openURLContexts:)'}
            </span>
          </div>

          <div className="vsb-pipeline">
            {preset.iosSteps.map((step, i) => {
              const adjustedCode =
                i === 1 && iosLens === 'uikit' ? 'scene(_:openURLContexts:)' : step.code;
              const isLit = activeStage === i || activeStage === 3;
              return (
                <div
                  key={step.title}
                  className={`vsb-pipe-step ${isLit ? 'is-active-ios' : ''}`}
                >
                  <span className="vsb-pipe-badge">{i + 1}</span>
                  <div style={{ minWidth: 0 }}>
                    <div className="vsb-ios-code" style={{ fontSize: 11, fontWeight: 700, wordBreak: 'break-word' }}>
                      {adjustedCode}
                    </div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      {step.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Android Pipeline */}
        <div className="vsb-card">
          <div className="vsb-card-header">
            <span className="vsb-card-title">Android Navigation Flow</span>
            <span className="vsb-pill vsb-pill-and vsb-and-code">navDeepLink</span>
          </div>

          <div className="vsb-pipeline">
            {preset.andSteps.map((step, i) => {
              const isLit = activeStage === i || activeStage === 3;
              return (
                <div
                  key={step.title}
                  className={`vsb-pipe-step ${isLit ? 'is-active-and' : ''}`}
                >
                  <span className="vsb-pipe-badge">{i + 1}</span>
                  <div style={{ minWidth: 0 }}>
                    <div className="vsb-and-code" style={{ fontSize: 11, fontWeight: 700, wordBreak: 'break-word' }}>
                      {step.code}
                    </div>
                    <div className="vsb-muted" style={{ fontSize: 10.5 }}>
                      {step.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Synthesized Back Stack Output */}
      <div className="vsb-stack-tray">
        <span className="vsb-muted" style={{ fontWeight: 700 }}>
          Android Synthesized Back Stack:
        </span>
        {activeStage >= 2 ? (
          preset.stackResult.map((entry, idx) => (
            <React.Fragment key={entry}>
              {idx > 0 && <span className="vsb-muted">→</span>}
              <span
                className={`vsb-stack-chip vsb-and-code ${
                  idx === preset.stackResult.length - 1 ? 'is-top' : ''
                }`}
              >
                {entry}
              </span>
            </React.Fragment>
          ))
        ) : (
          <span className="vsb-muted">Click &quot;Dispatch Link&quot; to watch route matching &amp; back stack synthesis.</span>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   Group B Registry Export (Decks 4–6: 12 Bespoke Interactive Scenes)
   ============================================================================ */
export function renderSceneGroupB(sceneId: VisualSceneId, iosLens: IOSLens): React.ReactNode | null {
  switch (sceneId) {
    // Deck 4 — State & Recomposition
    case 'state-udf-loop':
      return <StateUdfLoopScene iosLens={iosLens} />;
    case 'state-hoisting-flow':
      return <StateHoistingFlowScene iosLens={iosLens} />;
    case 'state-recomposition-tree':
      return <StateRecompositionTreeScene iosLens={iosLens} />;
    case 'state-side-effects':
      return <StateSideEffectsScene iosLens={iosLens} />;

    // Deck 5 — Coroutines & Flow
    case 'coroutines-suspend-timeline':
      return <CoroutinesSuspendTimelineScene iosLens={iosLens} />;
    case 'coroutines-dispatchers':
      return <CoroutinesDispatchersScene iosLens={iosLens} />;
    case 'coroutines-scope-tree':
      return <CoroutinesScopeTreeScene iosLens={iosLens} />;
    case 'coroutines-flow-lifecycle':
      return <CoroutinesFlowLifecycleScene iosLens={iosLens} />;

    // Deck 6 — Navigation & Back Stack
    case 'nav-backstack-phones':
      return <NavBackstackPhonesScene iosLens={iosLens} />;
    case 'nav-system-back-phone':
      return <NavSystemBackPhoneScene iosLens={iosLens} />;
    case 'nav-sheets-phones':
      return <NavSheetsPhonesScene iosLens={iosLens} />;
    case 'nav-deeplink-routing':
      return <NavDeeplinkRoutingScene iosLens={iosLens} />;

    default:
      return null;
  }
}
