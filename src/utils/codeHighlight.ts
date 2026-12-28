export type CodeLanguage = 'swift' | 'kotlin';

export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'attribute'
  | 'type'
  | 'string'
  | 'comment'
  | 'number'
  | 'func'
  | 'xml-tag'
  | 'xml-attr';

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const SWIFT_KEYWORDS = new Set([
  'actor', 'any', 'as', 'associatedtype', 'async', 'await', 'break', 'case',
  'catch', 'class', 'continue', 'default', 'defer', 'deinit', 'do', 'else',
  'enum', 'extension', 'fallthrough', 'false', 'fileprivate', 'final', 'for',
  'func', 'get', 'guard', 'if', 'import', 'in', 'indirect', 'infix', 'init',
  'inout', 'internal', 'is', 'isolated', 'lazy', 'let', 'mutating', 'nil',
  'nonisolated', 'nonmutating', 'open', 'operator', 'optional', 'override',
  'package', 'postfix', 'prefix', 'private', 'protocol', 'public', 'repeat',
  'required', 'rethrows', 'return', 'self', 'Self', 'sending', 'set', 'some',
  'static', 'struct', 'subscript', 'super', 'switch', 'throw', 'throws',
  'true', 'try', 'typealias', 'unowned', 'var', 'weak', 'where', 'while',
]);

const KOTLIN_KEYWORDS = new Set([
  'abstract', 'actual', 'annotation', 'as', 'break', 'by', 'catch', 'class',
  'companion', 'const', 'constructor', 'continue', 'crossinline', 'data', 'do',
  'else', 'enum', 'expect', 'external', 'false', 'final', 'finally', 'for',
  'fun', 'get', 'if', 'import', 'in', 'infix', 'init', 'inline', 'inner',
  'interface', 'internal', 'is', 'it', 'lateinit', 'noinline', 'null',
  'object', 'open', 'operator', 'out', 'override', 'package', 'private',
  'protected', 'public', 'reified', 'return', 'sealed', 'set', 'super',
  'suspend', 'tailrec', 'this', 'throw', 'true', 'try', 'typealias', 'val',
  'value', 'var', 'vararg', 'when', 'where', 'while',
]);

const isIdentStart = (ch: string) => /[A-Za-z_]/.test(ch);
const isIdentChar = (ch: string) => /[A-Za-z0-9_]/.test(ch);
const isDigit = (ch: string) => /[0-9]/.test(ch);

function isXmlSnippet(code: string): boolean {
  const trimmed = code.trimStart();
  return trimmed.startsWith('<') && (trimmed.includes('android:') || trimmed.includes('app:') || trimmed.includes('</') || trimmed.includes('/>'));
}

function tokenizeXml(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    if (code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4);
      const stop = end === -1 ? len : end + 3;
      tokens.push({ kind: 'comment', text: code.slice(i, stop) });
      i = stop;
      continue;
    }

    if (code[i] === '"') {
      let j = i + 1;
      while (j < len && code[j] !== '"') {
        if (code[j] === '\\' && j + 1 < len) j += 2;
        else j += 1;
      }
      if (j < len) j += 1;
      tokens.push({ kind: 'string', text: code.slice(i, j) });
      i = j;
      continue;
    }

    if (code[i] === '<') {
      let j = i + 1;
      if (code[j] === '/') j += 1;
      while (j < len && /[A-Za-z0-9_.:-]/.test(code[j])) j += 1;
      tokens.push({ kind: 'xml-tag', text: code.slice(i, j) });
      i = j;
      continue;
    }

    if (code.startsWith('/>', i) || code[i] === '>') {
      const step = code.startsWith('/>', i) ? 2 : 1;
      tokens.push({ kind: 'xml-tag', text: code.slice(i, i + step) });
      i += step;
      continue;
    }

    if (isIdentStart(code[i])) {
      let j = i + 1;
      while (j < len && /[A-Za-z0-9_:-]/.test(code[j])) j += 1;
      const word = code.slice(i, j);
      if (code[j] === '=') {
        tokens.push({ kind: 'xml-attr', text: word });
      } else {
        tokens.push({ kind: 'plain', text: word });
      }
      i = j;
      continue;
    }

    tokens.push({ kind: 'plain', text: code[i] });
    i += 1;
  }

  return mergeAdjacentPlain(tokens);
}

