import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bell,
  CheckCircle2,
  Cpu,
  Database,
  Home,
  Layers,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Settings,
  Shield,
  ShieldOff,
  Smartphone,
  Sparkles,
  StepForward,
  Trash2,
  User,
} from 'lucide-react';
import type { IOSLens, VisualSceneId } from '../../types';
import './scenesShared.css';

/* ==========================================================================
   Shared Miniature Phone Frame Helper
   ========================================================================== */

interface PhoneFrameProps {
  variant: 'ios' | 'android';
  label: string;
  apiTag: string;
  landscape?: boolean;
  children: React.ReactNode;
}

function PhoneFrame({ variant, label, apiTag, landscape = false, children }: PhoneFrameProps) {
  const isIOS = variant === 'ios';
  return (
    <div className="vs-phone-col">
      <div className="vs-phone-label">
        <span>{label}</span>
        <span className={isIOS ? 'vs-ios-chip' : 'vs-android-chip'}>{apiTag}</span>
      </div>
      <div
        className={`vs-phone ${isIOS ? 'vs-phone--ios' : 'vs-phone--android'} ${
          landscape ? 'vs-phone--landscape' : ''
        }`}
      >
        <div className="vs-phone-screen">
          <div className="vs-phone-statusbar">
            <span>{isIOS ? '9:41' : '12:00'}</span>
            {isIOS ? <div className="vs-ios-island" /> : <div className="vs-android-punch" />}
            <span>5G</span>
          </div>
          <div className="vs-phone-body">{children}</div>
          <div className="vs-phone-homebar" />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 1: kotlin-value-vs-ref — Heap vs. Stack Memory Visual
   ========================================================================== */

function KotlinValueVsRefScene({ iosLens }: { iosLens: IOSLens }) {
  const [mutated, setMutated] = useState(false);
  const [useCopy, setUseCopy] = useState(false);

  const swiftCopyName = mutated ? '"Sam"' : '"Alex"';
  const kotlinAName = mutated && !useCopy ? '"Sam"' : '"Alex"';
  const kotlinBName = mutated ? '"Sam"' : '"Alex"';

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className={`vs-pill-btn ${mutated ? 'vs-pill-btn--warn' : 'vs-pill-btn--primary'}`}
          onClick={() => setMutated((v) => !v)}
        >
          <Sparkles size={15} />
          {mutated ? 'Reset name → "Alex"' : 'Mutate copy.name = "Sam"'}
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${useCopy ? 'vs-pill-btn--android' : ''}`}
          onClick={() => setUseCopy((v) => !v)}
        >
          <RefreshCw size={14} />
          data class .copy(): {useCopy ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="vs-grid-2">
        {/* Swift Value Semantics */}
        <div className="vs-panel vs-panel--ios">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Swift Stack (Value Type)</span>
            <span className="vs-ios-chip">
              {iosLens === 'swiftui' ? 'struct User (@State)' : 'struct User'}
            </span>
          </div>

          <div className="vs-mem-col">
            <span className="vs-mem-heading">Stack Frame · Independent Copies</span>
            <div className="vs-mem-box vs-mem-box--highlight">
              <div className="vs-panel-head">
                <span className="vs-ios-code">var a</span>
                <span className="vs-ios-chip">name: "Alex"</span>
              </div>
              <span className="vs-mem-addr">Unchanged — owns its own bytes</span>
            </div>
            <div className={`vs-mem-box ${mutated ? 'vs-mem-box--highlight' : ''}`}>
              <div className="vs-panel-head">
                <span className="vs-ios-code">var copy = a</span>
                <span className="vs-ios-chip">name: {swiftCopyName}</span>
              </div>
              <span className="vs-mem-addr">
                {mutated ? 'Mutated independently (CoW)' : 'Full value copy on assignment'}
              </span>
            </div>
          </div>

          <div className="vs-caption-strip">
            <CheckCircle2 size={16} style={{ flexShrink: 0, color: 'var(--ios-accent, #0071e3)' }} />
            <span>
              Swift <code className="vs-ios-code">struct</code> copies by value. Changing{' '}
              <code className="vs-ios-code">copy</code> never touches <code className="vs-ios-code">a</code>.
            </span>
          </div>
        </div>

        {/* Kotlin Reference Semantics */}
        <div className="vs-panel vs-panel--android">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Kotlin Stack → Heap</span>
            <span className="vs-android-chip">
              {useCopy ? 'val b = a.copy()' : 'val b = a'}
            </span>
          </div>

          <div className="vs-mem-split">
            <div className="vs-mem-col">
              <span className="vs-mem-heading">Stack (Refs)</span>
              <div className="vs-mem-box">
                <span className="vs-android-code">val a</span>
                <span className="vs-mem-addr">ptr → 0x4F2A</span>
              </div>
              <div className="vs-mem-box">
                <span className="vs-android-code">val b</span>
                <span className="vs-mem-addr">
                  ptr → {useCopy ? '0x7B9C' : '0x4F2A'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <ArrowRight size={16} style={{ color: 'var(--android-accent, #1e8e3e)' }} />
              <ArrowRight
                size={16}
                style={{
                  color: useCopy
                    ? 'var(--android-accent, #1e8e3e)'
                    : mutated
                      ? 'var(--warn-accent, #d97706)'
                      : 'var(--text-muted, #6b7280)',
                }}
              />
            </div>

            <div className="vs-mem-col">
              <span className="vs-mem-heading">Heap Objects</span>
              <div
                className={`vs-mem-box ${
                  mutated && !useCopy
                    ? 'vs-mem-box--warn'
                    : 'vs-mem-box--android'
                }`}
              >
                <span className="vs-mem-addr">0x4F2A · User</span>
                <span className="vs-android-code">var name = {kotlinAName}</span>
                {!useCopy && (
                  <span className={mutated ? 'vs-warn-chip' : 'vs-neutral-chip'}>
                    {mutated ? 'BOTH a & b mutated!' : 'Shared by a & b'}
                  </span>
                )}
              </div>

              {useCopy && (
                <div className="vs-mem-box vs-mem-box--android" style={{ animation: 'vs-pop-in 0.25s ease' }}>
                  <span className="vs-mem-addr">0x7B9C · User (.copy)</span>
                  <span className="vs-android-code">var name = {kotlinBName}</span>
                  <span className="vs-android-chip">Fresh heap node</span>
                </div>
              )}
            </div>
          </div>

          <div
            className={`vs-caption-strip ${
              mutated && !useCopy ? 'vs-caption-strip--warn' : 'vs-caption-strip--safe'
            }`}
          >
            {mutated && !useCopy ? (
              <AlertTriangle size={16} style={{ flexShrink: 0, color: 'var(--warn-accent, #d97706)' }} />
            ) : (
              <CheckCircle2 size={16} style={{ flexShrink: 0, color: 'var(--android-accent, #1e8e3e)' }} />
            )}
            <span>
              {useCopy ? (
                <>
                  <code className="vs-android-code">.copy()</code> allocates a new heap object — matching Swift{' '}
                  <code className="vs-ios-code">struct</code> safety!
                </>
              ) : (
                <>
                  <strong>val ≠ Swift let on struct:</strong> <code className="vs-android-code">val</code> freezes
                  the pointer, not <code className="vs-android-code">var</code> fields inside the object!
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 2: kotlin-sealed-branches — Exhaustive State-Machine Diagram
   ========================================================================== */

type SealedState = 'loading' | 'success' | 'error';

function KotlinSealedBranchesScene({ iosLens }: { iosLens: IOSLens }) {
  const [active, setActive] = useState<SealedState>('success');
  const [addedEmpty, setAddedEmpty] = useState(false);

  const branches: {
    id: SealedState;
    label: string;
    swiftCase: string;
    kotlinBranch: string;
    preview: string;
  }[] = [
    {
      id: 'loading',
      label: 'Loading',
      swiftCase: 'case .loading:',
      kotlinBranch: 'UiState.Loading ->',
      preview: 'Spinner · Fetching feed…',
    },
    {
      id: 'success',
      label: 'Success(items)',
      swiftCase: 'case .success(let items):',
      kotlinBranch: 'is UiState.Success -> state.items',
      preview: '2 rows · ["Pixel 9", "Watch 3"]',
    },
    {
      id: 'error',
      label: 'Error(msg)',
      swiftCase: 'case .error(let msg):',
      kotlinBranch: 'is UiState.Error -> state.msg',
      preview: 'Banner · "Offline — Retry"',
    },
  ];

  const current = branches.find((b) => b.id === active) ?? branches[0];

  return (
    <div className="vs-stage">
      <div className="vs-controls-split">
        <div className="vs-segmented" role="tablist" aria-label="Select UI State">
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={active === b.id}
              className={`vs-segmented-item ${active === b.id ? 'vs-segmented-item--active' : ''}`}
              onClick={() => setActive(b.id)}
            >
              {b.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`vs-pill-btn ${addedEmpty ? 'vs-pill-btn--danger' : ''}`}
          onClick={() => setAddedEmpty((v) => !v)}
        >
          <Plus size={14} />
          {addedEmpty ? 'Remove Empty state' : 'Add unhandled Empty'}
        </button>
      </div>

      <div className="vs-grid-2">
        {/* Swift enum / switch */}
        <div className="vs-panel vs-panel--ios">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Swift enum + switch</span>
            <span className={addedEmpty ? 'vs-danger-chip' : 'vs-ios-chip'}>
              {addedEmpty ? 'Compile Error: Non-exhaustive' : 'Exhaustive ✓'}
            </span>
          </div>

          <div className="vs-branch-list">
            {branches.map((b) => {
              const isSelected = active === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`vs-branch-row ${isSelected ? 'vs-branch-row--ios-active' : ''}`}
                  onClick={() => setActive(b.id)}
                >
                  <span className="vs-ios-code">{b.swiftCase}</span>
                  {isSelected && <span className="vs-ios-chip">Active</span>}
                </button>
              );
            })}
            {addedEmpty && (
              <div className="vs-branch-row vs-branch-row--missing">
                <span className="vs-ios-code">case .empty: // missing!</span>
                <span className="vs-danger-chip">Must handle</span>
              </div>
            )}
          </div>

          <div className="vs-caption-strip">
            <span className="vs-ios-code">
              {iosLens === 'swiftui'
                ? 'View body switches directly on enum'
                : 'render(_ state:) switches on enum'}
            </span>
          </div>
        </div>

        {/* Kotlin sealed interface / when */}
        <div className="vs-panel vs-panel--android">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Kotlin sealed interface + when</span>
            <span className={addedEmpty ? 'vs-danger-chip' : 'vs-android-chip'}>
              {addedEmpty ? "Compile Error: 'when' exhaustive" : 'Smart-cast ✓'}
            </span>
          </div>

          <div className="vs-branch-list">
            {branches.map((b) => {
              const isSelected = active === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`vs-branch-row ${isSelected ? 'vs-branch-row--android-active' : ''}`}
                  onClick={() => setActive(b.id)}
                >
                  <span className="vs-android-code">{b.kotlinBranch}</span>
                  {isSelected && <span className="vs-android-chip">Matched</span>}
                </button>
              );
            })}
            {addedEmpty && (
              <div className="vs-branch-row vs-branch-row--missing">
                <span className="vs-android-code">UiState.Empty -&gt; // missing!</span>
                <span className="vs-danger-chip">Must handle</span>
              </div>
            )}
          </div>

          <div className="vs-caption-strip vs-caption-strip--safe">
            <Sparkles size={15} style={{ flexShrink: 0, color: 'var(--android-accent, #1e8e3e)' }} />
            <span>
              <strong>Rendered UI:</strong> {current.preview} — Kotlin auto smart-casts{' '}
              <code className="vs-android-code">state</code> inside each branch!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 3: kotlin-null-scope — Animated Null-Safety Pipeline
   ========================================================================== */

function KotlinNullScopeScene({ iosLens }: { iosLens: IOSLens }) {
  const [hasUser, setHasUser] = useState(true);
  const [step, setStep] = useState(3);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= 3) {
          setPlaying(false);
          return 3;
        }
        return prev + 1;
      });
    }, 950);
    return () => window.clearInterval(id);
  }, [playing]);

  const handlePlay = () => {
    setStep(0);
    setPlaying(true);
  };

  const toggleInput = (nextHasUser: boolean) => {
    setHasUser(nextHasUser);
    setStep(0);
    setPlaying(true);
  };

  const gates = [
    {
      idx: 0,
      title: '1. Input',
      kotlin: hasUser ? 'User("Alex")' : 'null',
      swift: hasUser ? 'User(name: "Alex")' : 'nil',
      value: hasUser ? 'User("Alex")' : 'null',
      status: 'active',
    },
    {
      idx: 1,
      title: '2. Safe Call (?.)',
      kotlin: 'user?.name',
      swift: 'user?.name',
      value: hasUser ? '"Alex"' : 'short-circuit → null',
      status: step >= 1 ? (hasUser ? 'active' : 'skipped') : 'idle',
    },
    {
      idx: 2,
      title: '3. Scope (.let)',
      kotlin: '?.let { it.uppercase() }',
      swift: iosLens === 'swiftui' ? '.map { $0.uppercased() }' : 'guard let name else { ... }',
      value: hasUser ? '"ALEX"' : 'skipped!',
      status: step >= 2 ? (hasUser ? 'active' : 'skipped') : 'idle',
    },
    {
      idx: 3,
      title: '4. Elvis (?:)',
      kotlin: '?: "Guest"',
      swift: '?? "Guest"',
      value: hasUser ? '"ALEX"' : 'caught → "Guest"',
      status: step >= 3 ? (hasUser ? 'active' : 'caught') : 'idle',
    },
  ];

  const finalVal = hasUser ? '"ALEX"' : '"Guest"';

  return (
    <div className="vs-stage">
      <div className="vs-controls-split">
        <div className="vs-segmented">
          <button
            type="button"
            className={`vs-segmented-item ${hasUser ? 'vs-segmented-item--active' : ''}`}
            onClick={() => toggleInput(true)}
          >
            Input: User("Alex")
          </button>
          <button
            type="button"
            className={`vs-segmented-item ${!hasUser ? 'vs-segmented-item--active' : ''}`}
            onClick={() => toggleInput(false)}
          >
            Input: null / nil
          </button>
        </div>

        <div className="vs-controls" style={{ width: 'auto' }}>
          <button type="button" className="vs-pill-btn vs-pill-btn--primary" onClick={handlePlay}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Running…' : 'Play Pipeline'}
          </button>
          <button
            type="button"
            className="vs-pill-btn"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s >= 3 ? 0 : s + 1));
            }}
          >
            <StepForward size={14} />
            Step ({step + 1}/4)
          </button>
        </div>
      </div>

      <div className="vs-pipeline">
        {gates.map((g) => {
          const isCurrent = step === g.idx;
          const gateClass =
            g.status === 'caught'
              ? 'vs-gate vs-gate--caught'
              : g.status === 'skipped'
                ? 'vs-gate vs-gate--skipped'
                : step >= g.idx
                  ? 'vs-gate vs-gate--active'
                  : 'vs-gate';
          return (
            <button
              key={g.idx}
              type="button"
              className={gateClass}
              onClick={() => {
                setPlaying(false);
                setStep(g.idx);
              }}
              style={{ textAlign: 'left', cursor: 'pointer' }}
            >
              <div className="vs-panel-head">
                <span style={{ fontSize: '0.73rem', fontWeight: 700 }}>{g.title}</span>
                {isCurrent && <span className="vs-android-chip">Live</span>}
              </div>
              <span className="vs-android-code">{g.kotlin}</span>
              <span className="vs-ios-code" style={{ opacity: 0.78 }}>
                iOS: {g.swift}
              </span>
              <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                <span
                  className={
                    g.status === 'caught'
                      ? 'vs-warn-chip'
                      : g.status === 'skipped'
                        ? 'vs-neutral-chip'
                        : 'vs-android-chip'
                  }
                >
                  {step >= g.idx ? g.value : 'Waiting…'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className={`vs-caption-strip ${!hasUser && step === 3 ? 'vs-caption-strip--warn' : ''}`}>
        <CheckCircle2
          size={16}
          style={{
            flexShrink: 0,
            color: hasUser ? 'var(--android-accent, #1e8e3e)' : 'var(--warn-accent, #d97706)',
          }}
        />
        <span>
          Resolved value:{' '}
          <strong className="vs-android-code">{step === 3 ? finalVal : 'In flight…'}</strong> —{' '}
          {hasUser
            ? 'Every gate ran cleanly without unwrapping boilerplate.'
            : '?. short-circuited .let completely, and ?: (Elvis) provided the safe default.'}
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 4: kotlin-arc-vs-gc — 2-Panel Memory Graph (ARC vs ART GC)
   ========================================================================== */

function KotlinArcVsGcScene({ iosLens }: { iosLens: IOSLens }) {
  const [parentDropped, setParentDropped] = useState(false);
  const [useWeakIOS, setUseWeakIOS] = useState(false);
  const [singletonHoldsActivity, setSingletonHoldsActivity] = useState(false);

  const iosLeaked = parentDropped && !useWeakIOS;
  const iosDeallocated = parentDropped && useWeakIOS;
  const androidCycleCollected = parentDropped && !singletonHoldsActivity;

  const iosParentLabel = iosLens === 'swiftui' ? 'ViewModel' : 'ViewController';
  const iosChildLabel = iosLens === 'swiftui' ? 'Closure / Service' : 'Delegate / Closure';

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className={`vs-pill-btn ${parentDropped ? 'vs-pill-btn--warn' : 'vs-pill-btn--primary'}`}
          onClick={() => setParentDropped((v) => !v)}
        >
          <Trash2 size={14} />
          {parentDropped ? 'Restore Root Ref' : 'Deallocate Parent'}
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${useWeakIOS ? 'vs-pill-btn--ios' : ''}`}
          onClick={() => setUseWeakIOS((v) => !v)}
        >
          Add <code className="vs-ios-code">weak</code> (iOS): {useWeakIOS ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${singletonHoldsActivity ? 'vs-pill-btn--danger' : ''}`}
          onClick={() => setSingletonHoldsActivity((v) => !v)}
        >
          <AlertTriangle size={14} />
          {singletonHoldsActivity ? 'Clear Singleton Ref' : 'Hold Activity in Singleton'}
        </button>
      </div>

      <div className="vs-grid-2">
        {/* iOS ARC */}
        <div
          className={`vs-panel vs-panel--ios ${
            iosLeaked ? 'vs-panel--danger' : iosDeallocated ? 'vs-panel--safe' : ''
          }`}
        >
          <div className="vs-panel-head">
            <span className="vs-panel-title">iOS · ARC (Reference Counting)</span>
            <span
              className={
                iosLeaked ? 'vs-danger-chip' : iosDeallocated ? 'vs-android-chip' : 'vs-ios-chip'
              }
            >
              {iosLeaked ? 'Retain Cycle Leak!' : iosDeallocated ? 'deinit() Freed ✓' : 'Live'}
            </span>
          </div>

          <div className="vs-mem-col">
            <div className={`vs-mem-box ${parentDropped ? 'vs-mem-box--gone' : ''}`}>
              <span className="vs-ios-code">NavStack / Root</span>
              <span className="vs-mem-addr">
                {parentDropped ? 'Popped (root ref released)' : 'Holds strong ref → Parent'}
              </span>
            </div>

            <div className="vs-grid-2">
              <div
                className={`vs-mem-box ${
                  iosLeaked
                    ? 'vs-mem-box--danger'
                    : iosDeallocated
                      ? 'vs-mem-box--gone'
                      : 'vs-mem-box--highlight'
                }`}
              >
                <span className="vs-ios-code">{iosParentLabel}</span>
                <span className="vs-mem-addr">
                  RC: {iosDeallocated ? '0 (Freed)' : parentDropped ? '1 (Cycle!)' : useWeakIOS ? '1' : '2'}
                </span>
                <span className="vs-neutral-chip">strong → Child</span>
              </div>

              <div
                className={`vs-mem-box ${
                  iosLeaked
                    ? 'vs-mem-box--danger'
                    : iosDeallocated
                      ? 'vs-mem-box--gone'
                      : 'vs-mem-box--highlight'
                }`}
              >
                <span className="vs-ios-code">{iosChildLabel}</span>
                <span className="vs-mem-addr">RC: {iosDeallocated ? '0 (Freed)' : '1'}</span>
                <span className={useWeakIOS ? 'vs-ios-chip' : 'vs-warn-chip'}>
                  {useWeakIOS ? 'weak → Parent' : 'strong → Parent'}
                </span>
              </div>
            </div>
          </div>

          <div className={`vs-caption-strip ${iosLeaked ? 'vs-caption-strip--danger' : ''}`}>
            <span>
              {iosLeaked
                ? 'Neither object hits RC = 0. ARC cannot break cycles without [weak self].'
                : iosDeallocated
                  ? 'weak broke the cycle — ARC freed both deterministically at RC = 0!'
                  : 'Click "Deallocate Parent" to test ARC retain-cycle behavior.'}
            </span>
          </div>
        </div>

        {/* Android ART GC */}
        <div
          className={`vs-panel vs-panel--android ${
            singletonHoldsActivity
              ? 'vs-panel--danger'
              : androidCycleCollected
                ? 'vs-panel--safe'
                : ''
          }`}
        >
          <div className="vs-panel-head">
            <span className="vs-panel-title">Android · ART Tracing GC</span>
            <span
              className={
                singletonHoldsActivity
                  ? 'vs-danger-chip'
                  : androidCycleCollected
                    ? 'vs-android-chip'
                    : 'vs-android-chip'
              }
            >
              {singletonHoldsActivity
                ? 'GC Root Leak!'
                : androidCycleCollected
                  ? 'Cycle Swept ✓'
                  : 'Reachable'}
            </span>
          </div>

          {!singletonHoldsActivity ? (
            <div className="vs-mem-col">
              <div className={`vs-mem-box ${parentDropped ? 'vs-mem-box--gone' : ''}`}>
                <span className="vs-android-code">GC Root (Stack / Frame)</span>
                <span className="vs-mem-addr">
                  {parentDropped ? 'Disconnected — island unreachable' : 'Traces → Parent'}
                </span>
              </div>

              <div className="vs-grid-2">
                <div
                  className={`vs-mem-box ${
                    parentDropped ? 'vs-mem-box--gone' : 'vs-mem-box--android'
                  }`}
                >
                  <span className="vs-android-code">Parent</span>
                  <span className="vs-mem-addr">strong → Child</span>
                </div>
                <div
                  className={`vs-mem-box ${
                    parentDropped ? 'vs-mem-box--gone' : 'vs-mem-box--android'
                  }`}
                >
                  <span className="vs-android-code">Child</span>
                  <span className="vs-mem-addr">strong → Parent</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="vs-mem-col">
              <div className="vs-mem-box vs-mem-box--danger">
                <span className="vs-android-code">GC Root → object AppCache</span>
                <span className="vs-mem-addr">Static singleton lives for entire app process</span>
              </div>
              <div className="vs-mem-box vs-mem-box--danger">
                <span className="vs-android-code">var lastActivity: MainActivity</span>
                <span className="vs-mem-addr">
                  Destroyed Activity + entire View tree (38 MB) trapped in RAM!
                </span>
              </div>
            </div>
          )}

          <div
            className={`vs-caption-strip ${
              singletonHoldsActivity ? 'vs-caption-strip--danger' : 'vs-caption-strip--safe'
            }`}
          >
            <span>
              {singletonHoldsActivity
                ? 'Real Android leak: a static Singleton / long-lived scope pinning an Activity or Context!'
                : parentDropped
                  ? 'ART traces from GC Roots. Unreachable strong cycles are swept — no [weak self] needed!'
                  : 'Strong cycles are harmless to ART GC — toggle "Hold Activity in Singleton" to see a real leak.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 5: lifecycle-rotation-phones — HERO DUAL MINIATURE PHONE PREVIEW
   ========================================================================== */

const SAMPLE_QUERIES = ['Pixel 9', 'Compose', 'Coroutines'];

function LifecycleRotationPhonesScene({ iosLens }: { iosLens: IOSLens }) {
  const [landscape, setLandscape] = useState(false);
  const [rotations, setRotations] = useState(0);
  const [saveable, setSaveable] = useState(false);
  const [iosText, setIosText] = useState('Pixel 9');
  const [androidText, setAndroidText] = useState('Pixel 9');
  const [queryIdx, setQueryIdx] = useState(0);
  const [flashKey, setFlashKey] = useState(0);

  const handleRotate = () => {
    setLandscape((l) => !l);
    setRotations((r) => r + 1);
    setFlashKey((k) => k + 1);
    if (!saveable) {
      setAndroidText('');
    }
  };

  const handleTypeSample = () => {
    const nextIdx = (queryIdx + 1) % SAMPLE_QUERIES.length;
    const nextText = SAMPLE_QUERIES[nextIdx];
    setQueryIdx(nextIdx);
    setIosText(nextText);
    setAndroidText(nextText);
  };

  const androidActivityNum = 1 + rotations;

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button type="button" className="vs-pill-btn vs-pill-btn--primary" onClick={handleRotate}>
          <RotateCw size={15} />
          Rotate 90° ({landscape ? 'Landscape' : 'Portrait'})
        </button>
        <button type="button" className="vs-pill-btn" onClick={handleTypeSample}>
          <Search size={14} />
          Type in Search
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${saveable ? 'vs-pill-btn--android' : ''}`}
          onClick={() => {
            const next = !saveable;
            setSaveable(next);
            if (next && !androidText) setAndroidText(iosText || 'Pixel 9');
          }}
        >
          <Shield size={14} />
          Use <code className="vs-android-code">rememberSaveable</code>: {saveable ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="vs-dual-phones">
        <PhoneFrame
          variant="ios"
          label="iPhone"
          apiTag={iosLens === 'swiftui' ? '@State · View' : 'UIViewController #1'}
          landscape={landscape}
        >
          <div className="vs-phone-banner vs-phone-banner--ios">
            {rotations === 0
              ? 'Instance #1 · Active'
              : `Bounds resized · Still Instance #1`}
          </div>
          <div className="vs-phone-search">
            <Search size={13} style={{ flexShrink: 0, opacity: 0.6 }} />
            <input
              aria-label="iOS search preview"
              value={iosText}
              onChange={(e) => {
                setIosText(e.target.value);
                setAndroidText(e.target.value);
              }}
              placeholder="Search…"
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '0.75rem',
                color: 'inherit',
              }}
            />
          </div>
          <div className="vs-phone-card">
            <span className="vs-ios-code">
              {iosLens === 'swiftui' ? 'query' : 'searchBar.text'} = "{iosText}"
            </span>
          </div>
          <div style={{ marginTop: 'auto', fontSize: '0.68rem', color: 'var(--text-muted, #6b7280)' }}>
            iOS keeps your controller & state alive across rotation.
          </div>
        </PhoneFrame>

        <PhoneFrame
          variant="android"
          label="Android Pixel"
          apiTag={`Activity #${androidActivityNum}`}
          landscape={landscape}
        >
          <div
            key={flashKey}
            className={`vs-phone-banner ${
              rotations === 0
                ? 'vs-phone-banner--safe'
                : saveable
                  ? 'vs-phone-banner--safe'
                  : 'vs-phone-banner--danger'
            }`}
          >
            {rotations === 0
              ? 'Activity #1 · Created'
              : saveable
                ? `DESTROYED → CREATED (#${androidActivityNum}) · Restored!`
                : `DESTROYED → CREATED (#${androidActivityNum}) · Wiped!`}
          </div>

          <div className="vs-phone-search">
            <Search size={13} style={{ flexShrink: 0, opacity: 0.6 }} />
            <input
              aria-label="Android search preview"
              value={androidText}
              onChange={(e) => {
                setAndroidText(e.target.value);
                setIosText(e.target.value);
              }}
              placeholder={rotations > 0 && !saveable ? 'Wiped on rotate!' : 'Search…'}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '0.75rem',
                color: 'inherit',
              }}
            />
          </div>

          <div className="vs-phone-card">
            <span className="vs-android-code">
              {saveable ? 'rememberSaveable' : 'remember'} = "{androidText}"
            </span>
          </div>

          <div style={{ marginTop: 'auto', fontSize: '0.68rem', color: 'var(--text-muted, #6b7280)' }}>
            {saveable
              ? 'Saved to Parcelable Bundle → survived recreation!'
              : 'Raw remember {} dies when Activity recreates on rotate.'}
          </div>
        </PhoneFrame>
      </div>

      <div className="vs-caption-strip">
        <Smartphone size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong>Rotations: {rotations}</strong> · iOS instances: <strong>1</strong> · Android Activities
          created: <strong>{androidActivityNum}</strong>. Toggle{' '}
          <code className="vs-android-code">rememberSaveable</code> and rotate again to see Bundle restoration.
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 6: lifecycle-timeline — Play/Step Synchronized Scrubber
   ========================================================================== */

