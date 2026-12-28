import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Code2, Copy } from 'lucide-react';
import type { AndroidToolkit, IOSLens, MicroCode } from '../types';
import { tokenizeCode, type CodeLanguage } from '../utils/codeHighlight';

interface CodePaneProps {
  code: string;
  language: CodeLanguage;
  ideLabel: string;
  filename?: string;
}

export const CodePane: React.FC<CodePaneProps> = ({
  code,
  language,
  ideLabel,
  filename,
}) => {
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(() => tokenizeCode(code.trim(), language), [code, language]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code.trim()).then(
        () => setCopied(true),
        () => setCopied(false)
      );
    }
  };

  return (
    <div className={`code-pane code-pane--${language}`}>
      <div className="code-pane-header">
        <div className="code-pane-meta">
          <span
            className={`code-pane-dot code-pane-dot--${language}`}
            aria-hidden="true"
          />
          <span className="code-pane-ide">{ideLabel}</span>
          {filename ? (
            <span className="code-pane-file" title={filename}>
              {filename}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className="code-copy-btn"
          onClick={handleCopy}
          aria-label={`Copy ${language === 'swift' ? 'Swift' : 'Kotlin'} snippet`}
        >
          {copied ? (
            <>
              <Check size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={13} strokeWidth={2} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="code-scroll">
        <code className={`code-block code-block--${language}`}>
          {tokens.map((tok, i) =>
            tok.kind === 'plain' ? (
              <React.Fragment key={i}>{tok.text}</React.Fragment>
            ) : (
              <span key={i} className={`tok-${language}-${tok.kind}`}>
                {tok.text}
              </span>
            )
          )}
        </code>
      </pre>
    </div>
  );
};

interface CodeDrawerProps {
  code: MicroCode;
  iosLens: IOSLens;
  resetKey: string;
  compact?: boolean;
}

export const CodeDrawer: React.FC<CodeDrawerProps> = ({
  code,
  iosLens,
  resetKey,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [androidToolkit, setAndroidToolkit] = useState<AndroidToolkit>('compose');
  const [mobileTab, setMobileTab] = useState<'swift' | 'kotlin'>('swift');

  useEffect(() => {
    setOpen(false);
    setAndroidToolkit('compose');
    setMobileTab('swift');
  }, [resetKey]);

  const hasViews = Boolean(code.views && code.views.trim().length > 0);
  const effectiveToolkit: AndroidToolkit = hasViews ? androidToolkit : 'compose';

  const swiftCode =
    iosLens === 'uikit' && code.uiKit && code.uiKit.trim().length > 0
      ? code.uiKit
      : code.swiftUI;

  const kotlinCode =
    effectiveToolkit === 'views' && code.views ? code.views : code.compose;

  const swiftFilename =
    iosLens === 'uikit'
      ? code.iosFilename?.uikit ?? code.iosFilename?.swiftui
      : code.iosFilename?.swiftui;

  const androidFilename =
    effectiveToolkit === 'views'
      ? code.androidFilename?.views ?? code.androidFilename?.compose
      : code.androidFilename?.compose;

  const androidIdeLabel =
    effectiveToolkit === 'views' && kotlinCode.trimStart().startsWith('<')
      ? 'XML · Android Studio'
      : 'Kotlin · Android Studio';

  return (
    <section
      className={`code-drawer${open ? ' is-open' : ''}${compact ? ' is-compact' : ''}`}
      aria-label="Swift and Kotlin code comparison"
    >
      <button
        type="button"
        className="code-drawer-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <span className="code-drawer-trigger-left">
          <Code2 size={16} strokeWidth={2} aria-hidden="true" />
          <span className="code-drawer-trigger-label">
            {open ? 'Hide Swift ↔ Kotlin' : 'Show Swift ↔ Kotlin'}
          </span>
        </span>
        <span className="code-drawer-trigger-right">
          <span className="drawer-ide-pill drawer-ide-pill--swift">Xcode</span>
          <span className="drawer-ide-pill drawer-ide-pill--kotlin">Studio</span>
          <ChevronDown
            size={16}
            strokeWidth={2}
            className={`code-drawer-chevron${open ? ' is-rotated' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open ? (
        <div className="code-drawer-body">
          {(code.tokenPairs?.length || hasViews) ? (
            <div className="code-drawer-toolbar">
              {code.tokenPairs && code.tokenPairs.length > 0 ? (
                <div className="token-pairs-row" aria-label="API token equivalents">
                  {code.tokenPairs.map((pair, idx) => {
                    const iosText =
                      iosLens === 'uikit' && pair.iosUIKit
                        ? pair.iosUIKit
                        : pair.ios;
                    return (
                      <span key={idx} className="token-pair-chip">
                        <code className="api-code api-code--ios">{iosText}</code>
                        <span className="token-pair-arrow" aria-hidden="true">
                          →
                        </span>
                        <code className="api-code api-code--android">
                          {pair.android}
                        </code>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <div />
              )}

              {hasViews ? (
                <div
                  className="segmented-mini"
                  role="radiogroup"
                  aria-label="Android UI toolkit"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={effectiveToolkit === 'compose'}
                    className={`segmented-mini-btn${
                      effectiveToolkit === 'compose' ? ' is-active' : ''
                    }`}
                    onClick={() => setAndroidToolkit('compose')}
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
                    onClick={() => setAndroidToolkit('views')}
                  >
                    Views
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div
            className="mobile-lang-switcher"
            role="tablist"
            aria-label="Code language view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'swift'}
              className={`mobile-lang-btn mobile-lang-btn--swift${
                mobileTab === 'swift' ? ' is-active' : ''
              }`}
              onClick={() => setMobileTab('swift')}
            >
              Swift · Xcode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'kotlin'}
              className={`mobile-lang-btn mobile-lang-btn--kotlin${
                mobileTab === 'kotlin' ? ' is-active' : ''
              }`}
              onClick={() => setMobileTab('kotlin')}
            >
              {effectiveToolkit === 'views' && kotlinCode.trimStart().startsWith('<')
                ? 'XML · Studio'
                : 'Kotlin · Studio'}
            </button>
          </div>

          <div className={`code-panes-grid active-mobile-${mobileTab}`}>
            <div className="code-pane-slot code-pane-slot--swift">
              <CodePane
                code={swiftCode}
                language="swift"
                ideLabel="Swift · Xcode"
                filename={swiftFilename}
              />
            </div>
            <div className="code-pane-slot code-pane-slot--kotlin">
              <CodePane
                code={kotlinCode}
                language="kotlin"
                ideLabel={androidIdeLabel}
                filename={androidFilename}
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};
