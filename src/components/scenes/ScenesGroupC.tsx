import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Bell,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Layers,
  MapPin,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import type { IOSLens, VisualSceneId } from '../../types';
import './scenesGroupC.css';

interface SceneProps {
  iosLens: IOSLens;
}

/* ============================================================================
   1. DECK 7 — 'arch-udf-layers'
   Interactive 4-layer UDF architecture stack with animated Trace Fetch
   ============================================================================ */
interface UdfLayerMeta {
  id: string;
  name: string;
  androidApi: string;
  iosSwiftUI: string;
  iosUIKit: string;
  thread: string;
  downAction: string;
  upPayload: string;
  note: string;
}

const UDF_LAYERS: UdfLayerMeta[] = [
  {
    id: 'ui',
    name: '1. UI Layer',
    androidApi: '@Composable FeedScreen / Fragment',
    iosSwiftUI: 'FeedView (struct View)',
    iosUIKit: 'FeedViewController (UIViewController)',
    thread: 'Dispatchers.Main · @MainActor',
    downAction: 'User taps Refresh → calls vm.refresh()',
    upPayload: 'Renders immutable FeedUiState.Success(items)',
    note: 'Stateless renderer: observes StateFlow via collectAsStateWithLifecycle() and emits user intents downward.',
  },
  {
    id: 'vm',
    name: '2. ViewModel (State Holder)',
    androidApi: 'FeedViewModel · StateFlow<UiState>',
    iosSwiftUI: '@Observable FeedStore',
    iosUIKit: 'FeedViewModel / Coordinator',
    thread: 'viewModelScope (Main-safe)',
    downAction: 'Launches coroutine → repo.fetchFeed()',
    upPayload: 'Maps Result → _uiState.update { Success(it) }',
    note: 'Survives configuration changes (rotation). Never holds Activity/View refs; exposes read-only StateFlow.',
  },
  {
    id: 'repo',
    name: '3. Repository (Single Source of Truth)',
    androidApi: 'FeedRepository (suspend + Flow)',
    iosSwiftUI: 'FeedRepository (Swift actor)',
    iosUIKit: 'FeedRepository (protocol + impl)',
    thread: 'Main-safe suspend functions',
    downAction: 'Coordinates Retrofit refresh & Room cache write',
    upPayload: 'Emits reactive Flow<List<Article>> from DB',
    note: 'Android recommends main-safe repositories: callers never guess which Dispatcher to switch to.',
  },
  {
    id: 'data',
    name: '4. Data Sources (Network + Room DB)',
    androidApi: 'Retrofit API + Room @Dao',
    iosSwiftUI: 'URLSession + SwiftData',
    iosUIKit: 'URLSession + CoreData',
    thread: 'Dispatchers.IO (off-main)',
    downAction: 'GET /v1/feed → upserts rows in SQLite',
    upPayload: 'Room invalidation triggers fresh query emission',
    note: 'Room @Dao returns Flow<List<Entity>> natively and executes disk I/O off the main thread.',
  },
];

const TRACE_SEQUENCE: { layerIdx: number; dir: 'down' | 'up' }[] = [
  { layerIdx: 0, dir: 'down' },
  { layerIdx: 1, dir: 'down' },
  { layerIdx: 2, dir: 'down' },
  { layerIdx: 3, dir: 'down' },
  { layerIdx: 3, dir: 'up' },
  { layerIdx: 2, dir: 'up' },
  { layerIdx: 1, dir: 'up' },
  { layerIdx: 0, dir: 'up' },
];

const ArchUdfLayersScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(1);
  const [traceStep, setTraceStep] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const startTrace = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setTraceStep(0);
    setSelectedIdx(0);
    let step = 0;
    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= TRACE_SEQUENCE.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setTraceStep(null);
      } else {
        setTraceStep(step);
        setSelectedIdx(TRACE_SEQUENCE[step].layerIdx);
      }
    }, 520);
  };

  const activeTrace = traceStep !== null ? TRACE_SEQUENCE[traceStep] : null;
  const focused = UDF_LAYERS[selectedIdx];

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-controls" style={{ width: 'auto' }}>
          <button
            type="button"
            className="vsc-btn vsc-btn-primary"
            onClick={startTrace}
            disabled={traceStep !== null}
          >
            <Play size={14} />
            {traceStep !== null ? 'Tracing Fetch…' : 'Trace Fetch'}
          </button>
          <span className="vsc-pill vsc-pill-neutral">
            Tap any layer to inspect
          </span>
        </div>
        <span className="vsc-pill vsc-pill-ios">
          Lens: {iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit'}
        </span>
      </div>

      <div className="vsc-udf-shell">
        <div
          className={`vsc-udf-rail ${activeTrace?.dir === 'down' ? 'is-down' : ''}`}
          aria-hidden="true"
        >
          <ArrowDown size={13} />
          <span className="vsc-udf-rail-text">Events Down</span>
          <ArrowDown size={13} />
        </div>

        <div className="vsc-udf-stack">
          {UDF_LAYERS.map((layer, idx) => {
            const isDown = activeTrace?.layerIdx === idx && activeTrace.dir === 'down';
            const isUp = activeTrace?.layerIdx === idx && activeTrace.dir === 'up';
            const isSelected = selectedIdx === idx;
            const iosText = iosLens === 'swiftui' ? layer.iosSwiftUI : layer.iosUIKit;

            return (
              <button
                key={layer.id}
                type="button"
                className={`vsc-udf-layer ${isSelected ? 'is-selected' : ''} ${
                  isDown ? 'is-pulse-down' : isUp ? 'is-pulse-up' : ''
                }`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="vsc-udf-layer-top">
                  <span className="vsc-udf-layer-name">{layer.name}</span>
                  {isDown && (
                    <span className="vsc-pill vsc-pill-ios">↓ Event / Call</span>
                  )}
                  {isUp && (
                    <span className="vsc-pill vsc-pill-android">↑ Immutable UiState</span>
                  )}
                </div>
                <div className="vsc-udf-badges">
                  <span className="vsc-pill vsc-pill-android vsc-code-android">
                    {layer.androidApi}
                  </span>
                  <span className="vsc-pill vsc-pill-ios vsc-code-ios">
                    {iosText}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div
          className={`vsc-udf-rail ${activeTrace?.dir === 'up' ? 'is-up' : ''}`}
          aria-hidden="true"
        >
          <ArrowUp size={13} />
          <span className="vsc-udf-rail-text">State Up</span>
          <ArrowUp size={13} />
        </div>
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <Layers size={14} />
          <span>{focused.name}</span>
          <span className="vsc-pill vsc-pill-neutral vsc-code-android">{focused.thread}</span>
        </div>
        <div>
          {activeTrace?.dir === 'down'
            ? `↓ Request: ${focused.downAction}`
            : activeTrace?.dir === 'up'
              ? `↑ State: ${focused.upPayload}`
              : focused.note}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. DECK 7 — 'arch-hilt-scopes'
   Interactive horizontal lifeline bars for Hilt component scopes
   ============================================================================ */
type HiltPhase = 'created' | 'rotated' | 'back';

const ArchHiltScopesScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [phase, setPhase] = useState<HiltPhase>('created');
  const [rotations, setRotations] = useState<number>(0);

  const handleRotate = () => {
    setPhase('rotated');
    setRotations((r) => r + 1);
  };

  const handleBack = () => {
    setPhase('back');
  };

  const handleReset = () => {
    setPhase('created');
    setRotations(0);
  };

  const cursorPct = phase === 'created' ? 30 : phase === 'rotated' ? 54 : 76;
  const activeStopIdx = phase === 'created' ? 1 : phase === 'rotated' ? 2 : 3;
  const activityInstanceNum = rotations + 1;

  const stops = ['App Launch', 'Activity Created', 'Rotate Device', 'Navigate Back', 'App Killed'];

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-controls" style={{ width: 'auto' }}>
          <button type="button" className="vsc-btn vsc-btn-warn" onClick={handleRotate}>
            <RotateCw size={14} />
            Rotate Device {rotations > 0 ? `(×${rotations})` : ''}
          </button>
          <button type="button" className="vsc-btn vsc-btn-danger" onClick={handleBack}>
            <RotateCcw size={14} />
            Navigate Back
          </button>
          <button type="button" className="vsc-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      <div className="vsc-timeline-wrap">
        <div className="vsc-timeline-axis">
          {stops.map((label, idx) => (
            <div
              key={label}
              className={`vsc-axis-stop ${idx === activeStopIdx ? 'is-now' : ''}`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* @Singleton */}
        <div className="vsc-scope-row">
          <div className="vsc-scope-head">
            <span className="vsc-code-android">@Singleton</span>
            <div className="vsc-controls" style={{ width: 'auto', gap: '5px' }}>
              <span className="vsc-pill vsc-pill-ios vsc-code-ios">
                {iosLens === 'swiftui' ? 'App-level @Observable' : 'AppContainer.shared'}
              </span>
              <span className="vsc-pill vsc-pill-android">Alive · Instance #1</span>
            </div>
          </div>
          <div className="vsc-scope-track">
            <div className="vsc-scope-bar is-alive" style={{ left: '2%', width: '94%' }}>
              SingletonComponent · Instance #1 (Survives all screens &amp; rotations)
            </div>
            <div className="vsc-cursor-line" style={{ left: `${cursorPct}%` }} />
          </div>
        </div>

        {/* @ActivityRetainedScoped / @ViewModelScoped */}
        <div className="vsc-scope-row">
          <div className="vsc-scope-head">
            <span className="vsc-code-android">@ViewModelScoped / @ActivityRetainedScoped</span>
            <div className="vsc-controls" style={{ width: 'auto', gap: '5px' }}>
              <span className="vsc-pill vsc-pill-ios vsc-code-ios">
                {iosLens === 'swiftui' ? 'NavigationPath Store' : 'Retained Coordinator'}
              </span>
              {phase === 'back' ? (
                <span className="vsc-pill vsc-pill-danger">Destroyed (onCleared)</span>
              ) : (
                <span className="vsc-pill vsc-pill-android">
                  {phase === 'rotated' ? 'Survived Rotation! · #1' : 'Alive · Instance #1'}
                </span>
              )}
            </div>
          </div>
          <div className="vsc-scope-track">
            <div
              className={`vsc-scope-bar ${phase === 'back' ? 'is-dead' : 'is-alive'}`}
              style={{ left: '20%', width: '54%' }}
            >
              {phase === 'rotated'
                ? 'Instance #1 — Unbroken across rotation!'
                : phase === 'back'
                  ? 'Cleared on finish()'
                  : 'Instance #1'}
            </div>
            <div className="vsc-cursor-line" style={{ left: `${cursorPct}%` }} />
          </div>
        </div>

        {/* @ActivityScoped */}
        <div className="vsc-scope-row">
          <div className="vsc-scope-head">
            <span className="vsc-code-android">@ActivityScoped</span>
            <div className="vsc-controls" style={{ width: 'auto', gap: '5px' }}>
              <span className="vsc-pill vsc-pill-ios vsc-code-ios">
                {iosLens === 'swiftui' ? 'View Window Context' : 'UIViewController (iOS keeps on rotate!)'}
              </span>
              {phase === 'created' && (
                <span className="vsc-pill vsc-pill-android">Alive · #1</span>
              )}
              {phase === 'rotated' && (
                <span className="vsc-pill vsc-pill-warn">
                  Recreated! #1 → #{activityInstanceNum}
                </span>
              )}
              {phase === 'back' && (
                <span className="vsc-pill vsc-pill-danger">Destroyed</span>
              )}
            </div>
          </div>
          <div className="vsc-scope-track">
            {phase === 'created' ? (
              <div className="vsc-scope-bar is-alive" style={{ left: '20%', width: '28%' }}>
                Activity #1
              </div>
            ) : (
              <>
                <div className="vsc-scope-bar is-dead" style={{ left: '20%', width: '28%' }}>
                  #1 Destroyed
                </div>
                <div
                  className={`vsc-scope-bar ${phase === 'back' ? 'is-dead' : 'is-recreated'}`}
                  style={{ left: '50%', width: '24%' }}
                >
                  {phase === 'back' ? `#${activityInstanceNum} Destroyed` : `New #${activityInstanceNum}`}
                </div>
              </>
            )}
            <div className="vsc-cursor-line" style={{ left: `${cursorPct}%` }} />
          </div>
        </div>
      </div>

      <div className={`vsc-callout ${phase === 'rotated' ? 'is-warn' : phase === 'back' ? 'is-danger' : ''}`}>
        <div className="vsc-callout-title">
          <Activity size={14} />
          <span>
            {phase === 'created' && 'Active Screen: All 3 Hilt scopes live'}
            {phase === 'rotated' &&
              `Rotation #${rotations}: Activity recreated, ViewModel & Singleton survived!`}
            {phase === 'back' && 'Navigate Back: Screen popped — only @Singleton remains'}
          </span>
        </div>
        <div>
          {phase === 'rotated'
            ? iosLens === 'uikit'
              ? 'Key iOS shift: UIKit rotates a UIViewController in-place, but Android destroys & recreates Activity. Never put screen state in @ActivityScoped!'
              : 'Key iOS shift: SwiftUI keeps @State on rotation, while Android recreates Activity. Scope screen state to @ViewModelScoped instead.'
            : phase === 'back'
              ? 'When the user backs out of the screen, ViewModel.onCleared() cancels viewModelScope and releases @ViewModelScoped dependencies.'
              : 'Tap Rotate Device to watch @ActivityScoped break while @ViewModelScoped bridges cleanly across configuration changes.'}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. DECK 7 — 'arch-di-wiring'
   Interactive compile-time DI graph (@Binds vs @Provides → @HiltViewModel)
   ============================================================================ */
type DiFocus = 'repo' | 'api' | 'both';

const ArchDiWiringScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [focus, setFocus] = useState<DiFocus>('repo');

  const repoLit = focus === 'repo' || focus === 'both';
  const apiLit = focus === 'api' || focus === 'both';

  return (
    <div className="vsc-scene">
      <div className="vsc-controls">
        <div className="vsc-seg" role="group" aria-label="Highlight DI binding">
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={focus === 'repo'}
            onClick={() => setFocus('repo')}
          >
            <span className="vsc-code-android">UserRepository</span>
            <span className="vsc-pill vsc-pill-android">@Binds</span>
          </button>
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={focus === 'api'}
            onClick={() => setFocus('api')}
          >
            <span className="vsc-code-android">ApiClient</span>
            <span className="vsc-pill vsc-pill-warn">@Provides</span>
          </button>
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={focus === 'both'}
            onClick={() => setFocus('both')}
          >
            Full Graph
          </button>
        </div>
      </div>

      <div className="vsc-di-grid">
        {/* Left: Bindings */}
        <div className="vsc-di-col">
          <button
            type="button"
            className={`vsc-di-node ${repoLit ? 'is-active' : ''}`}
            onClick={() => setFocus('repo')}
          >
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-pill vsc-pill-android vsc-code-android">@Binds</span>
              <span className="vsc-label-sm">Your Interface</span>
            </div>
            <div className="vsc-code-android">UserRepository → RealUserRepository</div>
            <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary, #475569)' }}>
              Abstract fn · zero factory overhead · class has <span className="vsc-code-android">@Inject constructor</span>
            </span>
          </button>

          <button
            type="button"
            className={`vsc-di-node ${apiLit ? 'is-active-warn' : ''}`}
            onClick={() => setFocus('api')}
          >
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-pill vsc-pill-warn vsc-code-android">@Provides</span>
              <span className="vsc-label-sm">3rd-Party Builder</span>
            </div>
            <div className="vsc-code-android">ApiClient ← Retrofit.Builder()</div>
            <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary, #475569)' }}>
              Concrete factory in <span className="vsc-code-android">@Module @InstallIn(SingletonComponent)</span>
            </span>
          </button>
        </div>

        {/* Center: Compile-time KSP Hub */}
        <div className="vsc-di-hub">
          <Cpu size={16} color="var(--android-accent, #16a34a)" />
          <span className="vsc-label-sm">Compile-Time</span>
          <span className="vsc-code-android" style={{ fontSize: '0.71rem' }}>
            Hilt / KSP
          </span>
          <span className="vsc-pill vsc-pill-android">0 reflection</span>
        </div>

        {/* Right: Consumer ViewModel */}
        <div className="vsc-di-col">
          <div className="vsc-panel" style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-pill vsc-pill-android vsc-code-android">@HiltViewModel</span>
              <span className="vsc-label-sm">Consumer</span>
            </div>
            <div className="vsc-code-android">class ProfileViewModel @Inject constructor(</div>
            <div className={`vsc-di-param ${repoLit ? 'is-lit-green' : ''}`}>
              <span className="vsc-code-android">  private val repo: UserRepository,</span>
            </div>
            <div className={`vsc-di-param ${apiLit ? 'is-lit-warn' : ''}`}>
              <span className="vsc-code-android">  private val api: ApiClient</span>
            </div>
            <div className="vsc-code-android">) : ViewModel()</div>
          </div>
        </div>
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <ShieldCheck size={14} />
          <span>Compile-time safety vs iOS DI</span>
          <span className="vsc-pill vsc-pill-ios vsc-code-ios">
            {iosLens === 'swiftui'
              ? '@Environment(\\.userRepo) / Protocol init'
              : 'init(repo: UserRepository, api: ApiClient)'}
          </span>
        </div>
        <div>
          {focus === 'repo' &&
            'Use @Binds when YOU own the implementation constructor (@Inject). Hilt wires the interface to RealUserRepository at compile time with zero extra generated factory class.'}
          {focus === 'api' &&
            'Use @Provides for third-party libraries (Retrofit, Room, OkHttp) where you cannot annotate the class constructor with @Inject.'}
          {focus === 'both' &&
            'Missing a binding fails the Gradle build immediately—never a runtime crash when a screen opens (unlike service locators or unpopulated SwiftUI @Environment keys).'}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. DECK 7 — 'arch-multi-module'
   Interactive dependency graph showing build blast radius (:impl vs :api+:impl)
   ============================================================================ */
const ArchMultiModuleScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [splitMode, setSplitMode] = useState<'coupled' | 'split'>('coupled');
  const [edited, setEdited] = useState<boolean>(false);

  const toggleMode = (mode: 'coupled' | 'split') => {
    setSplitMode(mode);
  };

  const isCoupledBlast = edited && splitMode === 'coupled';
  const isSplitSafe = edited && splitMode === 'split';

  const recompiledCount = !edited ? 0 : splitMode === 'coupled' ? 4 : 1;
  const totalCount = splitMode === 'coupled' ? 5 : 6;
  const estSeconds = !edited ? '0s' : splitMode === 'coupled' ? '~38s' : '~4s';

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-seg" role="group" aria-label="Module coupling architecture">
          <button
            type="button"
            className="vsc-seg-btn is-danger"
            aria-pressed={splitMode === 'coupled'}
            onClick={() => toggleMode('coupled')}
          >
            Direct :impl Coupling (Slow Rebuild!)
          </button>
          <button
            type="button"
            className="vsc-seg-btn is-safe"
            aria-pressed={splitMode === 'split'}
            onClick={() => toggleMode('split')}
          >
            :api + :impl Split (Fast Incremental Build)
          </button>
        </div>

        <div className="vsc-controls" style={{ width: 'auto' }}>
          <button
            type="button"
            className="vsc-btn vsc-btn-warn"
            onClick={() => setEdited(true)}
          >
            <Wrench size={14} />
            Edit :feature:feed:impl
          </button>
          {edited && (
            <button type="button" className="vsc-btn" onClick={() => setEdited(false)}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="vsc-mod-graph">
        {/* Tier 1: :app */}
        <div className="vsc-mod-tier">
          <div
            className={`vsc-mod-box ${
              isCoupledBlast ? 'is-blast' : isSplitSafe ? 'is-cached' : ''
            }`}
          >
            <span className="vsc-code-android">:app</span>
            <span className="vsc-pill vsc-pill-neutral">
              {isCoupledBlast ? 'RECOMPILED' : isSplitSafe ? 'FROM-CACHE ✓' : 'App Shell'}
            </span>
          </div>
        </div>

        <div className="vsc-mod-arrow-row">
          <span>↑ depends on</span>
        </div>

        {/* Tier 2: sibling features */}
        <div className="vsc-mod-tier">
          <div
            className={`vsc-mod-box ${
              isCoupledBlast ? 'is-blast' : isSplitSafe ? 'is-cached' : ''
            }`}
          >
            <span className="vsc-code-android">:feature:home:impl</span>
            <span className="vsc-pill vsc-pill-neutral">
              {isCoupledBlast ? 'RECOMPILED' : isSplitSafe ? 'UP-TO-DATE ✓' : 'Home UI'}
            </span>
          </div>
          <div
            className={`vsc-mod-box ${
              isCoupledBlast ? 'is-blast' : isSplitSafe ? 'is-cached' : ''
            }`}
          >
            <span className="vsc-code-android">:feature:profile:impl</span>
            <span className="vsc-pill vsc-pill-neutral">
              {isCoupledBlast ? 'RECOMPILED' : isSplitSafe ? 'UP-TO-DATE ✓' : 'Profile UI'}
            </span>
          </div>
        </div>

        {/* Optional :api firewall tier */}
        {splitMode === 'split' && (
          <>
            <div className="vsc-mod-arrow-row">
              <span>↑ depend ONLY on thin interface contract</span>
            </div>
            <div className="vsc-mod-tier">
              <div className={`vsc-mod-box is-api ${isSplitSafe ? 'is-cached' : ''}`}>
                <span className="vsc-code-android">:feature:feed:api</span>
                <span className="vsc-pill vsc-pill-ios">
                  {isSplitSafe ? 'ABI Unchanged · Cached' : 'Interfaces & Routes'}
                </span>
              </div>
            </div>
          </>
        )}

        <div className="vsc-mod-arrow-row">
          <span>{splitMode === 'split' ? '↑ implements :api' : '↑ direct implementation dependency'}</span>
        </div>

        {/* Tier 3: edited target + core */}
        <div className="vsc-mod-tier">
          <div className={`vsc-mod-box ${edited ? 'is-edited' : ''}`}>
            <span className="vsc-code-android">:feature:feed:impl</span>
            <span className={`vsc-pill ${edited ? 'vsc-pill-warn' : 'vsc-pill-neutral'}`}>
              {edited ? 'EDITED · Recompiling' : 'Feed Implementation'}
            </span>
          </div>
          <div className={`vsc-mod-box ${edited ? 'is-cached' : ''}`}>
            <span className="vsc-code-android">:core:network</span>
            <span className="vsc-pill vsc-pill-neutral">
              {edited ? 'UP-TO-DATE ✓' : 'Shared HTTP'}
            </span>
          </div>
        </div>
      </div>

      <div className="vsc-metric-strip">
        <div className="vsc-metric-card">
          <span className="vsc-label-sm">Blast Radius</span>
          <span
            className="vsc-metric-val"
            style={{
              color: isCoupledBlast
                ? 'var(--danger-accent, #dc2626)'
                : isSplitSafe
                  ? 'var(--android-accent, #16a34a)'
                  : undefined,
            }}
          >
            {edited ? `${recompiledCount} / ${totalCount} modules` : 'Tap Edit to test'}
          </span>
        </div>
        <div className="vsc-metric-card">
          <span className="vsc-label-sm">Incremental Build</span>
          <span className="vsc-metric-val">{estSeconds}</span>
        </div>
      </div>

      <div className={`vsc-callout ${isCoupledBlast ? 'is-danger' : isSplitSafe ? 'is-safe' : ''}`}>
        <div className="vsc-callout-title">
          <GitBranch size={14} />
          <span>Gradle / Bazel &amp; SwiftPM Parallel</span>
          <span className="vsc-pill vsc-pill-ios vsc-code-ios">
            {iosLens === 'swiftui'
              ? 'SwiftPM FeedInterface + FeedLive targets'
              : 'Xcode Framework Interfaces vs Impl'}
          </span>
        </div>
        <div>
          {isCoupledBlast
            ? 'Because :home and :profile depend directly on :feature:feed:impl, a 1-line internal edit invalidates downstream modules and triggers a slow cascade rebuild.'
            : isSplitSafe
              ? 'With :api + :impl split, Gradle/Bazel compile avoidance keeps :home, :profile, and :app cached—only :feature:feed:impl recompiles!'
              : 'Just like splitting SwiftPM interface targets from live implementations, Gradle :api/:impl boundaries cap your incremental rebuild blast radius.'}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   5. DECK 8 — 'views-constraintlayout'
   Interactive ConstraintLayout vs Auto Layout canvas (0dp vs wrap_content, width, bias)
   ============================================================================ */
const ViewsConstraintLayoutScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [widthSpec, setWidthSpec] = useState<'0dp' | 'wrap_content'>('0dp');
  const [viewport, setViewport] = useState<'compact' | 'expanded'>('compact');
  const [bias, setBias] = useState<number>(50);
  const [chainStyle, setChainStyle] = useState<'spread' | 'packed' | 'spread_inside'>('spread');

  const isMatchConstraint = widthSpec === '0dp';
  const leftFlex = Math.max(5, bias);
  const rightFlex = Math.max(5, 100 - bias);

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-seg" role="group" aria-label="Layout width spec">
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={widthSpec === '0dp'}
            onClick={() => setWidthSpec('0dp')}
          >
            <span className="vsc-code-android">0dp (match_constraint)</span>
          </button>
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={widthSpec === 'wrap_content'}
            onClick={() => setWidthSpec('wrap_content')}
          >
            <span className="vsc-code-android">wrap_content</span>
          </button>
        </div>

        <div className="vsc-seg" role="group" aria-label="Simulated screen width">
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={viewport === 'compact'}
            onClick={() => setViewport('compact')}
          >
            Compact 360dp
          </button>
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={viewport === 'expanded'}
            onClick={() => setViewport('expanded')}
          >
            Expanded 600dp
          </button>
        </div>
      </div>

      <div className="vsc-cl-stage">
        <div className="vsc-controls vsc-controls-between">
          <span className="vsc-pill vsc-pill-android vsc-code-android">
            ConstraintLayout ({viewport === 'compact' ? '360dp' : '600dp'})
          </span>
          <span className="vsc-pill vsc-pill-ios vsc-code-ios">
            {iosLens === 'swiftui'
              ? isMatchConstraint
                ? '.frame(maxWidth: .infinity)'
                : '.fixedSize() + Spacer'
              : isMatchConstraint
                ? 'leading + trailing pins (no width)'
                : 'intrinsicContentSize + centerX'}
          </span>
        </div>

        <div className={`vsc-cl-viewport ${viewport === 'compact' ? 'is-compact' : 'is-expanded'}`}>
          {/* Primary pinned element */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-label-sm">Start ↔ End Constraints</span>
              <span className="vsc-code-android" style={{ fontSize: '0.69rem' }}>
                {isMatchConstraint
                  ? 'android:layout_width="0dp"'
                  : `horizontal_bias="${(bias / 100).toFixed(2)}"`}
              </span>
            </div>

            <div className="vsc-cl-track">
              <span className="vsc-cl-pin" title="constraintStart_toStartOf=parent" />
              <div
                className="vsc-cl-spring"
                style={{ flexGrow: isMatchConstraint ? 0 : leftFlex, width: isMatchConstraint ? 12 : undefined }}
              />
              <div
                className="vsc-cl-box"
                style={{ flexGrow: isMatchConstraint ? 1 : 0 }}
              >
                {isMatchConstraint
                  ? `Primary CTA · stretches (${viewport === 'compact' ? '312dp' : '552dp'})`
                  : 'Primary CTA (132dp)'}
              </div>
              <div
                className="vsc-cl-spring"
                style={{ flexGrow: isMatchConstraint ? 0 : rightFlex, width: isMatchConstraint ? 12 : undefined }}
              />
              <span className="vsc-cl-pin" title="constraintEnd_toEndOf=parent" />
            </div>
          </div>

          {/* Horizontal Chain */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-label-sm">Horizontal Chain</span>
              <div className="vsc-seg">
                {(['spread', 'packed', 'spread_inside'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    className="vsc-seg-btn"
                    style={{ minHeight: '26px', padding: '3px 7px', fontSize: '0.68rem' }}
                    aria-pressed={chainStyle === style}
                    onClick={() => setChainStyle(style)}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
            <div
              className={`vsc-cl-chain ${
                chainStyle === 'spread'
                  ? 'chain-spread'
                  : chainStyle === 'packed'
                    ? 'chain-packed'
                    : 'chain-spread-inside'
              }`}
            >
              <span className="vsc-cl-chip">Cancel</span>
              <span className="vsc-cl-chip">Save Draft</span>
              <span className="vsc-cl-chip">Publish</span>
            </div>
          </div>
        </div>

        {/* Bias Slider */}
        <div className="vsc-slider-row">
          <label
            htmlFor="vsc-cl-bias"
            className="vsc-code-android"
            style={{ fontSize: '0.72rem', opacity: isMatchConstraint ? 0.55 : 1 }}
          >
            layout_constraintHorizontal_bias: {(bias / 100).toFixed(2)}
          </label>
          <input
            id="vsc-cl-bias"
            type="range"
            min={0}
            max={100}
            value={bias}
            disabled={isMatchConstraint}
            onChange={(e) => setBias(Number(e.target.value))}
            className="vsc-range"
          />
        </div>
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <Sparkles size={14} />
          <span>{isMatchConstraint ? 'Gotcha: 0dp means MATCH_CONSTRAINT (not invisible!)' : 'Bias slides a wrap_content view between opposing pins'}</span>
        </div>
        <div>
          {isMatchConstraint
            ? 'Unlike Auto Layout (where constant = 0 collapses width), 0dp in ConstraintLayout stretches the view to fill the exact space between constraintStart and constraintEnd.'
            : 'With wrap_content and both Start + End pinned, layout_constraintHorizontal_bias (0.0 → 1.0) shifts the view smoothly across the parent—similar to Auto Layout multiplier or SwiftUI weighted Spacers.'}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   6. DECK 8 — 'views-fragment-leak'
   INTERACTIVE DUAL-LIFECYCLE LEAK VISUALIZER
   ============================================================================ */
const FRAG_STEPS = [
  { id: 0, label: '1. Fragment Created', hook: 'onCreate()' },
  { id: 1, label: '2. View Created', hook: 'onViewCreated()' },
  { id: 2, label: '3. Push Next Fragment', hook: 'onDestroyView()' },
  { id: 3, label: '4. Return (Pop Back)', hook: 'onCreateView() #2' },
];

const ViewsFragmentLeakScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [step, setStep] = useState<number>(2);
  const [mode, setMode] = useState<'buggy' | 'safe'>('buggy');

  const isBuggy = mode === 'buggy';
  const viewAlive = step === 1 || step === 3;
  const viewDestroyedOnBackStack = step === 2;
  const isLeakingBinding = isBuggy && step >= 2;
  const activeCollectors =
    step === 0 ? 0 : step === 1 ? 1 : step === 2 ? (isBuggy ? 1 : 0) : isBuggy ? 2 : 1;

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-seg" role="group" aria-label="Fragment lifecycle observation strategy">
          <button
            type="button"
            className="vsc-seg-btn is-danger"
            aria-pressed={isBuggy}
            onClick={() => setMode('buggy')}
          >
            Observe with fragment (this)
          </button>
          <button
            type="button"
            className="vsc-seg-btn is-safe"
            aria-pressed={!isBuggy}
            onClick={() => setMode('safe')}
          >
            Observe with viewLifecycleOwner + _binding = null
          </button>
        </div>

        <button
          type="button"
          className="vsc-btn vsc-btn-primary"
          onClick={() => setStep((s) => (s + 1) % FRAG_STEPS.length)}
        >
          Next Step →
        </button>
      </div>

      {/* 4-Step Interactive Stepper */}
      <div className="vsc-steps-bar" role="tablist" aria-label="Fragment back stack lifecycle steps">
        {FRAG_STEPS.map((s) => {
          const isCurrent = step === s.id;
          const dangerStep = isCurrent && isBuggy && s.id >= 2;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`vsc-step-btn ${
                dangerStep ? 'is-active-danger' : isCurrent ? 'is-active' : ''
              }`}
              onClick={() => setStep(s.id)}
            >
              <span>{s.label}</span>
              <span className="vsc-code-android" style={{ fontSize: '0.64rem', opacity: 0.85 }}>
                {s.hook}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dual Lifecycle Cards */}
      <div className="vsc-dual-life">
        {/* Card 1: Fragment Instance */}
        <div className="vsc-life-card is-alive">
          <div className="vsc-controls vsc-controls-between">
            <span className="vsc-code-android">Fragment Instance</span>
            <span className="vsc-pill vsc-pill-android">ALIVE IN MEMORY</span>
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary, #475569)' }}>
            Lifecycle state:{' '}
            <strong className="vsc-code-android">
              {step === 0 || step === 2 ? 'CREATED (Back Stack)' : 'RESUMED'}
            </strong>
          </div>
          <div className="vsc-collector-list">
            <span className="vsc-pill vsc-pill-neutral">
              Active Collectors: {activeCollectors}
            </span>
            {activeCollectors === 2 && (
              <span className="vsc-pill vsc-pill-danger">DUPLICATE COLLECTORS!</span>
            )}
          </div>
        </div>

        {/* Card 2: Fragment View Tree */}
        <div
          className={`vsc-life-card ${
            isLeakingBinding
              ? 'is-leaking'
              : viewAlive
                ? 'is-alive'
                : 'is-destroyed'
          }`}
        >
          <div className="vsc-controls vsc-controls-between">
            <span className="vsc-code-android">View Tree (_binding)</span>
            {step === 0 && <span className="vsc-pill vsc-pill-neutral">NOT CREATED</span>}
            {step === 1 && <span className="vsc-pill vsc-pill-android">VIEW #1 LIVE</span>}
            {viewDestroyedOnBackStack && isBuggy && (
              <span className="vsc-pill vsc-pill-danger">LEAKED DETACHED VIEW!</span>
            )}
            {viewDestroyedOnBackStack && !isBuggy && (
              <span className="vsc-pill vsc-pill-android">GC&apos;d CLEANLY ✓</span>
            )}
            {step === 3 && isBuggy && (
              <span className="vsc-pill vsc-pill-danger">VIEW #2 + LEAKED #1!</span>
            )}
            {step === 3 && !isBuggy && (
              <span className="vsc-pill vsc-pill-android">FRESH VIEW #2 ✓</span>
            )}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary, #475569)' }}>
            <span className="vsc-code-android">
              {step === 0
                ? '_binding == null'
                : step === 2 && !isBuggy
                  ? '_binding = null · Job cancelled'
                  : isBuggy && step >= 2
                    ? '_binding STILL holds dead View #1!'
                    : 'viewLifecycleOwner active'}
            </span>
          </div>
        </div>
      </div>

      <div className={`vsc-callout ${isBuggy && step >= 2 ? 'is-danger' : !isBuggy && step >= 2 ? 'is-safe' : ''}`}>
        <div className="vsc-callout-title">
          {isBuggy && step >= 2 ? (
            <AlertTriangle size={15} color="var(--danger-accent, #dc2626)" />
          ) : (
            <CheckCircle2 size={15} color="var(--android-accent, #16a34a)" />
          )}
          <span>
            {step === 0 && 'Fragment allocated, View tree not inflated yet'}
            {step === 1 && 'View #1 inflated and Flow collector attached'}
            {step === 2 &&
              (isBuggy
                ? 'MEMORY LEAK: Fragment outlived its View on the Back Stack!'
                : 'SAFE CLEANUP: viewLifecycleOwner cancelled collector & _binding = null freed View #1')}
            {step === 3 &&
              (isBuggy
                ? 'DOUBLE EMISSION BUG: Returning created Collector #2 while Collector #1 never died!'
                : 'CLEAN RETURN: Fresh View #2 inflated with exactly 1 active collector')}
          </span>
        </div>
        <div>
          <span className="vsc-pill vsc-pill-ios vsc-code-ios" style={{ marginRight: '6px' }}>
            {iosLens === 'uikit'
              ? 'UIKit: UIViewController keeps its view alive on push'
              : 'SwiftUI: View structs never retain a detached view tree'}
          </span>
          In Android Fragments, pushing a screen destroys the View while keeping the Fragment alive—always observe with{' '}
          <span className="vsc-code-android">viewLifecycleOwner</span> and null out{' '}
          <span className="vsc-code-android">_binding</span> in{' '}
          <span className="vsc-code-android">onDestroyView()</span>.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   7. DECK 8 — 'views-recyclerview-pool'
   Animated RecyclerView + DiffUtil recycling pool
   ============================================================================ */
interface FeedRowItem {
  id: number;
  title: string;
  tag: string;
  isInserted?: boolean;
}

const INITIAL_FEED: FeedRowItem[] = Array.from({ length: 12 }, (_, idx) => ({
  id: idx + 1,
  title: `Story #${idx + 1}`,
  tag: idx % 2 === 0 ? 'Kotlin' : 'Compose',
}));

const VISIBLE_SLOTS = 4;

const ViewsRecyclerViewPoolScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [items, setItems] = useState<FeedRowItem[]>(INITIAL_FEED);
  const [offset, setOffset] = useState<number>(0);
  const [rebindCount, setRebindCount] = useState<number>(0);
  const [lastReboundSlot, setLastReboundSlot] = useState<number | null>(null);
  const [poolVhIds, setPoolVhIds] = useState<number[]>([5]);
  const [diffNote, setDiffNote] = useState<string>('4 ViewHolders inflated · 1 warm in RecycledViewPool');
  const [insertedOnce, setInsertedOnce] = useState<boolean>(false);

  const visibleItems = items.slice(offset, offset + VISIBLE_SLOTS);

  const handleScrollDown = () => {
    if (offset + VISIBLE_SLOTS >= items.length) {
      setOffset(0);
      setLastReboundSlot(null);
      setDiffNote('Wrapped back to top · same 5 ViewHolder instances reused!');
      return;
    }
    const nextOffset = offset + 1;
    const evictedVh = (offset % 5) + 1;
    const reusedVh = poolVhIds[0] ?? 5;
    setOffset(nextOffset);
    setRebindCount((c) => c + 1);
    setLastReboundSlot(VISIBLE_SLOTS - 1);
    setPoolVhIds([evictedVh]);
    setDiffNote(
      `VH #${evictedVh} detached off-top → Recycled Pool · VH #${reusedVh} rebound at bottom (0 new inflations!)`
    );
  };

  const handleInsertItem2 = () => {
    const newId = 100 + items.length;
    const insertIdx = Math.min(offset + 1, items.length);
    const updated = [...items];
    updated.splice(insertIdx, 0, {
      id: newId,
      title: `Breaking Update #${newId}`,
      tag: 'DiffUtil INSERT',
      isInserted: true,
    });
    setItems(updated);
    setInsertedOnce(true);
    setLastReboundSlot(null);
    setDiffNote(
      `DiffUtil computed minimal patch: notifyItemInserted(pos=${insertIdx}) — untouched rows skip rebinding!`
    );
  };

  const handleReset = () => {
    setItems(INITIAL_FEED);
    setOffset(0);
    setRebindCount(0);
    setLastReboundSlot(null);
    setPoolVhIds([5]);
    setInsertedOnce(false);
    setDiffNote('4 ViewHolders inflated · 1 warm in RecycledViewPool');
  };

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-controls" style={{ width: 'auto' }}>
          <button type="button" className="vsc-btn vsc-btn-primary" onClick={handleScrollDown}>
            <ArrowDown size={14} />
            Scroll Down
          </button>
          <button type="button" className="vsc-btn vsc-btn-ios" onClick={handleInsertItem2}>
            <Plus size={14} />
            Insert Item #2
          </button>
          <button type="button" className="vsc-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
        <span className="vsc-pill vsc-pill-ios vsc-code-ios">
          {iosLens === 'uikit'
            ? 'UICollectionViewDiffableDataSource'
            : 'LazyVStack + ForEach(id:)'}
        </span>
      </div>

      <div className="vsc-rv-grid">
        {/* Visible RecyclerView Window */}
        <div className="vsc-rv-viewport">
          <div className="vsc-controls vsc-controls-between">
            <span className="vsc-label-sm">RecyclerView Viewport (4 rows)</span>
            <span className="vsc-code-android" style={{ fontSize: '0.68rem' }}>
              ListAdapter + DiffUtil
            </span>
          </div>

          {visibleItems.map((item, idx) => {
            const vhNum = ((offset + idx) % 5) + 1;
            const isRebound = lastReboundSlot === idx;
            return (
              <div
                key={item.id}
                className={`vsc-rv-row ${
                  item.isInserted ? 'is-inserted' : isRebound ? 'is-rebound' : ''
                }`}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                  <strong style={{ fontSize: '0.78rem' }}>{item.title}</strong>
                  <span style={{ fontSize: '0.69rem', color: 'var(--text-muted, #64748b)' }}>
                    {item.isInserted
                      ? 'Animated in via DiffUtil.ItemCallback'
                      : isRebound
                        ? 'onBindViewHolder() reused from pool'
                        : insertedOnce
                          ? 'areContentsTheSame() == true (Unchanged)'
                          : `Adapter pos #${offset + idx}`}
                  </span>
                </div>
                <span
                  className={`vsc-pill ${
                    item.isInserted
                      ? 'vsc-pill-android'
                      : isRebound
                        ? 'vsc-pill-ios'
                        : 'vsc-pill-neutral'
                  } vsc-code-android`}
                >
                  VH #{vhNum}
                </span>
              </div>
            );
          })}
        </div>

        {/* RecycledViewPool Tray */}
        <div className="vsc-rv-pool">
          <span className="vsc-label-sm">RecycledViewPool Tray</span>
          {poolVhIds.map((vh) => (
            <div key={vh} className="vsc-vh-chip">
              <span className="vsc-code-android">ViewHolder #{vh}</span>
              <span className="vsc-pill vsc-pill-warn">Detached · Ready</span>
            </div>
          ))}
          <div className="vsc-metric-card">
            <span className="vsc-label-sm">Inflated Objects</span>
            <span className="vsc-metric-val">5 max (capped)</span>
          </div>
          <div className="vsc-metric-card">
            <span className="vsc-label-sm">Recycled Rebinds</span>
            <span className="vsc-metric-val">{rebindCount}</span>
          </div>
        </div>
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <RefreshCw size={14} />
          <span>{diffNote}</span>
        </div>
        <div>
          Just like <span className="vsc-code-ios">dequeueReusableCell</span> +{' '}
          <span className="vsc-code-ios">NSDiffableDataSourceSnapshot</span>,{' '}
          <span className="vsc-code-android">RecyclerView</span> recycles off-screen ViewHolders while{' '}
          <span className="vsc-code-android">ListAdapter</span> diffs immutable lists on a background thread.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   8. DECK 8 — 'views-compose-interop-phones'
   HERO DUAL MINIATURE PHONE INTEROP VISUAL
   ============================================================================ */
const ViewsComposeInteropPhonesScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [direction, setDirection] = useState<'compose-in-views' | 'views-in-compose'>(
    'compose-in-views'
  );
  const [safeStrategy, setSafeStrategy] = useState<boolean>(true);
  const [pingTick, setPingTick] = useState<number>(0);

  const isComposeInViews = direction === 'compose-in-views';

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-seg" role="group" aria-label="Interop bridge direction">
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={isComposeInViews}
            onClick={() => setDirection('compose-in-views')}
          >
            Compose inside Legacy Fragment (ComposeView)
          </button>
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={!isComposeInViews}
            onClick={() => setDirection('views-in-compose')}
          >
            Legacy MapView inside Compose (AndroidView)
          </button>
        </div>

        <button
          type="button"
          className="vsc-btn vsc-btn-primary"
          onClick={() => setPingTick((t) => t + 1)}
        >
          <ArrowLeftRight size={14} />
          Push State Across Bridge {pingTick > 0 ? `(#${pingTick})` : ''}
        </button>
      </div>

      {/* Live Toggle for ViewCompositionStrategy */}
      {isComposeInViews && (
        <div className="vsc-controls">
          <button
            type="button"
            className={`vsc-btn vsc-strategy-btn ${safeStrategy ? 'vsc-btn-primary' : 'vsc-btn-danger'}`}
            onClick={() => setSafeStrategy((s) => !s)}
          >
            <span className="vsc-strategy-lead">
              <ShieldCheck size={14} />
              <span>Strategy:</span>
            </span>
            <span className="vsc-strategy-symbol">
              {safeStrategy ? (
                <>
                  DisposeOn<wbr />ViewTree<wbr />Lifecycle<wbr />Destroyed ✓
                </>
              ) : (
                <>
                  Default: DisposeOn<wbr />Detached<wbr />FromWindow ⚠
                </>
              )}
            </span>
          </button>
        </div>
      )}

      {/* Hero Dual Miniature Phones */}
      <div className="vsc-phones-pair">
        {/* iOS Miniature Phone */}
        <div className="vsc-phone-col">
          <span className="vsc-pill vsc-pill-ios">
            <Smartphone size={12} />
            iOS Interop ({iosLens === 'swiftui' ? 'SwiftUI lens' : 'UIKit lens'})
          </span>
          <div className="vsc-phone-frame is-ios">
            <div className="vsc-phone-notch" />
            <div className="vsc-phone-screen">
              <div
                className={`vsc-host-layer ${
                  isComposeInViews ? 'is-uikit' : 'is-swiftui'
                }`}
              >
                <div className="vsc-controls vsc-controls-between">
                  <span className="vsc-label-sm">
                    {isComposeInViews ? 'Host: UIKit' : 'Host: SwiftUI'}
                  </span>
                  <span className="vsc-code-ios" style={{ fontSize: '0.67rem' }}>
                    {isComposeInViews ? 'UIViewController' : 'struct MapScreen: View'}
                  </span>
                </div>

                <div className={`vsc-bridge-box ${pingTick > 0 ? 'is-pinged' : ''}`}>
                  <div className="vsc-controls vsc-controls-between">
                    <span className="vsc-pill vsc-pill-warn">Bridge Boundary</span>
                    <span className="vsc-code-ios" style={{ fontSize: '0.69rem' }}>
                      {isComposeInViews ? 'UIHostingController' : 'UIViewRepresentable'}
                    </span>
                  </div>
                  <div
                    className={`vsc-embedded-view ${
                      isComposeInViews ? 'is-swiftui' : 'is-map'
                    }`}
                  >
                    <strong style={{ fontSize: '0.74rem' }}>
                      {isComposeInViews ? 'SwiftUI Card View' : 'MKMapView (UIKit)'}
                    </strong>
                    <span className="vsc-code-ios" style={{ fontSize: '0.66rem' }}>
                      {isComposeInViews
                        ? `addChild(hostingVC) · state=#${pingTick}`
                        : `updateUIView(zoom: ${12 + (pingTick % 5)})`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Android Miniature Phone */}
        <div className="vsc-phone-col">
          <span className="vsc-pill vsc-pill-android">
            <Smartphone size={12} />
            Android Interop
          </span>
          <div className="vsc-phone-frame is-android">
            <div className="vsc-phone-notch" />
            <div className="vsc-phone-screen">
              <div
                className={`vsc-host-layer ${
                  isComposeInViews ? 'is-xml' : 'is-compose'
                }`}
              >
                <div className="vsc-controls vsc-controls-between">
                  <span className="vsc-label-sm">
                    {isComposeInViews ? 'Host: Legacy XML' : 'Host: Compose'}
                  </span>
                  <span className="vsc-code-android" style={{ fontSize: '0.67rem' }}>
                    {isComposeInViews ? 'FeedFragment.kt' : '@Composable MapScreen'}
                  </span>
                </div>

                <div className={`vsc-bridge-box ${pingTick > 0 ? 'is-pinged' : ''}`}>
                  <div className="vsc-controls vsc-controls-between">
                    <span className="vsc-pill vsc-pill-warn">Bridge Boundary</span>
                    <span className="vsc-code-android" style={{ fontSize: '0.69rem' }}>
                      {isComposeInViews ? 'ComposeView' : 'AndroidView'}
                    </span>
                  </div>
                  <div
                    className={`vsc-embedded-view ${
                      isComposeInViews ? '' : 'is-map'
                    }`}
                  >
                    <strong style={{ fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {isComposeInViews ? (
                        'Compose PriceBanner()'
                      ) : (
                        <>
                          <MapPin size={12} /> Legacy MapView
                        </>
                      )}
                    </strong>
                    <span className="vsc-code-android" style={{ fontSize: '0.66rem' }}>
                      {isComposeInViews
                        ? `setContent { ... } · state=#${pingTick}`
                        : `update = { it.zoom(${12 + (pingTick % 5)}) }`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`vsc-callout ${
          isComposeInViews ? (safeStrategy ? 'is-safe' : 'is-danger') : ''
        }`}
      >
        <div className="vsc-callout-title">
          <ArrowLeftRight size={14} />
          <span>
            {isComposeInViews
              ? safeStrategy
                ? 'Safe Fragment Interop: DisposeOnViewTreeLifecycleDestroyed'
                : 'Watch Out: Default strategy mismatches Fragment viewLifecycle!'
              : 'Embedding Legacy Views in Compose: AndroidView(factory, update)'}
          </span>
        </div>
        <div>
          {isComposeInViews ? (
            safeStrategy ? (
              <>
                Setting{' '}
                <span className="vsc-code-android">
                  setViewCompositionStrategy(DisposeOnViewTreeLifecycleDestroyed)
                </span>{' '}
                disposes the Compose tree exactly at <span className="vsc-code-android">onDestroyView()</span>—matching{' '}
                <span className="vsc-code-ios">UIHostingController</span> clean teardown.
              </>
            ) : (
              <>
                Without <span className="vsc-code-android">DisposeOnViewTreeLifecycleDestroyed</span>, a{' '}
                <span className="vsc-code-android">ComposeView</span> inside a Fragment on the back stack can retain stale compositions or lose state unexpectedly.
              </>
            )
          ) : (
            <>
              <span className="vsc-code-android">factory = &#123; MapView(it) &#125;</span> runs once (like{' '}
              <span className="vsc-code-ios">makeUIView</span>);{' '}
              <span className="vsc-code-android">update = &#123; view -&gt; ... &#125;</span> re-runs whenever Compose state changes (like{' '}
              <span className="vsc-code-ios">updateUIView</span>).
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   9. DECK 8 — 'views-incremental-migration'
   INTERACTIVE MIGRATION SLIDER (0% → 35% → 70% → 100%) with untouched ViewModel
   ============================================================================ */
interface MigrationPhase {
  pct: number;
  label: string;
  summary: string;
  navCompose: boolean;
  toolbarCompose: boolean;
  chipsCompose: boolean;
  feedCompose: boolean;
  ctaCompose: boolean;
}

const MIGRATION_PHASES: MigrationPhase[] = [
  {
    pct: 0,
    label: '0% Legacy XML',
    summary: 'Full XML Fragment + MaterialToolbar + RecyclerView + Navigation Component XML graph.',
    navCompose: false,
    toolbarCompose: false,
    chipsCompose: false,
    feedCompose: false,
    ctaCompose: false,
  },
  {
    pct: 35,
    label: '35% Leaf Widgets in ComposeView',
    summary: 'Drop ComposeView islands into existing XML for self-contained filter chips and bottom CTA.',
    navCompose: false,
    toolbarCompose: false,
    chipsCompose: true,
    feedCompose: false,
    ctaCompose: true,
  },
  {
    pct: 70,
    label: '70% Screen Body in Compose',
    summary: 'Entire Fragment body becomes a single ComposeView; only Activity shell & Fragment nav remain XML.',
    navCompose: false,
    toolbarCompose: true,
    chipsCompose: true,
    feedCompose: true,
    ctaCompose: true,
  },
  {
    pct: 100,
    label: '100% Pure Compose NavHost',
    summary: 'Single-Activity Compose NavHost with zero XML layouts—migrated screen-by-screen with zero rewrite freeze.',
    navCompose: true,
    toolbarCompose: true,
    chipsCompose: true,
    feedCompose: true,
    ctaCompose: true,
  },
];

const ViewsIncrementalMigrationScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [phaseIdx, setPhaseIdx] = useState<number>(1);
  const current = MIGRATION_PHASES[phaseIdx];

  const blocks: { name: string; xmlTag: string; composeTag: string; isCompose: boolean }[] = [
    {
      name: 'Navigation Shell',
      xmlTag: 'FragmentNavGraph (XML)',
      composeTag: 'NavHost (Compose)',
      isCompose: current.navCompose,
    },
    {
      name: 'Top Bar',
      xmlTag: 'MaterialToolbar XML',
      composeTag: 'TopAppBar()',
      isCompose: current.toolbarCompose,
    },
    {
      name: 'Filter Chips',
      xmlTag: 'ChipGroup XML',
      composeTag: 'LazyRow { FilterChip() }',
      isCompose: current.chipsCompose,
    },
    {
      name: 'Feed List',
      xmlTag: 'RecyclerView XML',
      composeTag: 'LazyColumn()',
      isCompose: current.feedCompose,
    },
    {
      name: 'Checkout CTA',
      xmlTag: 'MaterialButton XML',
      composeTag: 'Button() in ComposeView',
      isCompose: current.ctaCompose,
    },
  ];

  return (
    <div className="vsc-scene">
      <div className="vsc-controls">
        <div className="vsc-seg" role="group" aria-label="Migration phase presets">
          {MIGRATION_PHASES.map((phase, idx) => (
            <button
              key={phase.pct}
              type="button"
              className="vsc-seg-btn"
              aria-pressed={phaseIdx === idx}
              onClick={() => setPhaseIdx(idx)}
            >
              {phase.pct}%
            </button>
          ))}
        </div>
        <div className="vsc-slider-row" style={{ flex: '1 1 160px' }}>
          <input
            aria-label="Migration phase slider"
            type="range"
            min={0}
            max={3}
            step={1}
            value={phaseIdx}
            onChange={(e) => setPhaseIdx(Number(e.target.value))}
            className="vsc-range"
          />
          <span className="vsc-pill vsc-pill-android">{current.label}</span>
        </div>
      </div>

      <div className="vsc-mig-layout">
        {/* Miniature Transforming Android Phone */}
        <div className="vsc-phone-frame is-android" style={{ margin: '0 auto' }}>
          <div className="vsc-phone-notch" />
          <div className="vsc-phone-screen">
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-label-sm">Android Screen</span>
              <span className="vsc-pill vsc-pill-neutral">{current.pct}% Compose</span>
            </div>

            {blocks.map((block) => (
              <div
                key={block.name}
                className={`vsc-mig-block ${block.isCompose ? 'is-compose' : 'is-xml'}`}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0 }}>
                  <span>{block.name}</span>
                  <span
                    className="vsc-code-android"
                    style={{ fontSize: '0.64rem', color: 'var(--text-secondary, #475569)' }}
                  >
                    {block.isCompose ? block.composeTag : block.xmlTag}
                  </span>
                </div>
                <span className={`vsc-pill ${block.isCompose ? 'vsc-pill-android' : 'vsc-pill-xml'}`}>
                  {block.isCompose ? 'Compose' : 'XML'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Untouched ViewModel + Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 }}>
          <div className="vsc-mig-vm-anchor">
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-pill vsc-pill-android">
                <Database size={12} /> UNTOUCHED ACROSS ALL 4 PHASES
              </span>
              <span className="vsc-pill vsc-pill-android">0 lines rewritten ✓</span>
            </div>
            <div className="vsc-code-android">FeedViewModel · val uiState: StateFlow&lt;FeedUiState&gt;</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary, #475569)' }}>
              XML collects via <span className="vsc-code-android">repeatOnLifecycle(STARTED)</span>; Compose collects via{' '}
              <span className="vsc-code-android">collectAsStateWithLifecycle()</span>—same ViewModel, same UseCases, same Repository!
            </div>
          </div>

          <div className="vsc-callout">
            <div className="vsc-callout-title">
              <Layers size={14} />
              <span>{current.label}</span>
            </div>
            <div>{current.summary}</div>
            <div>
              <span className="vsc-pill vsc-pill-ios vsc-code-ios">
                {iosLens === 'uikit'
                  ? 'iOS UIKit parallel: UIHostingController islands → NavigationStack'
                  : 'iOS SwiftUI parallel: Same @Observable store across UIKit & SwiftUI'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   10. DECK 9 — 'test-gradle-graph'
   Interactive build-file anatomy explorer (Gradle KTS ↔ Xcode / SwiftPM)
   ============================================================================ */
interface BuildNodePair {
  id: string;
  androidFile: string;
  androidRole: string;
  iosSwiftUI: string;
  iosUIKit: string;
  iosRole: string;
  anatomy: string;
  tip: string;
}

const BUILD_PAIRS: BuildNodePair[] = [
  {
    id: 'settings',
    androidFile: 'settings.gradle.kts',
    androidRole: 'Workspace & module registry',
    iosSwiftUI: 'Package.swift (workspace root)',
    iosUIKit: '.xcworkspace + Package.swift',
    iosRole: 'Lists all sub-modules & plugin repos',
    anatomy: 'include(":app", ":feature:feed:api", ":feature:feed:impl")',
    tip: 'Whenever you add a new Gradle module, register it here—just like adding a target or local package to an Xcode workspace.',
  },
  {
    id: 'toml',
    androidFile: 'gradle/libs.versions.toml',
    androidRole: 'Centralized Version Catalog',
    iosSwiftUI: 'Package.swift + Package.resolved',
    iosUIKit: 'Package.resolved / Podfile.lock',
    iosRole: 'Single source of truth for pinned SDK versions',
    anatomy: '[versions] composeBom = "2025.02.00" · [libraries] hilt = ...',
    tip: 'Type-safe aliases (libs.androidx.compose.ui) stop version drift across 50+ Gradle modules—cleaner than editing multiple .pbxproj files.',
  },
  {
    id: 'app',
    androidFile: 'app/build.gradle.kts',
    androidRole: 'App Target, Flavors & Signing',
    iosSwiftUI: '.xcodeproj App Target + Schemes',
    iosUIKit: '.xcodeproj Targets + Build Configurations',
    iosRole: 'Bundle ID, min iOS/SDK, Debug/Release & Signing',
    anatomy: 'applicationId, minSdk, buildTypes { debug / release }, productFlavors',
    tip: 'Gradle buildTypes + productFlavors combine into Build Variants (e.g. stagingDebug)—equivalent to Xcode Build Configurations + Schemes.',
  },
  {
    id: 'feature',
    androidFile: 'feature/build.gradle.kts',
    androidRole: 'Library Module & Dependency Visibility',
    iosSwiftUI: 'SwiftPM .target(name: "Feed", dependencies: [...])',
    iosUIKit: 'Dynamic/Static Framework Target',
    iosRole: 'Encapsulates internal deps vs public API exports',
    anatomy: 'implementation(libs.retrofit) vs api(project(":core:model"))',
    tip: 'Prefer implementation() over api() so private dependencies never leak into downstream modules’ compile classpaths!',
  },
];

const TestGradleGraphScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [selectedId, setSelectedId] = useState<string>('toml');
  const active = BUILD_PAIRS.find((b) => b.id === selectedId) ?? BUILD_PAIRS[0];

  return (
    <div className="vsc-scene">
      <div className="vsc-build-grid">
        {/* Android Gradle Files */}
        <div className="vsc-build-col">
          <span className="vsc-pill vsc-pill-android">Android · Gradle Kotlin DSL</span>
          {BUILD_PAIRS.map((pair) => (
            <button
              key={pair.id}
              type="button"
              className={`vsc-build-node ${
                selectedId === pair.id ? 'is-android-selected' : ''
              }`}
              onClick={() => setSelectedId(pair.id)}
            >
              <span className="vsc-code-android">{pair.androidFile}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #475569)' }}>
                {pair.androidRole}
              </span>
            </button>
          ))}
        </div>

        {/* iOS Xcode / SwiftPM Counterparts */}
        <div className="vsc-build-col">
          <span className="vsc-pill vsc-pill-ios">
            iOS · Xcode / SwiftPM ({iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit'})
          </span>
          {BUILD_PAIRS.map((pair) => (
            <button
              key={pair.id}
              type="button"
              className={`vsc-build-node ${
                selectedId === pair.id ? 'is-ios-selected' : ''
              }`}
              onClick={() => setSelectedId(pair.id)}
            >
              <span className="vsc-code-ios">
                {iosLens === 'swiftui' ? pair.iosSwiftUI : pair.iosUIKit}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #475569)' }}>
                {pair.iosRole}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <FileCode2 size={14} />
          <span className="vsc-code-android">{active.androidFile}</span>
          <span>↔</span>
          <span className="vsc-code-ios">
            {iosLens === 'swiftui' ? active.iosSwiftUI : active.iosUIKit}
          </span>
        </div>
        <div className="vsc-code-android" style={{ fontSize: '0.73rem' }}>
          {active.anatomy}
        </div>
        <div>{active.tip}</div>
      </div>
    </div>
  );
};

/* ============================================================================
   11. DECK 9 — 'test-virtual-time'
   Interactive runTest Virtual Clock scrubber (Real 5.0s vs Instant 2ms)
   ============================================================================ */
interface ClockEvent {
  ms: number;
  label: string;
  detail: string;
  cancelled?: boolean;
}

const CLOCK_EVENTS: ClockEvent[] = [
  { ms: 0, label: 't = 0ms · onQuery("ko")', detail: 'Starts 500ms debounce timer #1', cancelled: true },
  { ms: 200, label: 't = 200ms · onQuery("kotlin")', detail: 'Cancels timer #1, starts 500ms debounce #2' },
  { ms: 700, label: 't = 700ms · Debounce fires', detail: 'FakeRepository.search("kotlin") called' },
  { ms: 1200, label: 't = 1,200ms · Turbine awaitItem()', detail: 'Asserts UiState.Success("kotlin") ✓' },
  { ms: 5000, label: 't = 5,000ms · advanceTimeBy(5_000)', detail: 'Test suite finished cleanly!' },
];

const TestVirtualTimeScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [clockMode, setClockMode] = useState<'virtual' | 'real'>('virtual');
  const [virtualMs, setVirtualMs] = useState<number>(0);
  const [realElapsedMs, setRealElapsedMs] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  const runTest = () => {
    stopTimer();
    setVirtualMs(0);
    setRealElapsedMs(0);
    setRunning(true);

    if (clockMode === 'virtual') {
      const steps = [0, 200, 700, 1200, 5000];
      let idx = 0;
      timerRef.current = window.setInterval(() => {
        idx += 1;
        if (idx >= steps.length) {
          stopTimer();
        } else {
          setVirtualMs(steps[idx]);
          setRealElapsedMs(idx === steps.length - 1 ? 2 : 1);
        }
      }, 110);
    } else {
      const start = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.min(5000, Date.now() - start);
        setVirtualMs(elapsed);
        setRealElapsedMs(elapsed);
        if (elapsed >= 5000) {
          stopTimer();
        }
      }, 60);
    }
  };

  const pct = Math.min(100, (virtualMs / 5000) * 100);

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-seg" role="group" aria-label="Test clock mode">
          <button
            type="button"
            className="vsc-seg-btn is-safe"
            aria-pressed={clockMode === 'virtual'}
            onClick={() => {
              stopTimer();
              setClockMode('virtual');
            }}
          >
            advanceTimeBy(5_000) · Instant 2ms!
          </button>
          <button
            type="button"
            className="vsc-seg-btn is-danger"
            aria-pressed={clockMode === 'real'}
            onClick={() => {
              stopTimer();
              setClockMode('real');
            }}
          >
            Real Wall Clock (5.0s wait)
          </button>
        </div>

        <button type="button" className="vsc-btn vsc-btn-primary" onClick={runTest}>
          <Play size={14} />
          {running ? 'Running…' : 'Run Debounced Search Test'}
        </button>
      </div>

      {/* Live Clock Readout + Scrubber */}
      <div className="vsc-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div className="vsc-metric-strip">
          <div className="vsc-metric-card">
            <span className="vsc-label-sm">Virtual Coroutine Clock</span>
            <span className="vsc-metric-val vsc-code-android">{virtualMs.toLocaleString()} ms</span>
          </div>
          <div className="vsc-metric-card">
            <span className="vsc-label-sm">Real Wall-Clock Time</span>
            <span
              className="vsc-metric-val"
              style={{
                color:
                  clockMode === 'virtual'
                    ? 'var(--android-accent, #16a34a)'
                    : 'var(--warn-accent, #d97706)',
              }}
            >
              {clockMode === 'virtual'
                ? `${realElapsedMs} ms (Deterministic!)`
                : `${(realElapsedMs / 1000).toFixed(2)}s (Slow CI!)`}
            </span>
          </div>
        </div>

        <div className="vsc-clock-track" aria-hidden="true">
          <div
            className={`vsc-clock-fill ${clockMode === 'real' ? 'is-real' : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="vsc-slider-row">
          <label htmlFor="vsc-clock-scrub" className="vsc-label-sm">
            Scrub Virtual Time:
          </label>
          <input
            id="vsc-clock-scrub"
            type="range"
            min={0}
            max={5000}
            step={100}
            value={virtualMs}
            onChange={(e) => {
              stopTimer();
              const next = Number(e.target.value);
              setVirtualMs(next);
              setRealElapsedMs(clockMode === 'virtual' ? (next > 0 ? 2 : 0) : next);
            }}
            className="vsc-range"
          />
        </div>
      </div>

      {/* Timeline Events */}
      <div className="vsc-events-list">
        {CLOCK_EVENTS.map((ev) => {
          const reached = virtualMs >= ev.ms && (virtualMs > 0 || ev.ms === 0 && realElapsedMs > 0);
          return (
            <div
              key={ev.ms}
              className={`vsc-event-row ${
                reached ? (ev.cancelled && virtualMs >= 200 ? 'is-cancelled' : 'is-reached') : ''
              }`}
            >
              <span className="vsc-code-android">{ev.label}</span>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary, #475569)' }}>
                {ev.detail}
              </span>
            </div>
          );
        })}
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <Clock size={14} />
          <span>Zero-sleep coroutine tests with runTest + Turbine</span>
          <span className="vsc-pill vsc-pill-ios vsc-code-ios">
            {iosLens === 'swiftui'
              ? 'swift-clocks TestClock'
              : 'XCTestExpectation (timeout: 5.0)'}
          </span>
        </div>
        <div>
          Inside <span className="vsc-code-android">runTest &#123; ... &#125;</span>,{' '}
          <span className="vsc-code-android">StandardTestDispatcher</span> skips{' '}
          <span className="vsc-code-android">delay()</span> and{' '}
          <span className="vsc-code-android">debounce(500)</span> in milliseconds—eliminating flaky sleeps in CI.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   12. DECK 9 — 'test-semantics-tree'
   Side-by-side Pixel Preview vs Compose Semantics Tree (mergeDescendants)
   ============================================================================ */
type SemTarget = 'card' | 'icon' | 'title' | 'subtitle';

const TestSemanticsTreeScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [merged, setMerged] = useState<boolean>(true);
  const [hovered, setHovered] = useState<SemTarget>('card');

  const effectiveHighlight: SemTarget = merged ? 'card' : hovered;

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-seg" role="group" aria-label="Semantics mergeDescendants toggle">
          <button
            type="button"
            className="vsc-seg-btn is-safe"
            aria-pressed={merged}
            onClick={() => {
              setMerged(true);
              setHovered('card');
            }}
          >
            <span className="vsc-code-android">mergeDescendants = true</span>
          </button>
          <button
            type="button"
            className="vsc-seg-btn"
            aria-pressed={!merged}
            onClick={() => {
              setMerged(false);
              setHovered('title');
            }}
          >
            <span className="vsc-code-android">mergeDescendants = false</span>
          </button>
        </div>

        <span className="vsc-pill vsc-pill-ios vsc-code-ios">
          {iosLens === 'swiftui'
            ? '.accessibilityElement(children: .combine)'
            : 'isAccessibilityElement = true'}
        </span>
      </div>

      <div className="vsc-sem-grid">
        {/* Left: Pixel Preview */}
        <div className="vsc-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span className="vsc-label-sm">Pixel Preview (Tap / Hover)</span>
          <div
            className={`vsc-sem-card ${effectiveHighlight === 'card' ? 'is-hi' : ''}`}
            onMouseEnter={() => setHovered('card')}
            onClick={() => setHovered('card')}
          >
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-pill vsc-pill-android vsc-code-android">
                testTag = &quot;build_card&quot;
              </span>
              <span className="vsc-pill vsc-pill-neutral">Clickable</span>
            </div>

            <div
              className={`vsc-sem-leaf ${!merged && effectiveHighlight === 'icon' ? 'is-hi' : ''}`}
              onMouseEnter={(e) => {
                if (!merged) {
                  e.stopPropagation();
                  setHovered('icon');
                }
              }}
              onClick={(e) => {
                if (!merged) {
                  e.stopPropagation();
                  setHovered('icon');
                }
              }}
            >
              <Bell size={16} color="var(--android-accent, #16a34a)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Status Icon (Decorative)</span>
            </div>

            <div
              className={`vsc-sem-leaf ${!merged && effectiveHighlight === 'title' ? 'is-hi' : ''}`}
              onMouseEnter={(e) => {
                if (!merged) {
                  e.stopPropagation();
                  setHovered('title');
                }
              }}
              onClick={(e) => {
                if (!merged) {
                  e.stopPropagation();
                  setHovered('title');
                }
              }}
            >
              <strong style={{ fontSize: '0.82rem' }}>Build Succeeded</strong>
            </div>

            <div
              className={`vsc-sem-leaf ${!merged && effectiveHighlight === 'subtitle' ? 'is-hi' : ''}`}
              onMouseEnter={(e) => {
                if (!merged) {
                  e.stopPropagation();
                  setHovered('subtitle');
                }
              }}
              onClick={(e) => {
                if (!merged) {
                  e.stopPropagation();
                  setHovered('subtitle');
                }
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #475569)' }}>
                42 tests passed · 1.8s
              </span>
            </div>
          </div>
        </div>

        {/* Right: Compose Semantics Tree */}
        <div className="vsc-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="vsc-controls vsc-controls-between">
            <span className="vsc-label-sm">Compose Semantics Tree</span>
            <span className="vsc-pill vsc-pill-neutral">
              {merged ? '1 Merged Node' : '4 Separate Nodes'}
            </span>
          </div>

          {merged ? (
            <button
              type="button"
              className={`vsc-tree-node ${effectiveHighlight === 'card' ? 'is-hi' : ''}`}
              onClick={() => setHovered('card')}
            >
              <span className="vsc-code-android">Node #1 · Role.Button</span>
              <span className="vsc-code-android" style={{ fontSize: '0.7rem' }}>
                TestTag = &quot;build_card&quot;
              </span>
              <span className="vsc-code-android" style={{ fontSize: '0.7rem' }}>
                Text = [&quot;Build Succeeded&quot;, &quot;42 tests passed · 1.8s&quot;]
              </span>
              <span style={{ fontSize: '0.71rem', color: 'var(--android-accent, #16a34a)' }}>
                TalkBack reads entire card in 1 focus swipe ✓
              </span>
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <button
                type="button"
                className={`vsc-tree-node ${effectiveHighlight === 'card' ? 'is-hi' : ''}`}
                onClick={() => setHovered('card')}
              >
                <span className="vsc-code-android">CardContainer (TestTag=&quot;build_card&quot;)</span>
              </button>
              <div className="vsc-tree-children">
                <button
                  type="button"
                  className={`vsc-tree-node ${effectiveHighlight === 'icon' ? 'is-hi' : ''}`}
                  onClick={() => setHovered('icon')}
                >
                  <span className="vsc-code-android">Icon · contentDescription = null</span>
                </button>
                <button
                  type="button"
                  className={`vsc-tree-node ${effectiveHighlight === 'title' ? 'is-hi' : ''}`}
                  onClick={() => setHovered('title')}
                >
                  <span className="vsc-code-android">Text(&quot;Build Succeeded&quot;)</span>
                </button>
                <button
                  type="button"
                  className={`vsc-tree-node ${effectiveHighlight === 'subtitle' ? 'is-hi' : ''}`}
                  onClick={() => setHovered('subtitle')}
                >
                  <span className="vsc-code-android">Text(&quot;42 tests passed · 1.8s&quot;)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="vsc-callout">
        <div className="vsc-callout-title">
          <CheckCircle2 size={14} />
          <span>One tree powers BOTH TalkBack &amp; Compose UI Tests</span>
        </div>
        <div>
          Android query:{' '}
          <span className="vsc-code-android">
            {merged
              ? 'composeTestRule.onNodeWithTag("build_card").assertTextContains("Build Succeeded")'
              : 'composeTestRule.onNodeWithTag("build_card", useUnmergedTree = true)'}
          </span>{' '}
          ↔ iOS:{' '}
          <span className="vsc-code-ios">
            {iosLens === 'swiftui'
              ? '.accessibilityIdentifier("build_card")'
              : 'app.buttons["build_card"]'}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   13. DECK 9 — 'test-layout-inspector'
   INTERACTIVE MINIATURE PHONE HEATMAP (Recomposition orange vs Skip teal)
   ============================================================================ */
interface InspectorCounters {
  topBar: { recomp: number; skip: number };
  timerChip: { recomp: number; skip: number };
  feedCard: { recomp: number; skip: number };
  footer: { recomp: number; skip: number };
}

const INITIAL_INSPECTOR: InspectorCounters = {
  topBar: { recomp: 1, skip: 0 },
  timerChip: { recomp: 1, skip: 0 },
  feedCard: { recomp: 1, skip: 0 },
  footer: { recomp: 1, skip: 0 },
};

const TestLayoutInspectorScene: React.FC<SceneProps> = ({ iosLens }) => {
  const [tick, setTick] = useState<number>(0);
  const [fixedLambda, setFixedLambda] = useState<boolean>(false);
  const [counts, setCounts] = useState<InspectorCounters>(INITIAL_INSPECTOR);
  const [lastPassActive, setLastPassActive] = useState<boolean>(false);

  const handleTick = () => {
    setTick((t) => t + 1);
    setLastPassActive(true);
    setCounts((prev) => ({
      topBar: { recomp: prev.topBar.recomp, skip: prev.topBar.skip + 1 },
      timerChip: { recomp: prev.timerChip.recomp + 1, skip: prev.timerChip.skip },
      feedCard: fixedLambda
        ? { recomp: prev.feedCard.recomp, skip: prev.feedCard.skip + 1 }
        : { recomp: prev.feedCard.recomp + 1, skip: prev.feedCard.skip },
      footer: { recomp: prev.footer.recomp, skip: prev.footer.skip + 1 },
    }));
  };

  const handleReset = () => {
    setTick(0);
    setCounts(INITIAL_INSPECTOR);
    setLastPassActive(false);
  };

  return (
    <div className="vsc-scene">
      <div className="vsc-controls vsc-controls-between">
        <div className="vsc-controls" style={{ width: 'auto' }}>
          <button type="button" className="vsc-btn vsc-btn-primary" onClick={handleTick}>
            <Zap size={14} />
            Trigger State Tick ({tick})
          </button>
          <button
            type="button"
            className={`vsc-btn ${fixedLambda ? 'vsc-btn-primary' : 'vsc-btn-warn'}`}
            onClick={() => setFixedLambda((f) => !f)}
          >
            <Wrench size={14} />
            {fixedLambda ? 'Fix Unstable Lambda: ON ✓' : 'Fix Unstable Lambda: OFF'}
          </button>
          <button type="button" className="vsc-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      <div className="vsc-li-layout">
        {/* Miniature Phone Heatmap */}
        <div className="vsc-phone-frame is-android" style={{ margin: '0 auto' }}>
          <div className="vsc-phone-notch" />
          <div className="vsc-phone-screen">
            <div className="vsc-controls vsc-controls-between">
              <span className="vsc-label-sm">Layout Inspector</span>
              <span className="vsc-pill vsc-pill-neutral">Tick #{tick}</span>
            </div>

            {/* TopAppBar */}
            <div className={`vsc-li-node ${lastPassActive ? 'is-skip' : ''}`}>
              <div className="vsc-li-node-top">
                <span className="vsc-code-android">TopAppBar(&quot;Feed&quot;)</span>
                <span className="vsc-li-counts">
                  <span className="vsc-count-recomp">R:{counts.topBar.recomp}</span>
                  <span className="vsc-count-skip">S:{counts.topBar.skip}</span>
                </span>
              </div>
            </div>

            {/* LiveTimerChip (expected recomposition) */}
            <div className={`vsc-li-node ${lastPassActive ? 'is-recomp' : ''}`}>
              <div className="vsc-li-node-top">
                <span className="vsc-code-android">LiveTimerChip({tick}s)</span>
                <span className="vsc-li-counts">
                  <span className="vsc-count-recomp">R:{counts.timerChip.recomp}</span>
                  <span className="vsc-count-skip">S:{counts.timerChip.skip}</span>
                </span>
              </div>
              <span style={{ fontSize: '0.67rem', color: 'var(--text-secondary, #475569)' }}>
                Reads tick state → expected recomposition
              </span>
            </div>

            {/* FeedCardItem (buggy vs fixed!) */}
            <div
              className={`vsc-li-node ${
                lastPassActive ? (fixedLambda ? 'is-skip' : 'is-recomp') : ''
              }`}
            >
              <div className="vsc-li-node-top">
                <span className="vsc-code-android">FeedCardItem()</span>
                <span className="vsc-li-counts">
                  <span className="vsc-count-recomp">R:{counts.feedCard.recomp}</span>
                  <span className="vsc-count-skip">S:{counts.feedCard.skip}</span>
                </span>
              </div>
              <span style={{ fontSize: '0.67rem', color: 'var(--text-secondary, #475569)' }}>
                {fixedLambda
                  ? 'Stable ref / remembered lambda → Skipped!'
                  : 'Unstable capture → Recomposing unnecessarily!'}
              </span>
            </div>

            {/* FooterSummary */}
            <div className={`vsc-li-node ${lastPassActive ? 'is-skip' : ''}`}>
              <div className="vsc-li-node-top">
                <span className="vsc-code-android">FooterSummary()</span>
                <span className="vsc-li-counts">
                  <span className="vsc-count-recomp">R:{counts.footer.recomp}</span>
                  <span className="vsc-count-skip">S:{counts.footer.skip}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Legend & Diagnosis */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 }}>
          <div className="vsc-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="vsc-label-sm">Recomposition Heatmap Legend</span>
            <div className="vsc-controls">
              <span className="vsc-count-recomp">Orange · Recomposition Count (R)</span>
              <span className="vsc-count-skip">Teal · Skip Count (S)</span>
            </div>
            <div
              className="vsc-code-android"
              style={{
                padding: '8px',
                borderRadius: '8px',
                background: 'var(--bg-subtle, #f1f5f9)',
                fontSize: '0.72rem',
              }}
            >
              {fixedLambda
                ? 'val onSave = remember(vm) { vm::toggleBookmark }\nFeedCardItem(item = article, onBookmark = onSave)'
                : 'FeedCardItem(\n  item = article,\n  onBookmark = { legacyHelper.toggle(article.id) } // unstable!\n)'}
            </div>
          </div>

          <div className={`vsc-callout ${fixedLambda ? 'is-safe' : 'is-warn'}`}>
            <div className="vsc-callout-title">
              <Sparkles size={14} />
              <span>
                {fixedLambda
                  ? 'Fixed! FeedCardItem skips cleanly on every tick'
                  : 'Spot wasted recompositions right on the device overlay'}
              </span>
            </div>
            <div>
              Android Studio&apos;s Layout Inspector shows live Recompose vs Skip counts directly over every Composable—the visual counterpart to{' '}
              <span className="vsc-code-ios">
                {iosLens === 'swiftui'
                  ? 'Self._printChanges() & SwiftUI Instruments'
                  : 'Instruments Core Animation / Time Profiler'}
              </span>
              .
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   EXPORTED DISPATCHER — Decks 7–9 (13 Bespoke Interactive Scenes)
   ============================================================================ */
export function renderSceneGroupC(
  sceneId: VisualSceneId,
  iosLens: IOSLens
): React.ReactNode | null {
  switch (sceneId) {
    // Deck 7 — Architecture & Hilt DI
    case 'arch-udf-layers':
      return <ArchUdfLayersScene iosLens={iosLens} />;
    case 'arch-hilt-scopes':
      return <ArchHiltScopesScene iosLens={iosLens} />;
    case 'arch-di-wiring':
      return <ArchDiWiringScene iosLens={iosLens} />;
    case 'arch-multi-module':
      return <ArchMultiModuleScene iosLens={iosLens} />;

    // Deck 8 — Legacy Views & Compose Interop
    case 'views-constraintlayout':
      return <ViewsConstraintLayoutScene iosLens={iosLens} />;
    case 'views-fragment-leak':
      return <ViewsFragmentLeakScene iosLens={iosLens} />;
    case 'views-recyclerview-pool':
      return <ViewsRecyclerViewPoolScene iosLens={iosLens} />;
    case 'views-compose-interop-phones':
      return <ViewsComposeInteropPhonesScene iosLens={iosLens} />;
    case 'views-incremental-migration':
      return <ViewsIncrementalMigrationScene iosLens={iosLens} />;

    // Deck 9 — Testing & Tooling
    case 'test-gradle-graph':
      return <TestGradleGraphScene iosLens={iosLens} />;
    case 'test-virtual-time':
      return <TestVirtualTimeScene iosLens={iosLens} />;
    case 'test-semantics-tree':
      return <TestSemanticsTreeScene iosLens={iosLens} />;
    case 'test-layout-inspector':
      return <TestLayoutInspectorScene iosLens={iosLens} />;

    default:
      return null;
  }
}