const LIFECYCLE_STAGES = [
  {
    name: 'Launch',
    scenario: 'Screen allocates & builds initial view hierarchy.',
    swiftui: 'init()',
    uikit: 'viewDidLoad()',
    android: 'onCreate()',
    note: 'In Android, onCreate() runs again on every screen rotation unless handled.',
  },
  {
    name: 'Visible',
    scenario: 'Screen becomes visible to the user (not yet interactive).',
    swiftui: '.onAppear / .task',
    uikit: 'viewWillAppear()',
    android: 'onStart()',
    note: 'Start lifecycle-aware Flow collection here (collectAsStateWithLifecycle).',
  },
  {
    name: 'Interactive',
    scenario: 'Screen is in the foreground with active touch & keyboard focus.',
    swiftui: 'scenePhase == .active',
    uikit: 'viewDidAppear()',
    android: 'onResume()',
    note: 'Camera preview, sensor streams, and active video playback live here.',
  },
  {
    name: 'Covered',
    scenario: 'A translucent sheet, dialog, or split-screen steals focus while UI is still visible.',
    swiftui: 'scenePhase == .inactive',
    uikit: 'willResignActive',
    android: 'onPause()',
    note: 'Android fires onPause() even when your screen is partially visible — keep it fast!',
  },
  {
    name: 'Background',
    scenario: 'User swipes Home or opens another full-screen app.',
    swiftui: '.onDisappear / .background',
    uikit: 'viewDidDisappear()',
    android: 'onStop()',
    note: 'Android also calls onSaveInstanceState() here — OS may now kill the process anytime.',
  },
  {
    name: 'Destroyed',
    scenario: 'User navigates back or Activity tears down for rotation.',
    swiftui: 'Removed from tree',
    uikit: 'deinit',
    android: 'onDestroy()',
    note: 'Never rely on onDestroy() to save critical data — process death skips it!',
  },
];