function mergeAdjacentPlain(tokens: CodeToken[]): CodeToken[] {
  const out: CodeToken[] = [];
  for (const tok of tokens) {
    const prev = out[out.length - 1];
    if (prev && prev.kind === tok.kind) {
      prev.text += tok.text;
    } else {
      out.push({ ...tok });
    }
  }
  return out;
}

export function tokenizeCode(code: string, lang: CodeLanguage): CodeToken[] {
  if (lang === 'kotlin' && isXmlSnippet(code)) {
    return tokenizeXml(code);
  }

  const keywords = lang === 'swift' ? SWIFT_KEYWORDS : KOTLIN_KEYWORDS;
  const tokens: CodeToken[] = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1] ?? '';

    // Line comment
    if (ch === '/' && next === '/') {
      const nl = code.indexOf('\n', i);
      const stop = nl === -1 ? len : nl;
      tokens.push({ kind: 'comment', text: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? len : end + 2;
      tokens.push({ kind: 'comment', text: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // Triple-quoted string
    if (code.startsWith('"""', i)) {
      const end = code.indexOf('"""', i + 3);
      const stop = end === -1 ? len : end + 3;
      tokens.push({ kind: 'string', text: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // Double-quoted string
    if (ch === '"') {
      let j = i + 1;
      while (j < len && code[j] !== '"' && code[j] !== '\n') {
        if (code[j] === '\\' && j + 1 < len) j += 2;
        else j += 1;
      }
      if (j < len && code[j] === '"') j += 1;
      tokens.push({ kind: 'string', text: code.slice(i, j) });
      i = j;
      continue;
    }

    // Single-quoted char literal in Kotlin
    if (lang === 'kotlin' && ch === "'") {
      let j = i + 1;
      while (j < len && code[j] !== "'" && code[j] !== '\n') {
        if (code[j] === '\\' && j + 1 < len) j += 2;
        else j += 1;
      }
      if (j < len && code[j] === "'") j += 1;
      tokens.push({ kind: 'string', text: code.slice(i, j) });
      i = j;
      continue;
    }

    // Attributes / Annotations (@State, @Composable, @MainActor, @file:...)
    if (ch === '@' && isIdentStart(next)) {
      let j = i + 1;
      while (j < len && (isIdentChar(code[j]) || code[j] === ':')) j += 1;
      tokens.push({ kind: 'attribute', text: code.slice(i, j) });
      i = j;
      continue;
    }

    // Swift #macro / #Preview
    if (lang === 'swift' && ch === '#' && isIdentStart(next)) {
      let j = i + 1;
      while (j < len && isIdentChar(code[j])) j += 1;
      tokens.push({ kind: 'attribute', text: code.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (isDigit(ch)) {
      let j = i + 1;
      while (j < len && /[0-9a-fA-FxX._LuUfF]/.test(code[j])) {
        if (code[j] === '.' && !isDigit(code[j + 1] ?? '')) break;
        j += 1;
      }
      tokens.push({ kind: 'number', text: code.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers, keywords, types, function calls
    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < len && isIdentChar(code[j])) j += 1;
      const word = code.slice(i, j);

      // Look ahead past optional whitespace for '(' or '<...>('
      let k = j;
      while (k < len && (code[k] === ' ' || code[k] === '\t')) k += 1;
      const followedByCall = code[k] === '(';

      if (keywords.has(word)) {
        tokens.push({ kind: 'keyword', text: word });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ kind: 'type', text: word });
      } else if (followedByCall) {
        tokens.push({ kind: 'func', text: word });
      } else {
        tokens.push({ kind: 'plain', text: word });
      }
      i = j;
      continue;
    }

    tokens.push({ kind: 'plain', text: ch });
    i += 1;
  }

  return mergeAdjacentPlain(tokens);
}

/**
 * Classifies inline backtick code tokens in captions as Swift/iOS vs Kotlin/Android
 * so inline code pills use SF Mono for iOS APIs and JetBrains Mono for Android APIs.
 */
const IOS_CODE_HINTS = [
  'struct', 'let ', 'guard ', 'enum ', 'weak ', 'ARC', 'UIKit', 'SwiftUI',
  'UIViewController', 'UIStackView', 'UICollectionView', 'UINavigationController',
  'UISheetPresentationController', 'UIHostingController', 'UIViewRepresentable',
  'NSLayoutConstraint', 'UITabBarController', 'NavigationStack', 'VStack', 'HStack',
  'ZStack', 'LazyVStack', 'TaskGroup', 'AsyncSequence', 'Combine', 'XCTest',
  'XCUITest', 'SwiftPM', '@State', '@Binding', '@Observable', '@MainActor',
  '@SceneStorage', '@ViewBuilder', 'viewDidLoad', 'viewWillAppear', 'viewWillDisappear',
  '.onAppear', '.onDisappear', '.task', '.sheet', '$', 'accessibilityIdentifier',
  'async/await', 'deinit',
];

const ANDROID_CODE_HINTS = [
  'data class', 'val ', 'var ', 'sealed ', 'when', '?.', '?:', '.let', '.apply',
  'ART', 'Activity', 'Fragment', 'ViewModel', 'SavedStateHandle', 'StateFlow',
  'Flow', 'SharedFlow', 'Bundle', 'Intent', 'Compose', '@Composable', '@Inject',
  '@Binds', '@Provides', '@Singleton', '@HiltViewModel', '@Serializable',
  '@ActivityRetainedScoped', '@ViewModelScoped', 'remember', 'rememberSaveable',
  'DisposableEffect', 'LaunchedEffect', 'LifecycleStartEffect', 'Column', 'Row',
  'Box', 'LazyColumn', 'Scaffold', 'Modifier', 'ImmutableList', 'suspend',
  'Dispatchers', 'SupervisorJob', 'coroutineScope', 'collectAsStateWithLifecycle',
  'NavHost', 'BackHandler', 'ModalBottomSheet', 'navDeepLink', 'assetlinks.json',
  'ConstraintLayout', '0dp', 'viewLifecycleOwner', '_binding', 'RecyclerView',
  'DiffUtil', 'ListAdapter', 'ComposeView', 'AndroidView', 'Gradle',
  'build.gradle.kts', 'libs.versions.toml', 'runTest', 'StandardTestDispatcher',
  'Turbine', 'createComposeRule', 'testTag', 'onCreate', 'onStart', 'onResume',
  'onPause', 'onStop', 'onDestroy', 'onDispose', 'padding', 'background', '.copy()',
];

export type InlineCodePlatform = 'ios' | 'android' | 'neutral';

export function detectInlinePlatform(snippet: string): InlineCodePlatform {
  const s = snippet.trim();
  for (const hint of IOS_CODE_HINTS) {
    if (s.includes(hint)) return 'ios';
  }
  for (const hint of ANDROID_CODE_HINTS) {
    if (s.includes(hint)) return 'android';
  }
  return 'neutral';
}

export interface InlineSegment {
  type: 'text' | 'code';
  value: string;
  platform?: InlineCodePlatform;
}

export function parseInlineCode(text: string): InlineSegment[] {
  const parts = text.split(/(`[^`]+`)/g);
  const result: InlineSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const code = part.slice(1, -1);
      result.push({
        type: 'code',
        value: code,
        platform: detectInlinePlatform(code),
      });
    } else {
      result.push({ type: 'text', value: part });
    }
  }
  return result;
}
