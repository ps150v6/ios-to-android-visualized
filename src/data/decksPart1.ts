import type { VisualDeck } from '../types';

export const DECKS_PART_1: VisualDeck[] = [
  {
    id: 'kotlin',
    number: 1,
    title: 'Kotlin for Swift Devs',
    shortTitle: 'Kotlin',
    tagline: 'Reference classes, sealed states, null pipelines, and tracing GC.',
    track: 'compose',
    accentHint: 'blue-green',
    iconName: 'Braces',
    cards: [
      {
        id: 'kotlin-value-vs-ref',
        deckId: 'kotlin',
        index: 1,
        eyebrow: 'Deck 1 · Memory Semantics',
        title: 'Value Copy vs. Heap Reference',
        caption:
          'Swift `struct` copies on assignment. Kotlin `data class` lives on the heap, so `val b = a` shares the same object until you call `.copy()`.',
        iosTag: { swiftui: 'struct + let', uikit: 'struct + let' },
        androidTag: { compose: 'data class + .copy()' },
        gotchaOneLiner:
          'Kotlin `val` freezes the reference, not the object inside—always use `val` fields and `.copy()` for state.',
        sceneId: 'kotlin-value-vs-ref',
        code: {
          iosFilename: { swiftui: 'Profile.swift' },
          androidFilename: { compose: 'Profile.kt' },
          swiftUI: `struct Profile {
    var name: String
}

var a = Profile(name: "Alex")
var b = a        // Independent value copy
b.name = "Sam"   // a.name is still "Alex"`,
          compose: `data class Profile(val name: String)

val a = Profile(name = "Alex")
val ref = a                     // Same heap object
val b = a.copy(name = "Sam")    // New immutable copy`,
          tokenPairs: [
            { ios: 'struct', android: 'data class' },
            { ios: 'let (deep)', android: 'val (ref only)' },
            { ios: 'copy-on-assign', android: '.copy(...)' },
          ],
        },
      },
      {
        id: 'kotlin-sealed-branches',
        deckId: 'kotlin',
        index: 2,
        eyebrow: 'Deck 1 · Sum Types',
        title: 'Sealed States & Exhaustive Branching',
        caption:
          'Swift `enum` cases with associated values map to Kotlin `sealed interface` hierarchies. Expression `when` enforces compile-time exhaustiveness with smart casts.',
        iosTag: { swiftui: 'enum + switch', uikit: 'enum + switch' },
        androidTag: { compose: 'sealed interface + when' },
        gotchaOneLiner:
          'Only expression `when` forces exhaustiveness—standalone `when` statements silently skip new subtypes.',
        sceneId: 'kotlin-sealed-branches',
        code: {
          iosFilename: { swiftui: 'FeedState.swift' },
          androidFilename: { compose: 'FeedState.kt' },
          swiftUI: `enum FeedState {
    case loading
    case success([Item])
    case error(String)
}
switch state {
case .loading: showSpinner()
case .success(let items): render(items)
case .error(let msg): showError(msg)
}`,
          compose: `sealed interface FeedState {
    data object Loading : FeedState
    data class Success(val items: List<Item>) : FeedState
    data class Error(val msg: String) : FeedState
}
val label = when (state) {
    FeedState.Loading -> "Loading"
    is FeedState.Success -> "\${state.items.size} items"
    is FeedState.Error -> state.msg
}`,
          tokenPairs: [
            { ios: 'enum case', android: 'sealed interface' },
            { ios: 'switch', android: 'when (expr)' },
            { ios: 'case .loading', android: 'data object Loading' },
          ],
        },
      },
      {
        id: 'kotlin-null-scope',
        deckId: 'kotlin',
        index: 3,
        eyebrow: 'Deck 1 · Null Safety',
        title: 'Nullability & Scope Pipelines',
        caption:
          'Instead of `guard let`, Kotlin chains `?.` safe calls, `.let` transforms, and the `?:` Elvis operator—which can also `return` early.',
        iosTag: { swiftui: 'guard let / ??', uikit: 'guard let / ??' },
        androidTag: { compose: '?. / .let / ?:' },
        gotchaOneLiner:
          'Avoid `!!` in Kotlin just like `!` in Swift—prefer `?: return` for clean early exits.',
        sceneId: 'kotlin-null-scope',
        code: {
          iosFilename: { swiftui: 'Greeting.swift' },
          androidFilename: { compose: 'Greeting.kt' },
          swiftUI: `func greet(_ user: User?) -> String {
    guard let name = user?.name else {
        return "Guest"
    }
    return "Hi, \\(name.uppercased())"
}`,
          compose: `fun greet(user: User?): String {
    val name = user?.name ?: return "Guest"
    return name.uppercase().let { "Hi, $it" }
}

// One-liner pipeline:
val label = user?.name?.uppercase() ?: "Guest"`,
          tokenPairs: [
            { ios: 'guard let x else { return }', android: 'val x = y ?: return' },
            { ios: '?? fallback', android: '?: fallback' },
            { ios: 'if let x', android: 'x?.let { ... }' },
          ],
        },
      },
      {
        id: 'kotlin-arc-vs-gc',
        deckId: 'kotlin',
        index: 4,
        eyebrow: 'Deck 1 · Memory Model',
        title: 'ARC Retain Cycles vs. Tracing GC',
        caption:
          'ART collects unreachable object cycles automatically—no `[weak self]` dance. Android leaks happen when a GC root like a singleton holds an `Activity` or `View`.',
        captionUIKit:
          'Unlike UIKit delegates needing `weak var` and `[weak self]`, ART sweeps reference cycles automatically. Real leaks come from singletons retaining an `Activity`.',
        iosTag: { swiftui: 'ARC + weak', uikit: 'ARC + [weak self]' },
        androidTag: { compose: 'ART Tracing GC', views: 'applicationContext' },
        gotchaOneLiner:
          'Never store an `Activity` `Context` in a singleton or `ViewModel`—always pass `applicationContext`.',
        sceneId: 'kotlin-arc-vs-gc',
        code: {
          iosFilename: { swiftui: 'Loader.swift', uikit: 'ProfileVC.swift' },
          androidFilename: { compose: 'Analytics.kt', views: 'LeakyCache.kt' },
          swiftUI: `final class Loader {
    var onDone: (() -> Void)?
    func start() {
        fetch { [weak self] in
            self?.finish()
        }
    }
}`,
          uiKit: `final class ProfileVC: UIViewController {
    weak var delegate: ProfileDelegate?
    func load() {
        api.fetch { [weak self] in
            self?.render()
        }
    }
}`,
          compose: `// Cycles are collected; GC roots still leak!
class ImageCache(
    private val appContext: Context // Use applicationContext
) {
    // Safe: never retains a destroyed Activity
    val dir get() = appContext.cacheDir
}`,
          views: `// LEAK: singleton holds Activity Context
object BadTracker {
    var activity: Activity? = null // Leaks entire View tree!
}
// FIX: pass context.applicationContext`,
          tokenPairs: [
            { ios: 'ARC', iosUIKit: '[weak self]', android: 'ART Tracing GC' },
            { ios: 'Retain cycle', android: 'GC Root → Activity' },
            { ios: 'weak var', android: 'applicationContext' },
          ],
        },
      },
    ],
  },
  {
    id: 'lifecycle',
    number: 2,
    title: 'Lifecycle & Process Death',
    shortTitle: 'Lifecycle',
    tagline: 'Rotation destruction, survival vaults, and OS cold restoration.',
    track: 'compose',
    accentHint: 'amber',
    iconName: 'RotateCw',
    cards: [
      {
        id: 'lifecycle-rotation-phones',
        deckId: 'lifecycle',
        index: 1,
        eyebrow: 'Deck 2 · The Rotation Shock',
        title: 'Rotation Destroys the Activity',
        caption:
          'On iOS, rotating a phone only updates traits and bounds. On Android, rotation destroys and recreates the `Activity`, wiping plain `remember` UI state.',
        captionUIKit:
          'UIKit keeps your `UIViewController` alive and calls `viewWillTransition`. Android tears down the entire `Activity` unless state lives in `ViewModel` or `rememberSaveable`.',
        iosTag: { swiftui: 'View survives', uikit: 'UIViewController survives' },
        androidTag: { compose: 'Activity recreates', views: 'onDestroy → onCreate' },
        gotchaOneLiner:
          'Plain `remember { mutableStateOf("") }` resets to empty on rotation—use `rememberSaveable` or `ViewModel`.',
        sceneId: 'lifecycle-rotation-phones',
        code: {
          iosFilename: { swiftui: 'SearchView.swift', uikit: 'SearchVC.swift' },
          androidFilename: { compose: 'SearchScreen.kt', views: 'SearchActivity.kt' },
          swiftUI: `struct SearchView: View {
    // Survives rotation automatically
    @State private var query = ""
    var body: some View {
        TextField("Search", text: $query)
    }
}`,
          uiKit: `final class SearchVC: UIViewController {
    // VC instance & textField survive rotation
    override func viewWillTransition(
        to size: CGSize,
        with coordinator: UIViewControllerTransitionCoordinator
    ) { super.viewWillTransition(to: size, with: coordinator) }
}`,
          compose: `@Composable
fun SearchScreen() {
    // Wiped on rotation:  remember { mutableStateOf("") }
    // Survives rotation:
    var query by rememberSaveable { mutableStateOf("") }
    OutlinedTextField(query, onValueChange = { query = it })
}`,
          views: `override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    outState.putString("query", binding.input.text.toString())
}
// Restored in onCreate(savedInstanceState)`,
          tokenPairs: [
            { ios: '@State survives', iosUIKit: 'VC survives', android: 'Activity recreates' },
            { ios: 'Trait change', android: 'Config change' },
            { ios: '@State', android: 'rememberSaveable' },
          ],
        },
      },
      {
        id: 'lifecycle-timeline',
        deckId: 'lifecycle',
        index: 2,
        eyebrow: 'Deck 2 · Lifecycle Callbacks',
        title: 'Synchronized Lifecycle Hooks',
        caption:
          'Android separates visibility (`onStart`/`onStop`) from foreground focus (`onResume`/`onPause`). A translucent dialog pauses an Activity without stopping it.',
        captionUIKit:
          'Map `viewDidLoad` to `onCreate`, `viewWillAppear` to `onStart`, and `viewDidAppear` to `onResume`. Always release heavy streams in `onStop`, not `onDestroy`.',
        iosTag: { swiftui: '.onAppear / scenePhase', uikit: 'viewWillAppear / Disappear' },
        androidTag: { compose: 'Lifecycle.State', views: 'onStart / onResume / onStop' },
        gotchaOneLiner:
          '`onDestroy` is not guaranteed when the OS kills a background app—save work by `onStop`.',
        sceneId: 'lifecycle-timeline',
        code: {
          iosFilename: { swiftui: 'PlayerView.swift', uikit: 'PlayerVC.swift' },
          androidFilename: { compose: 'PlayerScreen.kt', views: 'PlayerActivity.kt' },
          swiftUI: `struct PlayerView: View {
    @Environment(\\.scenePhase) var phase
    var body: some View {
        VideoCanvas()
            .onChange(of: phase) { _, next in
                if next != .active { pauseVideo() }
            }
    }
}`,
          uiKit: `override func viewDidLoad() { super.viewDidLoad() }
override func viewWillAppear(_ animated: Bool) { startFeed() }
override func viewDidAppear(_ animated: Bool) { resumeVideo() }
override func viewWillDisappear(_ animated: Bool) { pauseVideo() }`,
          compose: `LifecycleStartEffect(Unit) {
    player.play()
    onStopOrDispose {
        player.pause()
    }
}`,
          views: `override fun onStart() { super.onStart(); connectFeed() }
override fun onResume() { super.onResume(); player.play() }
override fun onPause() { player.pause(); super.onPause() }
override fun onStop() { disconnectFeed(); super.onStop() }`,
          tokenPairs: [
            { ios: '.onAppear', iosUIKit: 'viewWillAppear', android: 'onStart / STARTED' },
            { ios: 'scenePhase == .active', iosUIKit: 'viewDidAppear', android: 'onResume / RESUMED' },
            { ios: '.onDisappear', iosUIKit: 'viewDidDisappear', android: 'onStop / STOPPED' },
          ],
        },
      },
      {
        id: 'lifecycle-survival-vault',
        deckId: 'lifecycle',
        index: 3,
        eyebrow: 'Deck 2 · State Durability',
        title: 'The Three State Survival Vaults',
        caption:
          'Choose your vault by blast radius: `remember` dies on rotation, `ViewModel` survives rotation, and `SavedStateHandle` or `rememberSaveable` survives OS process death.',
        iosTag: { swiftui: '@State / @SceneStorage', uikit: 'VC / ViewModel / UserActivity' },
        androidTag: { compose: 'remember / ViewModel / SavedStateHandle' },
        gotchaOneLiner:
          '`ViewModel` survives rotation in memory, NOT background OS process death—pair it with `SavedStateHandle`.',
        sceneId: 'lifecycle-survival-vault',
        code: {
          iosFilename: { swiftui: 'VaultExample.swift' },
          androidFilename: { compose: 'CheckoutViewModel.kt' },
          swiftUI: `struct CheckoutView: View {
    @State private var isOpen = false        // Ephemeral
    @State private var vm = CheckoutVM()     // Screen state
    @SceneStorage("coupon") var coupon = ""  // Process restore
    var body: some View { EmptyView() }
}`,
          compose: `class CheckoutViewModel(
    private val savedState: SavedStateHandle
) : ViewModel() {
    // Survives rotation + OS process death:
    val coupon = savedState.getStateFlow("coupon", "")
    // Survives rotation only (in-memory):
    val cart = MutableStateFlow(emptyList<Item>())
}`,
          tokenPairs: [
            { ios: '@State (ephemeral)', android: 'remember { }' },
            { ios: '@Observable VM', android: 'ViewModel' },
            { ios: '@SceneStorage', android: 'SavedStateHandle' },
          ],
        },
      },
      {
        id: 'lifecycle-process-death',
        deckId: 'lifecycle',
        index: 4,
        eyebrow: 'Deck 2 · Cold Restore',
        title: 'OS Process Death & Bundle Restore',
        caption:
          'Android aggressively kills backgrounded app processes for RAM, then recreates the top screen from a small `Bundle` when the user returns from Recents.',
        iosTag: { swiftui: '@SceneStorage', uikit: 'NSUserActivity' },
        androidTag: { compose: 'SavedStateHandle / Bundle' },
        gotchaOneLiner:
          'Keep `Bundle` payloads tiny (< 500 KB) — store IDs and filters in `SavedStateHandle`, full data in Room.',
        sceneId: 'lifecycle-process-death',
        code: {
          iosFilename: { swiftui: 'DetailView.swift', uikit: 'SceneDelegate.swift' },
          androidFilename: { compose: 'DetailViewModel.kt' },
          swiftUI: `struct DetailView: View {
    @SceneStorage("selectedId") var selectedId = ""
    var body: some View {
        ArticleBody(id: selectedId)
    }
}`,
          uiKit: `func stateRestorationActivity(for scene: UIScene) -> NSUserActivity? {
    let activity = NSUserActivity(activityType: "app.detail")
    activity.userInfo = ["selectedId": currentId]
    return activity
}`,
          compose: `class DetailViewModel(
    savedState: SavedStateHandle,
    repo: ArticleRepo
) : ViewModel() {
    private val id = savedState.getStateFlow("selectedId", "")
    val article = id.flatMapLatest(repo::observe)
}`,
          tokenPairs: [
            { ios: '@SceneStorage', iosUIKit: 'NSUserActivity', android: 'SavedStateHandle' },
            { ios: 'UserDefaults', android: 'DataStore / Room' },
            { ios: 'Cold relaunch', android: 'Process death restore' },
          ],
        },
      },
      {
        id: 'lifecycle-compose-effects',
        deckId: 'lifecycle',
        index: 5,
        eyebrow: 'Deck 2 · Composable Effects',
        title: 'DisposableEffect vs. onAppear',
        caption:
          'Because composables re-run on every state change, never register listeners directly in the body. Use `DisposableEffect(key)` to pair setup with guaranteed `onDispose` cleanup.',
        captionUIKit:
          'Instead of balancing `viewWillAppear` and `viewWillDisappear` manually, Compose pairs setup and teardown in one `DisposableEffect(key)` or `LifecycleStartEffect` block.',
        iosTag: { swiftui: '.onAppear / .onDisappear', uikit: 'viewWillAppear / Disappear' },
        androidTag: { compose: 'DisposableEffect(key)' },
        gotchaOneLiner:
          'When `key` changes, `DisposableEffect` runs `onDispose` for the old key before re-running setup.',
        sceneId: 'lifecycle-compose-effects',
        code: {
          iosFilename: { swiftui: 'SensorView.swift', uikit: 'SensorVC.swift' },
          androidFilename: { compose: 'SensorScreen.kt' },
          swiftUI: `struct SensorView: View {
    let deviceId: String
    var body: some View {
        StatusBadge()
            .onAppear { sensors.attach(deviceId) }
            .onDisappear { sensors.detach(deviceId) }
    }
}`,
          uiKit: `override func viewWillAppear(_ animated: Bool) {
    super.viewWillAppear(animated)
    sensors.attach(deviceId)
}
override func viewWillDisappear(_ animated: Bool) {
    sensors.detach(deviceId)
    super.viewWillDisappear(animated)
}`,
          compose: `@Composable
fun SensorScreen(deviceId: String) {
    DisposableEffect(deviceId) {
        sensors.attach(deviceId)
        onDispose {
            sensors.detach(deviceId)
        }
    }
    StatusBadge()
}`,
          tokenPairs: [
            { ios: '.onAppear', iosUIKit: 'viewWillAppear', android: 'DisposableEffect { }' },
            { ios: '.onDisappear', iosUIKit: 'viewWillDisappear', android: 'onDispose { }' },
            { ios: 'lifecycle hook', android: 'LifecycleStartEffect' },
          ],
        },
      },
    ],
  },
  {
    id: 'compose-ui',
    number: 3,
    title: 'Jetpack Compose UI',
    shortTitle: 'Compose UI',
    tagline: 'Slot table emitters, stacks, modifier order, lazy windows, and Scaffold.',
    track: 'compose',
    accentHint: 'blue-green',
    iconName: 'Layers',
    cards: [
      {
        id: 'compose-slot-table',
        deckId: 'compose-ui',
        index: 1,
        eyebrow: 'Deck 3 · Mental Model',
        title: 'Emitted Functions vs. View Structs',
        caption:
          'SwiftUI returns an immutable `View` struct tree. Compose `@Composable` functions return `Unit` and emit UI nodes straight into a flat, gap-buffered Slot Table.',
        captionUIKit:
          'Unlike UIKit mutating `UIView` instances directly, `@Composable` functions declaratively emit nodes into a Slot Table and update only changed slots.',
        iosTag: { swiftui: 'struct : View', uikit: 'UIView hierarchy' },
        androidTag: { compose: '@Composable fun () -> Unit' },
        gotchaOneLiner:
          'A composable can re-run in any order or skip entirely—never mutate external state during composition.',
        sceneId: 'compose-slot-table',
        code: {
          iosFilename: { swiftui: 'ProfileBadge.swift', uikit: 'ProfileBadgeView.swift' },
          androidFilename: { compose: 'ProfileBadge.kt' },
          swiftUI: `struct ProfileBadge: View {
    let name: String
    let isPro: Bool
    var body: some View {
        HStack {
            Text(name)
            if isPro { Text("PRO") }
        }
    }
}`,
          uiKit: `final class ProfileBadgeView: UIStackView {
    func configure(name: String, isPro: Bool) {
        nameLabel.text = name
        proBadge.isHidden = !isPro
    }
}`,
          compose: `@Composable
fun ProfileBadge(name: String, isPro: Boolean) {
    Row {
        Text(name)
        if (isPro) {
            Text("PRO")
        }
    }
}`,
          tokenPairs: [
            { ios: 'struct : View', iosUIKit: 'UIView', android: '@Composable fun' },
            { ios: 'var body: some View', android: 'Unit (emits slots)' },
            { ios: 'Value tree diff', android: 'Slot Table gap' },
          ],
        },
      },
      {
        id: 'compose-stacks-phones',
        deckId: 'compose-ui',
        index: 2,
        eyebrow: 'Deck 3 · Layout Primitives',
        title: 'Column, Row, and Box',
        caption:
          'SwiftUI `VStack`, `HStack`, and `ZStack` map directly to Compose `Column`, `Row`, and `Box`. Main-axis spacing uses `Arrangement.spacedBy(dp)` and `Modifier.weight(1f)` replaces `Spacer()`.',
        captionUIKit:
          'Compose `Column` and `Row` replace vertical and horizontal `UIStackView`, while `Box` replaces z-ordered subviews—with zero Auto Layout constraints.',
        iosTag: { swiftui: 'VStack / HStack / ZStack', uikit: 'UIStackView' },
        androidTag: { compose: 'Column / Row / Box', views: 'LinearLayout / FrameLayout' },
        gotchaOneLiner:
          'There is no expanding `Spacer()` in Compose—use `Spacer(Modifier.weight(1f))` inside a `Row` or `Column`.',
        sceneId: 'compose-stacks-phones',
        code: {
          iosFilename: { swiftui: 'HeaderRow.swift', uikit: 'HeaderStack.swift' },
          androidFilename: { compose: 'HeaderRow.kt' },
          swiftUI: `HStack(alignment: .center, spacing: 12) {
    Avatar()
    VStack(alignment: .leading) {
        Text("Alex")
        Text("Online")
    }
    Spacer()
    FollowButton()
}`,
          uiKit: `let row = UIStackView(arrangedSubviews: [avatar, labels, button])
row.axis = .horizontal
row.alignment = .center
row.spacing = 12`,
          compose: `Row(
    verticalAlignment = Alignment.CenterVertically,
    horizontalArrangement = Arrangement.spacedBy(12.dp)
) {
    Avatar()
    Column { Text("Alex"); Text("Online") }
    Spacer(Modifier.weight(1f))
    FollowButton()
}`,
          tokenPairs: [
            { ios: 'VStack / HStack', iosUIKit: 'UIStackView', android: 'Column / Row' },
            { ios: 'ZStack', iosUIKit: 'addSubview', android: 'Box' },
            { ios: 'Spacer()', android: 'Modifier.weight(1f)' },
          ],
        },
      },
      {
        id: 'compose-modifier-order',
        deckId: 'compose-ui',
        index: 3,
        eyebrow: 'Deck 3 · Outside-In Chain',
        title: 'Modifier Order Changes Everything',
        caption:
          'Every `Modifier` wraps the modifiers after it from outside in. Putting `.padding()` before `.background()` adds outer margin; putting it after adds inner padding.',
        iosTag: { swiftui: '.padding().background()', uikit: 'layoutMargins / layer' },
        androidTag: { compose: 'Modifier.padding().background()' },
        gotchaOneLiner:
          'Put `.clip()` BEFORE `.clickable()` so the touch ripple stays inside rounded corners.',
        sceneId: 'compose-modifier-order',
        code: {
          iosFilename: { swiftui: 'Chip.swift' },
          androidFilename: { compose: 'Chip.kt' },
          swiftUI: `// SwiftUI applies modifiers inside-out:
Text("Save")
    .padding(16)              // 1. Inner padding
    .background(.green)       // 2. Fills padded box
    .clipShape(RoundedRectangle(cornerRadius: 12))`,
          compose: `// Compose applies modifiers OUTSIDE-IN:
Text(
    "Save",
    modifier = Modifier
        .clip(RoundedCornerShape(12.dp))
        .background(Color(0xFF1E8E3E))
        .clickable { onSave() }
        .padding(16.dp) // Inner padding inside clickable fill
)`,
          tokenPairs: [
            { ios: 'Inside-out modifiers', android: 'Outside-in Modifier' },
            { ios: '.clipShape(...)', android: 'Modifier.clip(...)' },
            { ios: '.onTapGesture', android: 'Modifier.clickable' },
          ],
        },
      },
      {
        id: 'compose-lazy-window',
        deckId: 'compose-ui',
        index: 4,
        eyebrow: 'Deck 3 · Virtualized Lists',
        title: 'LazyColumn & Stable Item Keys',
        caption:
          '`LazyColumn` composes only rows inside the visible viewport window. Always pass `key = { it.id }` so insertions animate smoothly and preserve per-row state.',
        captionUIKit:
          '`LazyColumn` replaces `UICollectionView` cell registration, reuse identifiers, and data sources with one declarative `items(list, key = { it.id })` block.',
        iosTag: { swiftui: 'List / LazyVStack', uikit: 'UICollectionView' },
        androidTag: { compose: 'LazyColumn + key', views: 'RecyclerView' },
        gotchaOneLiner:
          'Without `key = { it.id }`, Compose keys rows by index—inserting at index 0 shifts every row’s local state.',
        sceneId: 'compose-lazy-window',
        code: {
          iosFilename: { swiftui: 'FeedList.swift', uikit: 'FeedVC.swift' },
          androidFilename: { compose: 'FeedList.kt' },
          swiftUI: `ScrollView {
    LazyVStack(spacing: 12) {
        ForEach(posts) { post in
            PostRow(post: post)
        }
    }
}`,
          uiKit: `var snap = NSDiffableDataSourceSnapshot<Int, Post.ID>()
snap.appendSections([0])
snap.appendItems(posts.map(\\.id))
dataSource.apply(snap, animatingDifferences: true)`,
          compose: `LazyColumn(
    verticalArrangement = Arrangement.spacedBy(12.dp)
) {
    items(items = posts, key = { it.id }) { post ->
        PostRow(post = post)
    }
}`,
          tokenPairs: [
            { ios: 'List / LazyVStack', iosUIKit: 'UICollectionView', android: 'LazyColumn' },
            { ios: 'Identifiable', iosUIKit: 'Diffable ID', android: 'key = { it.id }' },
            { ios: 'LazyVGrid', android: 'LazyVerticalGrid' },
          ],
        },
      },
      {
        id: 'compose-scaffold-phones',
        deckId: 'compose-ui',
        index: 5,
        eyebrow: 'Deck 3 · Slot APIs',
        title: 'Material 3 Scaffold & Slots',
        caption:
          'Compose uses trailing `@Composable` lambda slots instead of `.toolbar` modifiers. `Scaffold` wires TopBar, FAB, BottomBar, and Snackbar while passing safe `innerPadding`.',
        captionUIKit:
          '`Scaffold` replaces `UINavigationController` bars and `UITabBarController` chrome in one composable, automatically calculating `innerPadding` insets for your content.',
        iosTag: { swiftui: '.toolbar / @ViewBuilder', uikit: 'UINavigationBar / UITabBar' },
        androidTag: { compose: 'Scaffold + Slot Lambdas' },
        gotchaOneLiner:
          'Always apply `innerPadding` from `Scaffold` to your body—ignoring it lets bars cover your content.',
        sceneId: 'compose-scaffold-phones',
        code: {
          iosFilename: { swiftui: 'InboxView.swift', uikit: 'InboxVC.swift' },
          androidFilename: { compose: 'InboxScreen.kt' },
          swiftUI: `NavigationStack {
    MessageList()
        .navigationTitle("Inbox")
        .toolbar {
            Button("New") { compose() }
        }
}`,
          uiKit: `title = "Inbox"
navigationItem.rightBarButtonItem = UIBarButtonItem(
    systemItem: .compose, primaryAction: onCompose
)`,
          compose: `Scaffold(
    topBar = { TopAppBar(title = { Text("Inbox") }) },
    floatingActionButton = {
        FloatingActionButton(onClick = onCompose) { Icon(...) }
    },
    bottomBar = { NavigationBar { /* tabs */ } }
) { innerPadding ->
    MessageList(Modifier.padding(innerPadding))
}`,
          tokenPairs: [
            { ios: '@ViewBuilder', android: '@Composable () -> Unit' },
            { ios: '.toolbar', iosUIKit: 'navigationItem', android: 'topBar = { }' },
            { ios: 'Safe area inset', android: 'innerPadding' },
          ],
        },
      },
    ],
  },
  {
    id: 'state',
    number: 4,
    title: 'State & Recomposition',
    shortTitle: 'State',
    tagline: 'UDF loops, state hoisting, smart skipping, and LaunchedEffect.',
    track: 'compose',
    accentHint: 'teal',
    iconName: 'GitBranch',
    cards: [
      {
        id: 'state-udf-loop',
        deckId: 'state',
        index: 1,
        eyebrow: 'Deck 4 · Data Flow',
        title: 'Unidirectional Data Flow (UDF)',
        caption:
          'State flows down from `ViewModel` via `StateFlow<UiState>`; user taps flow up as callbacks. Compose observes snapshots via `collectAsStateWithLifecycle()`.',
        captionUIKit:
          'Instead of mutating `UILabel` properties imperatively from callbacks, emit one immutable `UiState` snapshot from `ViewModel` and let Compose render the whole frame.',
        iosTag: { swiftui: '@Observable VM', uikit: 'Delegate / Combine' },
        androidTag: { compose: 'ViewModel + StateFlow' },
        gotchaOneLiner:
          'Never expose `MutableStateFlow` publicly—wrap it with `.asStateFlow()` so only the `ViewModel` mutates state.',
        sceneId: 'state-udf-loop',
        code: {
          iosFilename: { swiftui: 'CounterVM.swift' },
          androidFilename: { compose: 'CounterViewModel.kt' },
          swiftUI: `@Observable final class CounterVM {
    private(set) var count = 0
    func increment() { count += 1 }
}
// View:
Button("+1") { vm.increment() }`,
          compose: `class CounterVM : ViewModel() {
    private val _count = MutableStateFlow(0)
    val count = _count.asStateFlow()
    fun increment() { _count.update { it + 1 } }
}
// Composable:
val count by vm.count.collectAsStateWithLifecycle()`,
          tokenPairs: [
            { ios: '@Observable', android: 'ViewModel + StateFlow' },
            { ios: 'private(set) var', android: '_state.asStateFlow()' },
            { ios: 'Automatic tracking', android: 'collectAsStateWithLifecycle()' },
          ],
        },
      },
      {
        id: 'state-hoisting-flow',
        deckId: 'state',
        index: 2,
        eyebrow: 'Deck 4 · State Hoisting',
        title: 'No $Binding — Value + Callback',
        caption:
          'Compose has no two-way `$binding` syntax. Stateless components accept `(value, onValueChange)` so the parent owns state and previews stay trivial to test.',
        iosTag: { swiftui: '@Binding var text', uikit: 'target-action / delegate' },
        androidTag: { compose: 'value + onValueChange' },
        gotchaOneLiner:
          'Hoist state to the lowest common ancestor that reads or mutates it—keep leaf composables stateless.',
        sceneId: 'state-hoisting-flow',
        code: {
          iosFilename: { swiftui: 'NameField.swift' },
          androidFilename: { compose: 'NameField.kt' },
          swiftUI: `struct NameField: View {
    @Binding var name: String
    var body: some View {
        TextField("Name", text: $name)
    }
}`,
          compose: `@Composable
fun NameField(
    name: String,
    onNameChange: (String) -> Unit
) {
    OutlinedTextField(
        value = name,
        onValueChange = onNameChange
    )
}`,
          tokenPairs: [
            { ios: '@Binding var x', android: 'x: T, onXChange: (T) -> Unit' },
            { ios: '$text', android: 'value = text, onValueChange = ...' },
            { ios: '@State owner', android: 'Hoisted parent / VM' },
          ],
        },
      },
      {
        id: 'state-recomposition-tree',
        deckId: 'state',
        index: 3,
        eyebrow: 'Deck 4 · Performance',
        title: 'Smart Skipping & Stability',
        caption:
          'Compose skips unchanged subtrees automatically. Kotlin `List` is mutable at the JVM level, so prefer `@Immutable` models, `ImmutableList`, and Strong Skipping Mode.',
        iosTag: { swiftui: 'Equatable diffing', uikit: 'Manual reloadRows' },
        androidTag: { compose: '@Immutable + Smart Skip' },
        gotchaOneLiner:
          'Read fast scroll or animation state inside lambda modifiers like `Modifier.offset { }` to skip composition.',
        sceneId: 'state-recomposition-tree',
        code: {
          iosFilename: { swiftui: 'FeedCard.swift' },
          androidFilename: { compose: 'FeedCard.kt' },
          swiftUI: `struct FeedState: Equatable {
    let items: [Post] // Value-copied Array
}
struct FeedCard: View {
    let state: FeedState
    var body: some View { Text("\\(state.items.count)") }
}`,
          compose: `@Immutable
data class FeedState(
    val items: ImmutableList<Post> // Guaranteed stable
)
@Composable
fun FeedCard(state: FeedState) {
    Text("\${state.items.size}") // Skipped if state == prev
}`,
          tokenPairs: [
            { ios: 'Value Array', android: 'ImmutableList<T>' },
            { ios: 'Equatable', android: '@Immutable / Strong Skipping' },
            { ios: 'Body diff', android: 'Recomposition skip' },
          ],
        },
      },
      {
        id: 'state-side-effects',
        deckId: 'state',
        index: 4,
        eyebrow: 'Deck 4 · Async Effects',
        title: 'LaunchedEffect vs. .task(id:)',
        caption:
          '`LaunchedEffect(key)` launches a coroutine tied to composition—just like SwiftUI `.task(id:)`. Changing `key` cancels the old job and restarts; leaving composition cancels it.',
        captionUIKit:
          'Instead of storing a manual `Task` handle and canceling it in `deinit` or `viewWillDisappear`, `LaunchedEffect(key)` cancels automatically when the key changes or leaves.',
        iosTag: { swiftui: '.task(id:)', uikit: 'Task + cancel()' },
        androidTag: { compose: 'LaunchedEffect(key)' },
        gotchaOneLiner:
          'Pass `Unit` to run once on enter; pass a changing ID to auto-cancel and restart on every ID change.',
        sceneId: 'state-side-effects',
        code: {
          iosFilename: { swiftui: 'UserDetail.swift', uikit: 'UserDetailVC.swift' },
          androidFilename: { compose: 'UserDetail.kt' },
          swiftUI: `struct UserDetail: View {
    let userId: String
    var body: some View {
        ProfileCard()
            .task(id: userId) {
                await vm.load(userId)
            }
    }
}`,
          uiKit: `var loadTask: Task<Void, Never>?
func load(userId: String) {
    loadTask?.cancel()
    loadTask = Task { await vm.load(userId) }
}`,
          compose: `@Composable
fun UserDetail(userId: String, vm: UserVM) {
    LaunchedEffect(userId) {
        vm.load(userId) // Auto-cancels when userId changes
    }
    ProfileCard()
}`,
          tokenPairs: [
            { ios: '.task(id: x)', iosUIKit: 'Task.cancel()', android: 'LaunchedEffect(x)' },
            { ios: '.task { }', android: 'LaunchedEffect(Unit)' },
            { ios: 'Button Task { }', android: 'rememberCoroutineScope()' },
          ],
        },
      },
    ],
  },
  {
    id: 'coroutines',
    number: 5,
    title: 'Coroutines & Flow',
    shortTitle: 'Coroutines',
    tagline: 'Non-blocking suspend, dispatchers, structured scopes, and lifecycle Flow.',
    track: 'platform',
    accentHint: 'teal',
    iconName: 'Workflow',
    cards: [
      {
        id: 'coroutines-suspend-timeline',
        deckId: 'coroutines',
        index: 1,
        eyebrow: 'Deck 5 · Async Primitives',
        title: 'Non-Blocking suspend Functions',
        caption:
          'Kotlin `suspend fun` mirrors Swift `async func`: calling it suspends the coroutine and frees the Main thread to keep rendering at 60/120fps—no `await` keyword required at call sites.',
        iosTag: { swiftui: 'async / await', uikit: 'async / await' },
        androidTag: { compose: 'suspend fun' },
        gotchaOneLiner:
          '`suspend` does NOT automatically switch threads—make your repositories main-safe with `withContext`.',
        sceneId: 'coroutines-suspend-timeline',
        code: {
          iosFilename: { swiftui: 'OrderService.swift' },
          androidFilename: { compose: 'OrderService.kt' },
          swiftUI: `func loadOrder(_ id: String) async throws -> Order {
    let user = try await api.fetchUser()
    let order = try await api.fetchOrder(id, for: user)
    return order
}`,
          compose: `suspend fun loadOrder(id: String): Order {
    val user = api.fetchUser()          // Suspends Main
    val order = api.fetchOrder(id, user) // Resumes seamlessly
    return order
}`,
          tokenPairs: [
            { ios: 'async func', android: 'suspend fun' },
            { ios: 'await call()', android: 'call() (implicit)' },
            { ios: 'Task { }', android: 'launch { }' },
          ],
        },
      },
      {
        id: 'coroutines-dispatchers',
        deckId: 'coroutines',
        index: 2,
        eyebrow: 'Deck 5 · Thread Pools',
        title: 'Main, IO, and Default Dispatchers',
        caption:
          'Where Swift uses `@MainActor` and the cooperative thread pool, Kotlin routes work across explicit lanes: `Dispatchers.Main` (UI), `.IO` (disk/network), and `.Default` (CPU).',
        iosTag: { swiftui: '@MainActor / Pool', uikit: 'DispatchQueue / @MainActor' },
        androidTag: { compose: 'Dispatchers.Main / IO / Default' },
        gotchaOneLiner:
          'Inject `CoroutineDispatcher` into repositories instead of hardcoding `Dispatchers.IO` for testable code.',
        sceneId: 'coroutines-dispatchers',
        code: {
          iosFilename: { swiftui: 'Parser.swift' },
          androidFilename: { compose: 'Parser.kt' },
          swiftUI: `@MainActor
func syncFeed() async {
    let raw = await api.download()
    let parsed = await Task.detached { decode(raw) }.value
    self.items = parsed
}`,
          compose: `suspend fun loadFeed(): List<Item> {
    val raw = withContext(Dispatchers.IO) { api.download() }
    return withContext(Dispatchers.Default) { decode(raw) }
}
// Called from viewModelScope (starts on Dispatchers.Main)`,
          tokenPairs: [
            { ios: '@MainActor', iosUIKit: 'DispatchQueue.main', android: 'Dispatchers.Main' },
            { ios: 'URLSession / IO', android: 'Dispatchers.IO' },
            { ios: 'CPU background', android: 'Dispatchers.Default' },
          ],
        },
      },
      {
        id: 'coroutines-scope-tree',
        deckId: 'coroutines',
        index: 3,
        eyebrow: 'Deck 5 · Structured Concurrency',
        title: 'SupervisorJob vs. coroutineScope',
        caption:
          'Every coroutine belongs to a parent `CoroutineScope`. Inside `coroutineScope`, one child crash cancels siblings; `viewModelScope` uses `SupervisorJob` so sibling jobs stay isolated.',
        iosTag: { swiftui: 'async let / TaskGroup', uikit: 'withTaskGroup' },
        androidTag: { compose: 'coroutineScope / SupervisorJob' },
        gotchaOneLiner:
          'Never use `GlobalScope`—always tie work to `viewModelScope` or an injected application scope.',
        sceneId: 'coroutines-scope-tree',
        code: {
          iosFilename: { swiftui: 'Dashboard.swift' },
          androidFilename: { compose: 'Dashboard.kt' },
          swiftUI: `func loadDashboard() async throws -> Dashboard {
    async let profile = api.fetchProfile()
    async let feed = api.fetchFeed()
    return try await Dashboard(profile, feed)
}`,
          compose: `suspend fun loadDashboard(): Dashboard = coroutineScope {
    val profile = async { api.fetchProfile() }
    val feed = async { api.fetchFeed() }
    Dashboard(profile.await(), feed.await())
}
// viewModelScope uses SupervisorJob for independent launches`,
          tokenPairs: [
            { ios: 'async let', android: 'async { } + .await()' },
            { ios: 'withThrowingTaskGroup', android: 'coroutineScope { }' },
            { ios: 'Isolated sibling tasks', android: 'SupervisorJob()' },
          ],
        },
      },
      {
        id: 'coroutines-flow-lifecycle',
        deckId: 'coroutines',
        index: 4,
        eyebrow: 'Deck 5 · Reactive Streams',
        title: 'Cold Flow vs. Hot StateFlow',
        caption:
          '`Flow` is cold (runs per collector like `AsyncSequence`). Convert it to a hot `StateFlow` via `stateIn(..., WhileSubscribed(5_000))` and collect with `collectAsStateWithLifecycle()`.',
        iosTag: { swiftui: 'AsyncSequence / Combine', uikit: 'CurrentValueSubject' },
        androidTag: { compose: 'Flow / StateFlow' },
        gotchaOneLiner:
          'Use `WhileSubscribed(5_000)` so streams survive quick rotations without restarting, yet stop in background.',
        sceneId: 'coroutines-flow-lifecycle',
        code: {
          iosFilename: { swiftui: 'PriceVM.swift', uikit: 'PriceCombineVM.swift' },
          androidFilename: { compose: 'PriceViewModel.kt' },
          swiftUI: `// Cold stream consumed in .task:
for await quote in ticker.quotes() {
    self.price = quote
}`,
          uiKit: `let price = CurrentValueSubject<Double, Never>(0)
ticker.publisher
    .receive(on: RunLoop.main)
    .sink { price.send($0) }`,
          compose: `val price: StateFlow<Double> = ticker.quotes()
    .stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = 0.0
    )
// UI: val p by vm.price.collectAsStateWithLifecycle()`,
          tokenPairs: [
            { ios: 'AsyncSequence', android: 'Flow<T> (cold)' },
            { ios: '@Published', iosUIKit: 'CurrentValueSubject', android: 'StateFlow<T> (hot)' },
            { ios: 'PassthroughSubject', android: 'SharedFlow<T>' },
          ],
        },
      },
    ],
  },
];