function LifecycleTimelineScene({ iosLens }: { iosLens: IOSLens }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i >= LIFECYCLE_STAGES.length - 1 ? 0 : i + 1));
    }, 1250);
    return () => window.clearInterval(timer);
  }, [playing]);

  const stage = LIFECYCLE_STAGES[index];

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className="vs-pill-btn vs-pill-btn--primary"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? 'Pause' : 'Play Timeline'}
        </button>
        <button
          type="button"
          className="vs-pill-btn"
          onClick={() => {
            setPlaying(false);
            setIndex((i) => (i + 1) % LIFECYCLE_STAGES.length);
          }}
        >
          <StepForward size={14} />
          Step ({index + 1}/6)
        </button>
        <span className="vs-neutral-chip">Stage: {stage.name}</span>
      </div>

      {/* Stage selector strip */}
      <div className="vs-step-bar">
        {LIFECYCLE_STAGES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={`vs-step-dot ${
              i === index ? 'vs-step-dot--active' : i < index ? 'vs-step-dot--done' : ''
            }`}
            onClick={() => {
              setPlaying(false);
              setIndex(i);
            }}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* iOS Track */}
      <div className="vs-panel vs-panel--ios">
        <div className="vs-panel-head">
          <span className="vs-panel-title">
            iOS ({iosLens === 'swiftui' ? 'SwiftUI' : 'UIKit UIViewController'})
          </span>
          <span className="vs-ios-chip">
            {iosLens === 'swiftui' ? stage.swiftui : stage.uikit}
          </span>
        </div>
        <div className="vs-timeline">
          {LIFECYCLE_STAGES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex(i);
              }}
              className={`vs-timeline-node ${
                i === index
                  ? 'vs-timeline-node--ios-active'
                  : i < index
                    ? 'vs-timeline-node--visited'
                    : ''
              }`}
            >
              <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{s.name}</span>
              <span className="vs-ios-code" style={{ fontSize: '0.7rem' }}>
                {iosLens === 'swiftui' ? s.swiftui : s.uikit}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Android Track */}
      <div className="vs-panel vs-panel--android">
        <div className="vs-panel-head">
          <span className="vs-panel-title">Android (Activity / LifecycleOwner)</span>
          <span className="vs-android-chip">{stage.android}</span>
        </div>
        <div className="vs-timeline">
          {LIFECYCLE_STAGES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex(i);
              }}
              className={`vs-timeline-node ${
                i === index
                  ? 'vs-timeline-node--android-active'
                  : i < index
                    ? 'vs-timeline-node--visited'
                    : ''
              }`}
            >
              <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{s.name}</span>
              <span className="vs-android-code" style={{ fontSize: '0.7rem' }}>
                {s.android}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="vs-caption-strip vs-caption-strip--warn">
        <Sparkles size={16} style={{ flexShrink: 0, color: 'var(--warn-accent, #d97706)' }} />
        <span>
          <strong>{stage.scenario}</strong> {stage.note}
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 7: lifecycle-survival-vault — 3-Vault Shield Diagram
   ========================================================================== */

type SurvivalEvent = 'idle' | 'rotate' | 'os-kill' | 'back';

function LifecycleSurvivalVaultScene({ iosLens }: { iosLens: IOSLens }) {
  const [event, setEvent] = useState<SurvivalEvent>('idle');
  const [triggerCount, setTriggerCount] = useState(0);

  const fire = (next: SurvivalEvent) => {
    setEvent(next);
    setTriggerCount((c) => c + 1);
  };

  const vaults = [
    {
      id: 'remember',
      title: 'remember { }',
      iosEquiv: iosLens === 'swiftui' ? '@State (in-memory)' : 'UIViewController var',
      storage: 'Compose Slot Table (RAM)',
      payload: 'expanded = true',
      survives: {
        idle: true,
        rotate: false,
        'os-kill': false,
        back: false,
      },
      reason: {
        idle: 'Fast local UI state while Activity lives.',
        rotate: 'Wiped — Activity & composition destroyed on rotate.',
        'os-kill': 'Wiped — OS reclaimed process memory.',
        back: 'Cleared — composable left the tree.',
      },
    },
    {
      id: 'viewmodel',
      title: 'ViewModel + StateFlow',
      iosEquiv: iosLens === 'swiftui' ? '@Observable store' : 'Retained presenter',
      storage: 'Retained ViewModelStore (RAM)',
      payload: 'feed = [24 items]',
      survives: {
        idle: true,
        rotate: true,
        'os-kill': false,
        back: false,
      },
      reason: {
        idle: 'Holds screen UI state & coroutines.',
        rotate: 'Shielded! ViewModelStore outlives Activity rotation.',
        'os-kill': 'Wiped — RAM process was killed by Android OS.',
        back: 'Cleared — onCleared() cancels viewModelScope.',
      },
    },
    {
      id: 'savedstate',
      title: 'SavedStateHandle / rememberSaveable',
      iosEquiv: iosLens === 'swiftui' ? '@SceneStorage' : 'NSUserActivity / Bundle',
      storage: 'System Parcelable Bundle',
      payload: 'query = "Coffee"',
      survives: {
        idle: true,
        rotate: true,
        'os-kill': true,
        back: false,
      },
      reason: {
        idle: 'Lightweight key-value snapshot (< 500 KB).',
        rotate: 'Shielded! Restored immediately from Bundle.',
        'os-kill': 'Shielded! OS passes saved Bundle into fresh process!',
        back: 'Cleared intentionally — user finished the screen.',
      },
    },
  ];

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className={`vs-pill-btn ${event === 'rotate' ? 'vs-pill-btn--warn' : 'vs-pill-btn--primary'}`}
          onClick={() => fire('rotate')}
        >
          <RotateCw size={14} />
          Rotate Screen
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${event === 'os-kill' ? 'vs-pill-btn--danger' : ''}`}
          onClick={() => fire('os-kill')}
        >
          <Cpu size={14} />
          OS Process Kill
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${event === 'back' ? 'vs-pill-btn--warn' : ''}`}
          onClick={() => fire('back')}
        >
          <Trash2 size={14} />
          Press Back (Finish)
        </button>
        {event !== 'idle' && (
          <button type="button" className="vs-pill-btn" onClick={() => fire('idle')}>
            <RefreshCw size={14} />
            Reset
          </button>
        )}
      </div>

      <div key={triggerCount} className="vs-grid-3">
        {vaults.map((v) => {
          const alive = v.survives[event];
          const cardClass =
            event === 'idle'
              ? 'vs-vault-card'
              : alive
                ? 'vs-vault-card vs-vault-card--protected'
                : 'vs-vault-card vs-vault-card--shattered';
          return (
            <div key={v.id} className={cardClass}>
              <div className="vs-panel-head">
                <span className="vs-android-code" style={{ fontWeight: 700 }}>
                  {v.title}
                </span>
                {event === 'idle' ? (
                  <Shield size={17} style={{ color: 'var(--text-muted, #6b7280)' }} />
                ) : alive ? (
                  <Shield size={17} style={{ color: 'var(--android-accent, #1e8e3e)' }} />
                ) : (
                  <ShieldOff size={17} style={{ color: 'var(--danger-accent, #dc2626)' }} />
                )}
              </div>

              <span className="vs-ios-chip">iOS: {v.iosEquiv}</span>

              <div className="vs-vault-payload">
                <span className="vs-android-code">
                  {alive ? v.payload : 'empty / lost'}
                </span>
                <span
                  className={
                    event === 'idle'
                      ? 'vs-neutral-chip'
                      : alive
                        ? 'vs-android-chip'
                        : 'vs-danger-chip'
                  }
                >
                  {event === 'idle' ? 'Stored' : alive ? 'Protected' : 'Lost'}
                </span>
              </div>

              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary, #4b5563)', lineHeight: 1.4 }}>
                {v.reason[event]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 8: lifecycle-process-death — Cold Restore Sequence
   ========================================================================== */

const DEATH_STEPS = [
  {
    title: '1. Backgrounded',
    ram: 84,
    pid: 'PID #4120 (Live)',
    summary: 'User switches to Camera. Android runs onStop() + onSaveInstanceState() to snapshot small state.',
  },
  {
    title: '2. OS Reclaims RAM',
    ram: 0,
    pid: 'PID #4120 (KILLED)',
    summary: 'Camera needs RAM — Android silently kills your app process (no onDestroy!). Parcelable Bundle stays in OS.',
  },
  {
    title: '3. Return from Recents',
    ram: 52,
    pid: 'PID #8891 (Cold Boot)',
    summary: 'User taps your card in Recents. Android spawns a brand-new process & fresh Activity + ViewModel.',
  },
  {
    title: '4. Bundle Restored',
    ram: 68,
    pid: 'PID #8891 (Restored)',
    summary: 'SavedStateHandle rehydrates draft & nav args from the OS Bundle so the user never notices the death!',
  },
];

function LifecycleProcessDeathScene({ iosLens }: { iosLens: IOSLens }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [useSavedState, setUseSavedState] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= DEATH_STEPS.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1350);
    return () => window.clearInterval(id);
  }, [playing]);

  const cur = DEATH_STEPS[step];
  const processDead = step === 1;
  const restored = step === 3 && useSavedState;
  const lostState = step >= 2 && !useSavedState;

  return (
    <div className="vs-stage">
      <div className="vs-controls-split">
        <div className="vs-controls" style={{ width: 'auto' }}>
          <button
            type="button"
            className="vs-pill-btn vs-pill-btn--primary"
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                setStep(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause' : 'Play Sequence'}
          </button>
          <button
            type="button"
            className="vs-pill-btn"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % DEATH_STEPS.length);
            }}
          >
            <StepForward size={14} />
            Step ({step + 1}/4)
          </button>
        </div>

        <button
          type="button"
          className={`vs-pill-btn ${useSavedState ? 'vs-pill-btn--android' : 'vs-pill-btn--danger'}`}
          onClick={() => setUseSavedState((v) => !v)}
        >
          <Database size={14} />
          SavedStateHandle: {useSavedState ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="vs-step-bar">
        {DEATH_STEPS.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className={`vs-step-dot ${
              i === step ? 'vs-step-dot--active' : i < step ? 'vs-step-dot--done' : ''
            }`}
            onClick={() => {
              setPlaying(false);
              setStep(i);
            }}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="vs-grid-2">
        {/* Process RAM Panel */}
        <div className={`vs-panel ${processDead ? 'vs-panel--danger' : 'vs-panel--android'}`}>
          <div className="vs-panel-head">
            <span className="vs-panel-title">App Process RAM</span>
            <span className={processDead ? 'vs-danger-chip' : 'vs-android-chip'}>{cur.pid}</span>
          </div>

          <div
            style={{
              height: 12,
              borderRadius: 999,
              background: 'var(--bg-subtle, #e5e7eb)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${cur.ram}%`,
                height: '100%',
                borderRadius: 999,
                background: processDead
                  ? 'var(--danger-accent, #dc2626)'
                  : 'var(--android-accent, #1e8e3e)',
                transition: 'width 0.35s ease',
              }}
            />
          </div>

          <div className="vs-mem-box">
            <span className="vs-mem-heading">Screen UI State</span>
            <span className="vs-android-code">
              {step === 0
                ? 'draft = "Meet at 5", itemId = 42'
                : processDead
                  ? 'Process memory wiped (0 MB)'
                  : restored
                    ? 'draft = "Meet at 5", itemId = 42 ✓'
                    : lostState
                      ? 'draft = "", itemId = null (Lost!)'
                      : 'Rebuilding ViewModel…'}
            </span>
          </div>
        </div>

        {/* OS Bundle Envelope */}
        <div className="vs-panel vs-panel--ios">
          <div className="vs-panel-head">
            <span className="vs-panel-title">System Saved Bundle</span>
            <span className="vs-ios-chip">
              iOS: {iosLens === 'swiftui' ? '@SceneStorage' : 'UIStateRestoration'}
            </span>
          </div>

          <div
            className={`vs-mem-box ${
              useSavedState ? 'vs-mem-box--android' : 'vs-mem-box--gone'
            }`}
          >
            <span className="vs-mem-heading">ActivityManagerService (Out-of-process)</span>
            <span className="vs-android-code">
              {useSavedState
                ? 'Bundle { "draft": "Meet at 5", "itemId": 42 }'
                : 'Bundle { /* empty — nothing saved */ }'}
            </span>
          </div>

          <div className="vs-caption-strip">
            <span>
              {step === 3 && !useSavedState
                ? 'Without SavedStateHandle, your user returns from Recents to an empty screen!'
                : cur.summary}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 9: lifecycle-compose-effects — DisposableEffect Enter/Recompose/Leave
   ========================================================================== */

interface EffectEvent {
  id: number;
  label: string;
  kind: 'enter' | 'skip' | 'dispose';
}

function LifecycleComposeEffectsScene({ iosLens }: { iosLens: IOSLens }) {
  const [mounted, setMounted] = useState(true);
  const [userId, setUserId] = useState(1);
  const [recomposeCount, setRecomposeCount] = useState(1);
  const [events, setEvents] = useState<EffectEvent[]>([
    { id: 1, label: 'Enter(key = 1) → attach listener #1', kind: 'enter' },
  ]);

  const pushEvent = (label: string, kind: EffectEvent['kind']) => {
    setEvents((prev) => [{ id: Date.now() + Math.random(), label, kind }, ...prev].slice(0, 6));
  };

  const handleRecompose = () => {
    if (!mounted) return;
    setRecomposeCount((c) => c + 1);
    pushEvent(`Recompose #${recomposeCount + 1} (key=${userId}) → skipped!`, 'skip');
  };

  const handleChangeKey = () => {
    if (!mounted) return;
    const nextId = userId === 1 ? 2 : 1;
    setUserId(nextId);
    setEvents((prev) =>
      [
        { id: Date.now() + 2, label: `Enter(key = ${nextId}) → attach listener #${nextId}`, kind: 'enter' as const },
        { id: Date.now() + 1, label: `Key ${userId}→${nextId} → onDispose(${userId})`, kind: 'dispose' as const },
        ...prev,
      ].slice(0, 6)
    );
  };

  const handleToggleMount = () => {
    if (mounted) {
      setMounted(false);
      pushEvent(`Leave Composition → onDispose(${userId})`, 'dispose');
    } else {
      setMounted(true);
      setRecomposeCount(1);
      pushEvent(`Enter(key = ${userId}) → attach listener #${userId}`, 'enter');
    }
  };

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className="vs-pill-btn"
          disabled={!mounted}
          onClick={handleRecompose}
        >
          <RefreshCw size={14} />
          Recompose (same key)
        </button>
        <button
          type="button"
          className="vs-pill-btn vs-pill-btn--primary"
          disabled={!mounted}
          onClick={handleChangeKey}
        >
          <Sparkles size={14} />
          Change userId: {userId} → {userId === 1 ? 2 : 1}
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${mounted ? 'vs-pill-btn--danger' : 'vs-pill-btn--android'}`}
          onClick={handleToggleMount}
        >
          {mounted ? 'Leave Screen' : 'Enter Screen'}
        </button>
      </div>

      <div className="vs-grid-2">
        <div className={`vs-panel vs-panel--android ${!mounted ? 'vs-mem-box--gone' : ''}`}>
          <div className="vs-panel-head">
            <span className="vs-panel-title">DisposableEffect(userId)</span>
            <span className={mounted ? 'vs-android-chip' : 'vs-neutral-chip'}>
              {mounted ? `Listener #${userId} Active` : 'Disposed'}
            </span>
          </div>

          <div className="vs-mem-box vs-mem-box--android">
            <span className="vs-android-code">
              key = {userId} · recompositions = {recomposeCount}
            </span>
            <span className="vs-mem-addr">
              {mounted
                ? 'Only restarts when userId changes or Composable leaves tree.'
                : 'Cleanup ran deterministically inside onDispose { }.'}
            </span>
          </div>

          <div className="vs-caption-strip">
            <span className="vs-ios-code">
              iOS:{' '}
              {iosLens === 'swiftui'
                ? '.onAppear / .onDisappear + .onChange(of: userId)'
                : 'viewWillAppear / viewWillDisappear + didSet'}
            </span>
          </div>
        </div>

        <div className="vs-panel">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Effect Execution Log (Newest First)</span>
            <span className="vs-neutral-chip">{events.length} events</span>
          </div>
          <div className="vs-event-log">
            {events.map((ev) => (
              <div key={ev.id} className="vs-event-row">
                <span className="vs-android-code">{ev.label}</span>
                <span
                  className={
                    ev.kind === 'enter'
                      ? 'vs-android-chip'
                      : ev.kind === 'dispose'
                        ? 'vs-danger-chip'
                        : 'vs-neutral-chip'
                  }
                >
                  {ev.kind === 'enter' ? 'Attach' : ev.kind === 'dispose' ? 'onDispose' : 'Skipped'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 10: compose-slot-table — Struct Tree vs Flat Slot Table Array
   ========================================================================== */

function ComposeSlotTableScene({ iosLens }: { iosLens: IOSLens }) {
  const [showBadge, setShowBadge] = useState(true);
  const [count, setCount] = useState(3);
  const [lastChanged, setLastChanged] = useState<'badge' | 'count' | null>(null);

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className={`vs-pill-btn ${showBadge ? 'vs-pill-btn--android' : 'vs-pill-btn--primary'}`}
          onClick={() => {
            setShowBadge((v) => !v);
            setLastChanged('badge');
          }}
        >
          <Bell size={14} />
          Show Badge: {showBadge ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          className="vs-pill-btn"
          onClick={() => {
            setCount((c) => c + 1);
            setLastChanged('count');
          }}
        >
          <Plus size={14} />
          Increment Count ({count})
        </button>
      </div>

      <div className="vs-grid-2">
        {/* iOS View Tree */}
        <div className="vs-panel vs-panel--ios">
          <div className="vs-panel-head">
            <span className="vs-panel-title">
              {iosLens === 'swiftui' ? 'SwiftUI Value Struct Tree' : 'UIKit Retained UIView Tree'}
            </span>
            <span className="vs-ios-chip">
              {iosLens === 'swiftui' ? 'body -> some View' : 'subviews[]'}
            </span>
          </div>

          <div className="vs-mem-col">
            <div className="vs-mem-box vs-mem-box--highlight">
              <span className="vs-ios-code">
                {iosLens === 'swiftui' ? 'VStack { ... }' : 'UIStackView (retained)'}
              </span>
            </div>
            <div style={{ paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="vs-mem-box">
                <span className="vs-ios-code">
                  {iosLens === 'swiftui' ? 'Text("Inbox")' : 'UILabel("Inbox")'}
                </span>
              </div>
              <div
                className={`vs-mem-box ${
                  showBadge ? 'vs-mem-box--highlight' : 'vs-mem-box--gone'
                }`}
              >
                <span className="vs-ios-code">
                  {iosLens === 'swiftui'
                    ? showBadge
                      ? '_ConditionalContent.true(Badge())'
                      : '_ConditionalContent.false(EmptyView)'
                    : showBadge
                      ? 'badgeView.isHidden = false'
                      : 'badgeView.isHidden = true'}
                </span>
              </div>
              <div
                className={`vs-mem-box ${
                  lastChanged === 'count' ? 'vs-mem-box--highlight' : ''
                }`}
              >
                <span className="vs-ios-code">
                  {iosLens === 'swiftui' ? `Text("Count: ${count}")` : `countLabel.text = "${count}"`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Compose Flat Slot Table */}
        <div className="vs-panel vs-panel--android">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Compose Flat Slot Table (Array)</span>
            <span className="vs-android-chip">Gap Buffer · In-Place</span>
          </div>

          <div className="vs-slot-strip">
            <div className="vs-slot-cell">
              <span className="vs-android-code">[0] Group(Column)</span>
              <span className="vs-neutral-chip">Pinned</span>
            </div>
            <div className="vs-slot-cell">
              <span className="vs-android-code">[1] Text("Inbox")</span>
              <span className="vs-neutral-chip">Skipped</span>
            </div>
            <div
              className={`vs-slot-cell ${
                !showBadge
                  ? 'vs-slot-cell--gap'
                  : lastChanged === 'badge'
                    ? 'vs-slot-cell--updated'
                    : ''
              }`}
            >
              <span className="vs-android-code">
                [2] {showBadge ? 'Badge("NEW")' : '<Gap Buffer · Empty Slot>'}
              </span>
              <span className={showBadge ? 'vs-android-chip' : 'vs-neutral-chip'}>
                {showBadge ? 'Emitted' : 'Gap'}
              </span>
            </div>
            <div
              className={`vs-slot-cell ${
                lastChanged === 'count' ? 'vs-slot-cell--updated' : ''
              }`}
            >
              <span className="vs-android-code">[3] Text("Count: {count}")</span>
              <span className={lastChanged === 'count' ? 'vs-android-chip' : 'vs-neutral-chip'}>
                {lastChanged === 'count' ? 'Updated in-place' : 'Pinned'}
              </span>
            </div>
          </div>

          <div className="vs-caption-strip vs-caption-strip--safe">
            <span>
              <code className="vs-android-code">@Composable</code> functions return{' '}
              <code className="vs-android-code">Unit</code> and emit directly into a flat gap-buffer array —
              no wrapper <code className="vs-ios-code">View</code> structs allocated!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 11: compose-stacks-phones — DUAL MINIATURE PHONE PREVIEW
   ========================================================================== */

type StackKind = 'column' | 'row' | 'box';
type AlignKind = 'start' | 'center' | 'end' | 'between';

function ComposeStacksPhonesScene({ iosLens }: { iosLens: IOSLens }) {
  const [stack, setStack] = useState<StackKind>('column');
  const [align, setAlign] = useState<AlignKind>('center');

  const iosTitle =
    stack === 'column'
      ? iosLens === 'swiftui'
        ? 'VStack'
        : 'UIStackView(.vertical)'
      : stack === 'row'
        ? iosLens === 'swiftui'
          ? 'HStack'
          : 'UIStackView(.horizontal)'
        : iosLens === 'swiftui'
          ? 'ZStack'
          : 'Auto Layout Overlay';

  const androidTitle =
    stack === 'column' ? 'Column' : stack === 'row' ? 'Row' : 'Box';

  const alignStyle = (): React.CSSProperties => {
    if (stack === 'box') {
      const pos: Record<AlignKind, { alignItems: string; justifyContent: string }> = {
        start: { alignItems: 'flex-start', justifyContent: 'flex-start' },
        center: { alignItems: 'center', justifyContent: 'center' },
        end: { alignItems: 'flex-end', justifyContent: 'flex-end' },
        between: { alignItems: 'stretch', justifyContent: 'center' },
      };
      return {
        position: 'relative',
        display: 'flex',
        flex: 1,
        ...pos[align],
      };
    }

    const isRow = stack === 'row';
    const justifyMap: Record<AlignKind, string> = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      between: 'space-between',
    };
    const crossMap: Record<AlignKind, string> = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      between: 'center',
    };
    return {
      display: 'flex',
      flexDirection: isRow ? 'row' : 'column',
      justifyContent: align === 'between' ? 'space-between' : 'center',
      alignItems: isRow ? crossMap[align] : justifyMap[align] === 'space-between' ? 'stretch' : crossMap[align],
      gap: 8,
      flex: 1,
      width: '100%',
    };
  };

  const renderCards = (platform: 'ios' | 'android') => {
    const accent = platform === 'ios' ? 'var(--ios-accent, #0071e3)' : 'var(--android-accent, #1e8e3e)';
    const soft = platform === 'ios' ? 'var(--ios-soft, rgba(0,113,227,0.12))' : 'var(--android-soft, rgba(30,142,62,0.12))';

    if (stack === 'box') {
      return (
        <div style={{ ...alignStyle(), width: '100%', minHeight: 150, padding: 6 }}>
          <div
            style={{
              width: 112,
              height: 82,
              borderRadius: 14,
              background: soft,
              border: `1.5px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: accent,
              position: 'relative',
            }}
          >
            Hero Card
            <span
              style={{
                position: 'absolute',
                top: align === 'end' ? undefined : -8,
                bottom: align === 'end' ? -8 : undefined,
                right: align === 'start' ? undefined : -8,
                left: align === 'start' ? -8 : undefined,
                background: accent,
                color: '#fff',
                fontSize: '0.64rem',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              NEW
            </span>
          </div>
        </div>
      );
    }

    const items = ['A', 'B', 'C'];
    return (
      <div style={{ ...alignStyle(), minHeight: 150, padding: 4 }}>
        {items.map((letter, idx) => (
          <div
            key={letter}
            style={{
              minWidth: stack === 'row' ? 42 : 76,
              padding: stack === 'row' ? '10px 8px' : '8px 14px',
              borderRadius: 10,
              background: idx === 1 ? soft : 'var(--bg-surface, #ffffff)',
              border: `1.5px solid ${idx === 1 ? accent : 'var(--border-strong, #d1d5db)'}`,
              color: idx === 1 ? accent : 'var(--text-primary, #111827)',
              fontWeight: 700,
              fontSize: '0.75rem',
              textAlign: 'center',
              transition: 'all 0.22s ease',
            }}
          >
            {stack === 'row' ? letter : `Card ${letter}`}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="vs-stage">
      <div className="vs-controls-split">
        <div className="vs-segmented" aria-label="Container type">
          <button
            type="button"
            className={`vs-segmented-item ${stack === 'column' ? 'vs-segmented-item--active' : ''}`}
            onClick={() => setStack('column')}
          >
            Column / VStack
          </button>
          <button
            type="button"
            className={`vs-segmented-item ${stack === 'row' ? 'vs-segmented-item--active' : ''}`}
            onClick={() => setStack('row')}
          >
            Row / HStack
          </button>
          <button
            type="button"
            className={`vs-segmented-item ${stack === 'box' ? 'vs-segmented-item--active' : ''}`}
            onClick={() => setStack('box')}
          >
            Box / ZStack
          </button>
        </div>

        <div className="vs-segmented" aria-label="Alignment">
          {(
            [
              ['start', 'Start'],
              ['center', 'Center'],
              ['end', 'End'],
              ['between', 'SpaceBetween'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`vs-segmented-item ${align === val ? 'vs-segmented-item--active' : ''}`}
              onClick={() => setAlign(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="vs-dual-phones">
        <PhoneFrame variant="ios" label="iPhone" apiTag={iosTitle}>
          <div className="vs-phone-banner vs-phone-banner--ios">
            {iosLens === 'swiftui'
              ? align === 'between'
                ? 'Uses Spacer() between items'
                : `alignment: .${align === 'start' ? 'leading' : align === 'end' ? 'trailing' : 'center'}`
              : align === 'between'
                ? 'distribution = .equalSpacing'
                : `alignment = .${align === 'start' ? 'leading' : align === 'end' ? 'trailing' : 'center'}`}
          </div>
          {renderCards('ios')}
        </PhoneFrame>

        <PhoneFrame variant="android" label="Android Pixel" apiTag={androidTitle}>
          <div className="vs-phone-banner vs-phone-banner--safe">
            {stack === 'box'
              ? `contentAlignment = Alignment.${align === 'start' ? 'TopStart' : align === 'end' ? 'BottomEnd' : 'Center'}`
              : align === 'between'
                ? 'Arrangement.SpaceBetween'
                : `Alignment.${align === 'start' ? 'Start' : align === 'end' ? 'End' : 'Center'}`}
          </div>
          {renderCards('android')}
        </PhoneFrame>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 12: compose-modifier-order — Interactive Outside-In Modifier Pipeline
   ========================================================================== */

type ModKey = 'padding' | 'background' | 'clip' | 'clickable';

const MOD_META: Record<ModKey, { code: string; desc: string }> = {
  padding: { code: '.padding(16.dp)', desc: 'Adds 16dp space around inner content' },
  background: { code: '.background(Green)', desc: 'Fills current layer bounds' },
  clip: { code: '.clip(Rounded(14.dp))', desc: 'Clips everything inside to rounded shape' },
  clickable: { code: '.clickable { onTap() }', desc: 'Defines tap-target hitbox + ripple' },
};

function ComposeModifierOrderScene({ iosLens }: { iosLens: IOSLens }) {
  const [order, setOrder] = useState<ModKey[]>(['padding', 'clip', 'background', 'clickable']);
  const [taps, setTaps] = useState(0);
  const [rippling, setRippling] = useState(false);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrder(next);
  };

  const triggerTap = () => {
    setTaps((t) => t + 1);
    setRippling(true);
    window.setTimeout(() => setRippling(false), 460);
  };

  const padIdx = order.indexOf('padding');
  const bgIdx = order.indexOf('background');
  const clipIdx = order.indexOf('clip');
  const clickIdx = order.indexOf('clickable');

  const padBeforeBg = padIdx < bgIdx;
  const clipBeforeBg = clipIdx < bgIdx;
  const clickBeforePad = clickIdx < padIdx;

  // Build real nested React elements matching exact outside-in Modifier order!
  const renderNested = (idx: number): React.ReactNode => {
    if (idx >= order.length) {
      return (
        <div
          style={{
            padding: '10px 18px',
            fontWeight: 700,
            fontSize: '0.84rem',
            color: bgIdx !== -1 ? '#ffffff' : 'var(--text-primary, #111827)',
            userSelect: 'none',
            textAlign: 'center',
          }}
        >
          Tap Me ({taps})
        </div>
      );
    }

    const mod = order[idx];
    const child = renderNested(idx + 1);

    if (mod === 'padding') {
      return (
        <div
          style={{
            padding: 18,
            border: '1.5px dashed var(--border-strong, #9ca3af)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          title="padding(16.dp)"
        >
          {child}
        </div>
      );
    }

    if (mod === 'background') {
      return (
        <div
          style={{
            background: 'var(--android-accent, #1e8e3e)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          title="background(Green)"
        >
          {child}
        </div>
      );
    }

    if (mod === 'clip') {
      return (
        <div
          style={{
            borderRadius: 16,
            overflow: 'hidden',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          title="clip(Rounded(14.dp))"
        >
          {child}
        </div>
      );
    }

    // clickable
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={triggerTap}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerTap();
          }
        }}
        className={rippling ? 'vs-ripple-hit' : ''}
        style={{
          cursor: 'pointer',
          outline: '2px solid rgba(30, 142, 62, 0.35)',
          outlineOffset: 2,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s ease',
        }}
        title="clickable { } tap target"
      >
        {child}
      </div>
    );
  };

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        <button
          type="button"
          className={`vs-pill-btn ${padBeforeBg && clipBeforeBg ? 'vs-pill-btn--android' : ''}`}
          onClick={() => setOrder(['padding', 'clip', 'background', 'clickable'])}
        >
          Preset: Pad → Clip → Bg (Margin look)
        </button>
        <button
          type="button"
          className={`vs-pill-btn ${!padBeforeBg ? 'vs-pill-btn--warn' : ''}`}
          onClick={() => setOrder(['clip', 'background', 'clickable', 'padding'])}
        >
          Preset: Clip → Bg → Pad (Inner pad)
        </button>
      </div>

      <div className="vs-grid-2">
        <div className="vs-panel vs-panel--android">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Modifier Chain (Outside → In)</span>
            <span className="vs-android-chip">Reorder ↑↓</span>
          </div>

          <div className="vs-mod-list">
            {order.map((key, idx) => (
              <div key={key} className="vs-mod-item">
                <div style={{ minWidth: 0 }}>
                  <div className="vs-android-code" style={{ fontWeight: 700 }}>
                    {idx + 1}. {MOD_META[key].code}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #6b7280)' }}>
                    {MOD_META[key].desc}
                  </div>
                </div>
                <div className="vs-mod-arrows">
                  <button
                    type="button"
                    aria-label={`Move ${key} up`}
                    className="vs-icon-btn"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${key} down`}
                    className="vs-icon-btn"
                    disabled={idx === order.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="vs-panel">
          <div className="vs-panel-head">
            <span className="vs-panel-title">Live Interactive Box (Tap It!)</span>
            <span className="vs-ios-chip">
              {iosLens === 'swiftui' ? 'Same as SwiftUI chain!' : 'Unlike UIKit properties'}
            </span>
          </div>

          <div className="vs-mod-preview-stage">
            {renderNested(0)}
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #6b7280)' }}>
              Dashed = padding · Solid outline = clickable hitbox
            </span>
          </div>

          <div className="vs-caption-strip">
            <Layers size={15} style={{ flexShrink: 0 }} />
            <span>
              {padBeforeBg ? 'Padding acts as outer margin. ' : 'Padding expands green background inside. '}
              {!clipBeforeBg ? 'Bg is square (placed before clip!). ' : 'Corners rounded cleanly. '}
              {clickBeforePad ? 'Tap hitbox includes outer padding!' : 'Tap hitbox sits inside padding.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 13: compose-lazy-window — Viewport Slider & Keying Diff
   ========================================================================== */

interface LazyItem {
  id: number;
  title: string;
}

function ComposeLazyWindowScene({ iosLens }: { iosLens: IOSLens }) {
  const [scrollIndex, setScrollIndex] = useState(12);
  const [useKeys, setUseKeys] = useState(true);
  const [insertedCount, setInsertedCount] = useState(0);
  const [flashMode, setFlashMode] = useState<'none' | 'keyed' | 'unkeyed'>('none');

  const totalItems = 100 + insertedCount;
  const windowSize = 5;

  const visibleItems: LazyItem[] = Array.from({ length: windowSize }, (_, offset) => {
    const pos = scrollIndex + offset;
    const itemId = pos - insertedCount;
    const isNew = pos < insertedCount;
    return {
      id: isNew ? 1000 + (insertedCount - pos) : itemId + 1,
      title: isNew ? `Pinned Breaking #${insertedCount - pos}` : `Message Row #${itemId + 1}`,
    };
  });

  const handleInsertTop = () => {
    setInsertedCount((c) => c + 1);
    setScrollIndex(0);
    setFlashMode(useKeys ? 'keyed' : 'unkeyed');
    window.setTimeout(() => setFlashMode('none'), 1600);
  };

  const windowPercent = (scrollIndex / Math.max(1, totalItems - windowSize)) * 84;

  return (
    <div className="vs-stage">
      <div className="vs-controls-split">
        <div className="vs-controls" style={{ width: 'auto' }}>
          <button
            type="button"
            className={`vs-pill-btn ${useKeys ? 'vs-pill-btn--android' : 'vs-pill-btn--warn'}`}
            onClick={() => setUseKeys((v) => !v)}
          >
            <code className="vs-android-code">key = {'{ it.id }'}</code>: {useKeys ? 'ON' : 'OFF'}
          </button>
          <button type="button" className="vs-pill-btn vs-pill-btn--primary" onClick={handleInsertTop}>
            <Plus size={14} />
            Insert Item at Top
          </button>
        </div>

        <span className="vs-android-chip">5 composed / {totalItems} total</span>
      </div>

      {/* Minimap & Slider */}
      <div className="vs-panel">
        <div className="vs-panel-head">
          <span className="vs-panel-title">
            Viewport Window: Items #{scrollIndex + 1} – #{scrollIndex + windowSize} of {totalItems}
          </span>
          <span className="vs-ios-chip">
            iOS: {iosLens === 'swiftui' ? 'List / LazyVStack(id:)' : 'UITableView / Diffable'}
          </span>
        </div>

        <div
          style={{
            position: 'relative',
            height: 22,
            borderRadius: 8,
            background: 'var(--bg-subtle, #f3f4f6)',
            border: '1px solid var(--border-subtle, #e5e7eb)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: `${windowPercent}%`,
              width: '16%',
              top: 2,
              bottom: 2,
              borderRadius: 6,
              background: 'var(--android-soft, rgba(30, 142, 62, 0.22))',
              border: '2px solid var(--android-accent, #1e8e3e)',
              transition: 'left 0.08s linear',
            }}
          />
        </div>

        <input
          type="range"
          min={0}
          max={totalItems - windowSize}
          value={scrollIndex}
          onChange={(e) => setScrollIndex(Number(e.target.value))}
          className="vs-range"
          aria-label="Scroll LazyColumn viewport"
        />
      </div>

      {/* Active Composition Slots */}
      <div className="vs-panel vs-panel--android">
        <div className="vs-panel-head">
          <span className="vs-panel-title">Active LazyColumn Composition (Only 5 Nodes in RAM)</span>
          {flashMode === 'keyed' && (
            <span className="vs-android-chip">1 composed · 4 shifted cleanly!</span>
          )}
          {flashMode === 'unkeyed' && (
            <span className="vs-warn-chip">All 5 recomposed (index shifted!)</span>
          )}
        </div>

        <div className="vs-slot-strip">
          {visibleItems.map((item, slotIdx) => {
            const isFreshTop = flashMode === 'keyed' && slotIdx === 0;
            const isUnkeyedFlash = flashMode === 'unkeyed';
            return (
              <div
                key={useKeys ? item.id : slotIdx}
                className={`vs-slot-cell ${
                  isFreshTop
                    ? 'vs-slot-cell--updated'
                    : isUnkeyedFlash
                      ? 'vs-slot-cell--warn'
                      : ''
                }`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span className="vs-neutral-chip">Slot {slotIdx}</span>
                  <span className="vs-android-code" style={{ fontWeight: 600 }}>
                    {item.title}
                  </span>
                </div>
                <span
                  className={
                    isFreshTop
                      ? 'vs-android-chip'
                      : isUnkeyedFlash
                        ? 'vs-warn-chip'
                        : 'vs-neutral-chip'
                  }
                >
                  {isFreshTop
                    ? 'New Key'
                    : isUnkeyedFlash
                      ? 'Recomposed!'
                      : `id=${item.id}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCENE 14: compose-scaffold-phones — DUAL MINIATURE PHONE PREVIEW
   ========================================================================== */

function ComposeScaffoldPhonesScene({ iosLens }: { iosLens: IOSLens }) {
  const [topBar, setTopBar] = useState(true);
  const [fab, setFab] = useState(true);
  const [bottomBar, setBottomBar] = useState(true);
  const [snackbar, setSnackbar] = useState(false);

  const topInsetDp = topBar ? 44 : 0;
  const bottomInsetDp = bottomBar ? 48 : 0;

  return (
    <div className="vs-stage">
      <div className="vs-controls">
        {(
          [
            ['TopBar', topBar, () => setTopBar((v) => !v)],
            ['FAB', fab, () => setFab((v) => !v)],
            ['BottomBar', bottomBar, () => setBottomBar((v) => !v)],
            ['Snackbar', snackbar, () => setSnackbar((v) => !v)],
          ] as const
        ).map(([label, on, toggle]) => (
          <button
            key={label}
            type="button"
            className={`vs-pill-btn ${on ? 'vs-pill-btn--android' : ''}`}
            onClick={toggle}
          >
            {label}: {on ? 'ON' : 'OFF'}
          </button>
        ))}
      </div>

      <div className="vs-dual-phones">
        {/* iOS Frame */}
        <PhoneFrame
          variant="ios"
          label="iPhone"
          apiTag={iosLens === 'swiftui' ? 'NavigationStack + TabView' : 'UINav + UITabBar'}
        >
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 6, position: 'relative' }}>
            {topBar && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderRadius: 9,
                  background: 'var(--bg-surface, #ffffff)',
                  border: '1px solid var(--border-subtle, #e5e7eb)',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                }}
              >
                <span>Inbox</span>
                {fab && (
                  <span className="vs-ios-chip" style={{ padding: '2px 7px' }}>
                    + Toolbar
                  </span>
                )}
              </div>
            )}

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="vs-phone-card">Design Review · 10:30 AM</div>
              <div className="vs-phone-card">Compose Migration Plan</div>
              {!topBar && fab && (
                <div className="vs-phone-banner vs-phone-banner--ios">
                  iOS has no native FAB — primary + goes in top bar
                </div>
              )}
            </div>

            {snackbar && (
              <div
                style={{
                  padding: '6px 9px',
                  borderRadius: 10,
                  background: 'var(--text-primary, #111827)',
                  color: 'var(--bg-surface, #ffffff)',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  textAlign: 'center',
                  animation: 'vs-pop-in 0.2s ease',
                }}
              >
                Custom overlay toast
              </div>
            )}

            {bottomBar && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  padding: '6px 4px',
                  borderRadius: 10,
                  background: 'var(--bg-surface, #ffffff)',
                  border: '1px solid var(--border-subtle, #e5e7eb)',
                  color: 'var(--ios-accent, #0071e3)',
                }}
              >
                <Home size={14} />
                <User size={14} style={{ opacity: 0.45 }} />
                <Settings size={14} style={{ opacity: 0.45 }} />
              </div>
            )}
          </div>
        </PhoneFrame>

        {/* Android Material 3 Scaffold Frame */}
        <PhoneFrame variant="android" label="Android Pixel" apiTag="M3 Scaffold">
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 6, position: 'relative' }}>
            {topBar && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 9px',
                  borderRadius: 9,
                  background: 'var(--android-soft, rgba(30, 142, 62, 0.12))',
                  color: 'var(--android-accent, #1e8e3e)',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                }}
              >
                <span>TopAppBar</span>
                <span className="vs-android-code" style={{ fontSize: '0.64rem' }}>
                  44dp
                </span>
              </div>
            )}

            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                padding: '4px 2px',
                position: 'relative',
              }}
            >
              <div className="vs-phone-banner vs-phone-banner--safe">
                innerPadding: top {topInsetDp}dp · bottom {bottomInsetDp}dp
              </div>
              <div className="vs-phone-card">Design Review · 10:30 AM</div>
              <div className="vs-phone-card">Compose Migration Plan</div>

              {fab && (
                <button
                  type="button"
                  onClick={() => setSnackbar((s) => !s)}
                  aria-label="Floating Action Button"
                  style={{
                    position: 'absolute',
                    right: 4,
                    bottom: snackbar ? 34 : 4,
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    border: 'none',
                    background: 'var(--android-accent, #1e8e3e)',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(30, 142, 62, 0.35)',
                    cursor: 'pointer',
                    transition: 'bottom 0.22s ease',
                  }}
                >
                  <Plus size={17} />
                </button>
              )}

              {snackbar && (
                <div
                  style={{
                    marginTop: 'auto',
                    padding: '6px 9px',
                    borderRadius: 9,
                    background: '#1f2937',
                    color: '#ffffff',
                    fontSize: '0.68rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    animation: 'vs-pop-in 0.2s ease',
                  }}
                >
                  <span>Message archived</span>
                  <span style={{ color: '#3ddc84', fontWeight: 700 }}>UNDO</span>
                </div>
              )}
            </div>

            {bottomBar && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  padding: '6px 4px',
                  borderRadius: 10,
                  background: 'var(--bg-surface, #ffffff)',
                  border: '1px solid var(--border-subtle, #e5e7eb)',
                  color: 'var(--android-accent, #1e8e3e)',
                }}
              >
                <Home size={14} />
                <User size={14} style={{ opacity: 0.45 }} />
                <Settings size={14} style={{ opacity: 0.45 }} />
              </div>
            )}
          </div>
        </PhoneFrame>
      </div>
    </div>
  );
}

/* ==========================================================================
   Public Dispatcher Export
   ========================================================================== */

export function renderSceneGroupA(
  sceneId: VisualSceneId,
  iosLens: IOSLens
): React.ReactNode | null {
  switch (sceneId) {
    // Deck 1 — Kotlin for Swift Devs
    case 'kotlin-value-vs-ref':
      return <KotlinValueVsRefScene iosLens={iosLens} />;
    case 'kotlin-sealed-branches':
      return <KotlinSealedBranchesScene iosLens={iosLens} />;
    case 'kotlin-null-scope':
      return <KotlinNullScopeScene iosLens={iosLens} />;
    case 'kotlin-arc-vs-gc':
      return <KotlinArcVsGcScene iosLens={iosLens} />;

    // Deck 2 — Lifecycle & Process Death
    case 'lifecycle-rotation-phones':
      return <LifecycleRotationPhonesScene iosLens={iosLens} />;
    case 'lifecycle-timeline':
      return <LifecycleTimelineScene iosLens={iosLens} />;
    case 'lifecycle-survival-vault':
      return <LifecycleSurvivalVaultScene iosLens={iosLens} />;
    case 'lifecycle-process-death':
      return <LifecycleProcessDeathScene iosLens={iosLens} />;
    case 'lifecycle-compose-effects':
      return <LifecycleComposeEffectsScene iosLens={iosLens} />;

    // Deck 3 — Jetpack Compose UI
    case 'compose-slot-table':
      return <ComposeSlotTableScene iosLens={iosLens} />;
    case 'compose-stacks-phones':
      return <ComposeStacksPhonesScene iosLens={iosLens} />;
    case 'compose-modifier-order':
      return <ComposeModifierOrderScene iosLens={iosLens} />;
    case 'compose-lazy-window':
      return <ComposeLazyWindowScene iosLens={iosLens} />;
    case 'compose-scaffold-phones':
      return <ComposeScaffoldPhonesScene iosLens={iosLens} />;

    default:
      return null;
  }
}
