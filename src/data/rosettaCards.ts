import type { VisualRosettaCard } from '../types';

export const VISUAL_ROSETTA: VisualRosettaCard[] = [
  // =========================================================================
  // 1. LANGUAGE (6 tiles)
  // =========================================================================
  {
    id: 'ros-value-model',
    category: 'Language',
    concept: 'Immutable Data Model',
    iosSwiftUI: 'struct User: Equatable',
    iosUIKit: 'struct User: Equatable',
    androidCompose: 'data class User(val ...)',
    androidViews: 'data class User(val ...)',
    gotcha: 'Kotlin `data class` is a reference type—call `.copy(...)` to produce an updated immutable instance.',
    deckId: 'kotlin',
    cardId: 'kotlin-value-vs-ref',
    swift: `struct User: Equatable {
    let id: String
    var name: String
}
var next = user
next.name = "Sam"`,
    kotlin: `data class User(
    val id: String,
    val name: String
)
val next = user.copy(name = "Sam")`,
  },
  {
    id: 'ros-sum-types',
    category: 'Language',
    concept: 'Sum Types & Pattern Matching',
    iosSwiftUI: 'enum + switch',
    iosUIKit: 'enum + switch',
    androidCompose: 'sealed interface + when',
    androidViews: 'sealed interface + when',
    gotcha: 'Return a value from `when` to get compile-time exhaustiveness checking across every subtype.',
    deckId: 'kotlin',
    cardId: 'kotlin-sealed-branches',
    swift: `enum LoadState {
    case loading, error(String)
}
let text = switch state {
case .loading: "Loading"
case .error(let msg): msg
}`,
    kotlin: `sealed interface LoadState {
    data object Loading : LoadState
    data class Error(val msg: String) : LoadState
}
val text = when (state) {
    LoadState.Loading -> "Loading"
    is LoadState.Error -> state.msg
}`,
  },
  {
    id: 'ros-null-guard',
    category: 'Language',
    concept: 'Early Exit on Nil / Null',
    iosSwiftUI: 'guard let x = y else { return }',
    iosUIKit: 'guard let x = y else { return }',
    androidCompose: 'val x = y ?: return',
    androidViews: 'val x = y ?: return',
    gotcha: 'Kotlin’s `?:` Elvis operator accepts `return` or `throw` on the right-hand side just like `guard let`.',
    deckId: 'kotlin',
    cardId: 'kotlin-null-scope',
    swift: `func save(_ user: User?) {
    guard let id = user?.id else { return }
    cache.store(id)
}`,
    kotlin: `fun save(user: User?) {
    val id = user?.id ?: return
    cache.store(id)
}`,
  },
  {
    id: 'ros-scope-transform',
    category: 'Language',
    concept: 'Optional Unwrap & Configure',
    iosSwiftUI: 'if let x { ... }',
    iosUIKit: 'if let x { ... }',
    androidCompose: 'x?.let { } / .apply { }',
    androidViews: 'x?.let { } / .apply { }',
    gotcha: '`.let` returns the lambda result using `it`; `.apply` mutates `this` and returns the receiver object.',
    deckId: 'kotlin',
    cardId: 'kotlin-null-scope',
    swift: `if let name = user?.name {
    print(name.uppercased())
}
let req = URLRequest(url: url)`,
    kotlin: `user?.name?.let { name ->
    println(name.uppercase())
}
val intent = Intent().apply {
    putExtra("id", "42")
}`,
  },
  {
    id: 'ros-protocols',
    category: 'Language',
    concept: 'Interfaces & Extensions',
    iosSwiftUI: 'protocol + extension',
    iosUIKit: 'protocol + extension',
    androidCompose: 'interface + fun Type.ext()',
    androidViews: 'interface + fun Type.ext()',
    gotcha: 'Kotlin classes are `final` by default (like Swift) and `internal` is scoped to the Gradle module.',
    deckId: 'kotlin',
    cardId: 'kotlin-sealed-branches',
    swift: `protocol Trackable {
    func track(_ event: String)
}
extension String {
    var trimmed: String { trimmingCharacters(in: .whitespaces) }
}`,
    kotlin: `interface Trackable {
    fun track(event: String)
}
val String.trimmed: String
    get() = trim()`,
  },
  {
    id: 'ros-memory-model',
    category: 'Language',
    concept: 'Memory & Leak Prevention',
    iosSwiftUI: 'ARC + [weak self]',
    iosUIKit: 'ARC + weak var delegate',
    androidCompose: 'ART GC + applicationContext',
    androidViews: 'ART GC + applicationContext',
    gotcha: 'ART sweeps normal cycles automatically—real leaks happen when singletons retain an `Activity` or `View`.',
    deckId: 'kotlin',
    cardId: 'kotlin-arc-vs-gc',
    swift: `api.fetch { [weak self] data in
    guard let self else { return }
    self.render(data)
}`,
    kotlin: `class Cache(context: Context) {
    // Strip Activity reference immediately:
    private val appCtx = context.applicationContext
    val dir get() = appCtx.cacheDir
}`,
  },

  // =========================================================================
  // 2. LIFECYCLE (5 tiles)
  // =========================================================================
  {
    id: 'ros-rotation',
    category: 'Lifecycle',
    concept: 'Device Rotation Survival',
    iosSwiftUI: '@State survives rotation',
    iosUIKit: 'UIViewController survives',
    androidCompose: 'rememberSaveable / ViewModel',
    androidViews: 'ViewModel + onSaveInstanceState',
    gotcha: 'Rotation destroys and recreates Android’s `Activity`—plain `remember` resets unless wrapped in `rememberSaveable`.',
    deckId: 'lifecycle',
    cardId: 'lifecycle-rotation-phones',
    swift: `struct FilterBar: View {
    @State private var query = ""
    var body: some View {
        TextField("Search", text: $query)
    }
}`,
    kotlin: `@Composable
fun FilterBar() {
    var query by rememberSaveable { mutableStateOf("") }
    OutlinedTextField(query, onValueChange = { query = it })
}`,
  },
  {
    id: 'ros-foreground-bg',
    category: 'Lifecycle',
    concept: 'Foreground / Background Events',
    iosSwiftUI: '@Environment(\\.scenePhase)',
    iosUIKit: 'viewWillAppear / Disappear',
    androidCompose: 'LifecycleStartEffect',
    androidViews: 'onStart() / onStop()',
    gotcha: 'Release camera, sensors, and sockets in `onStop` (or `onStopOrDispose`), never waiting for `onDestroy`.',
    deckId: 'lifecycle',
    cardId: 'lifecycle-timeline',
    swift: `VideoPlayer()
    .onChange(of: scenePhase) { _, phase in
        if phase == .background { player.pause() }
    }`,
    kotlin: `LifecycleStartEffect(Unit) {
    player.play()
    onStopOrDispose {
        player.pause()
    }
}`,
  },
  {
    id: 'ros-survival-vault',
    category: 'Lifecycle',
    concept: 'Screen-Scoped State Holder',
    iosSwiftUI: '@State + @Observable VM',
    iosUIKit: 'Retained ViewModel',
    androidCompose: 'ViewModel (androidx.lifecycle)',
    androidViews: 'ViewModel (androidx.lifecycle)',
    gotcha: '`ViewModel` survives rotation in RAM, but clears when the screen is popped or the OS kills the background process.',
    deckId: 'lifecycle',
    cardId: 'lifecycle-survival-vault',
    swift: `@Observable final class CartVM {
    var items: [Item] = []
    func add(_ item: Item) { items.append(item) }
}`,
    kotlin: `class CartViewModel : ViewModel() {
    private val _items = MutableStateFlow<List<Item>>(emptyList())
    val items = _items.asStateFlow()
    fun add(item: Item) = _items.update { it + item }
}`,
  },
  {
    id: 'ros-process-death',
    category: 'Lifecycle',
    concept: 'OS Process Death Restore',
    iosSwiftUI: '@SceneStorage("key")',
    iosUIKit: 'NSUserActivity / NSCoder',
    androidCompose: 'SavedStateHandle',
    androidViews: 'SavedStateHandle / Bundle',
    gotcha: 'Store only lightweight keys/IDs in `SavedStateHandle`—keep large payloads in Room or DataStore.',
    deckId: 'lifecycle',
    cardId: 'lifecycle-process-death',
    swift: `struct ReaderView: View {
    @SceneStorage("page") var page = 1
    var body: some View { PageView(page: page) }
}`,
    kotlin: `class ReaderVM(private val saved: SavedStateHandle) : ViewModel() {
    val page = saved.getStateFlow("page", 1)
    fun setPage(p: Int) { saved["page"] = p }
}`,
  },
  {
    id: 'ros-disposable-effect',
    category: 'Lifecycle',
    concept: 'Setup & Cleanup Side Effect',
    iosSwiftUI: '.onAppear / .onDisappear',
    iosUIKit: 'viewWillAppear / Disappear',
    androidCompose: 'DisposableEffect(key)',
    androidViews: 'DefaultLifecycleObserver',
    gotcha: 'Always include `onDispose { }` inside `DisposableEffect`—it runs both on leave and whenever `key` changes.',
    deckId: 'lifecycle',
    cardId: 'lifecycle-compose-effects',
    swift: `MapCanvas()
    .onAppear { tracker.start(id) }
    .onDisappear { tracker.stop(id) }`,
    kotlin: `DisposableEffect(id) {
    tracker.start(id)
    onDispose {
        tracker.stop(id)
    }
}`,
  },

  // =========================================================================
  // 3. UI & LAYOUT (7 tiles)
  // =========================================================================
  {
    id: 'ros-stacks',
    category: 'UI & Layout',
    concept: 'Vertical & Horizontal Stacks',
    iosSwiftUI: 'VStack / HStack',
    iosUIKit: 'UIStackView',
    androidCompose: 'Column / Row',
    androidViews: 'LinearLayout',
    gotcha: 'Set child spacing via `Arrangement.spacedBy(8.dp)` and cross-axis alignment via `Alignment`.',
    deckId: 'compose-ui',
    cardId: 'compose-stacks-phones',
    swift: `VStack(alignment: .leading, spacing: 8) {
    Text("Title")
    Text("Subtitle")
}`,
    kotlin: `Column(
    horizontalAlignment = Alignment.Start,
    verticalArrangement = Arrangement.spacedBy(8.dp)
) {
    Text("Title")
    Text("Subtitle")
}`,
  },
  {
    id: 'ros-zstack',
    category: 'UI & Layout',
    concept: 'Layered Overlay Container',
    iosSwiftUI: 'ZStack / .overlay',
    iosUIKit: 'addSubview (z-order)',
    androidCompose: 'Box(contentAlignment)',
    androidViews: 'FrameLayout',
    gotcha: 'Children inside `Box` position themselves with `Modifier.align(Alignment.TopEnd)`.',
    deckId: 'compose-ui',
    cardId: 'compose-stacks-phones',
    swift: `ZStack(alignment: .topTrailing) {
    AvatarImage()
    UnreadDot()
}`,
    kotlin: `Box(contentAlignment = Alignment.TopEnd) {
    AvatarImage()
    UnreadDot()
}`,
  },
  {
    id: 'ros-spacer-weight',
    category: 'UI & Layout',
    concept: 'Flexible Pushing Spacer',
    iosSwiftUI: 'Spacer()',
    iosUIKit: 'Flexible UILayoutGuide',
    androidCompose: 'Spacer(Modifier.weight(1f))',
    androidViews: 'android:layout_weight="1"',
    gotcha: 'Compose `Spacer` has zero size by default—pass `Modifier.weight(1f)` inside `Row`/`Column` to fill space.',
    deckId: 'compose-ui',
    cardId: 'compose-stacks-phones',
    swift: `HStack {
    Text("Notifications")
    Spacer()
    Toggle("", isOn: $enabled)
}`,
    kotlin: `Row(verticalAlignment = Alignment.CenterVertically) {
    Text("Notifications")
    Spacer(Modifier.weight(1f))
    Switch(checked = enabled, onCheckedChange = onToggle)
}`,
  },
  {
    id: 'ros-modifier-order',
    category: 'UI & Layout',
    concept: 'Modifier Chain Order',
    iosSwiftUI: '.padding().background() (inside-out)',
    iosUIKit: 'layoutMargins + layer',
    androidCompose: 'Modifier.background().padding() (outside-in)',
    androidViews: 'margin vs padding XML',
    gotcha: 'Put `.clip()` before `.clickable()` and `.background()` before inner `.padding()` in Compose.',
    deckId: 'compose-ui',
    cardId: 'compose-modifier-order',
    swift: `Text("Tap")
    .padding(12)
    .background(.blue)
    .clipShape(Capsule())`,
    kotlin: `Text(
    "Tap",
    modifier = Modifier
        .clip(CircleShape)
        .background(Color.Blue)
        .clickable { onTap() }
        .padding(12.dp)
)`,
  },
  {
    id: 'ros-lazy-list',
    category: 'UI & Layout',
    concept: 'Virtualized Scrolling List',
    iosSwiftUI: 'List / LazyVStack',
    iosUIKit: 'UICollectionView / UITableView',
    androidCompose: 'LazyColumn + key',
    androidViews: 'RecyclerView',
    gotcha: 'Always supply `key = { it.id }` so row animations and per-row state stay anchored during list edits.',
    deckId: 'compose-ui',
    cardId: 'compose-lazy-window',
    swift: `List(tracks) { track in
    TrackRow(track: track)
}`,
    kotlin: `LazyColumn {
    items(tracks, key = { it.id }) { track ->
        TrackRow(track)
    }
}`,
  },
  {
    id: 'ros-scaffold',
    category: 'UI & Layout',
    concept: 'Screen Chrome & Safe Insets',
    iosSwiftUI: 'NavigationStack + .toolbar',
    iosUIKit: 'UINavigationController + UITabBar',
    androidCompose: 'Scaffold + innerPadding',
    androidViews: 'CoordinatorLayout + AppBarLayout',
    gotcha: 'Pass `Scaffold`’s `innerPadding` into your root content or top/bottom bars will overlap it.',
    deckId: 'compose-ui',
    cardId: 'compose-scaffold-phones',
    swift: `NavigationStack {
    FeedBody()
        .navigationTitle("Home")
}`,
    kotlin: `Scaffold(
    topBar = { TopAppBar(title = { Text("Home") }) },
    floatingActionButton = { FloatingActionButton(onAdd) { ... } }
) { innerPadding ->
    FeedBody(Modifier.padding(innerPadding))
}`,
  },
  {
    id: 'ros-theming',
    category: 'UI & Layout',
    concept: 'Design Tokens & Dynamic Color',
    iosSwiftUI: '@Environment + Color.accentColor',
    iosUIKit: 'UIColor.systemBackground',
    androidCompose: 'MaterialTheme.colorScheme / Local*',
    androidViews: '?attr/colorSurface',
    gotcha: 'Compose’s `CompositionLocal` (`LocalContentColor`, `MaterialTheme`) mirrors SwiftUI `@Environment`.',
    deckId: 'compose-ui',
    cardId: 'compose-scaffold-phones',
    swift: `Text("Headline")
    .font(.title2)
    .foregroundStyle(.primary)`,
    kotlin: `Text(
    "Headline",
    style = MaterialTheme.typography.titleLarge,
    color = MaterialTheme.colorScheme.onSurface
)`,
  },

  // =========================================================================
  // 4. STATE (5 tiles)
  // =========================================================================
  {
    id: 'ros-local-state',
    category: 'State',
    concept: 'Local Ephemeral UI State',
    iosSwiftUI: '@State private var count = 0',
    iosUIKit: 'Stored VC property',
    androidCompose: 'remember { mutableIntStateOf(0) }',
    androidViews: 'Field + onSaveInstanceState',
    gotcha: 'Use `mutableIntStateOf` / `mutableFloatStateOf` to avoid JVM primitive autoboxing on every update.',
    deckId: 'state',
    cardId: 'state-udf-loop',
    swift: `@State private var count = 0
Button("Count: \\(count)") {
    count += 1
}`,
    kotlin: `var count by remember { mutableIntStateOf(0) }
Button(onClick = { count++ }) {
    Text("Count: $count")
}`,
  },
  {
    id: 'ros-state-hoisting',
    category: 'State',
    concept: 'Child Input Binding',
    iosSwiftUI: '@Binding var text: String',
    iosUIKit: 'UITextFieldDelegate / Closure',
    androidCompose: 'value + onValueChange',
    androidViews: 'TextWatcher callback',
    gotcha: 'Compose avoids two-way `$bindings`—pass immutable state down and event lambdas up.',
    deckId: 'state',
    cardId: 'state-hoisting-flow',
    swift: `struct SearchBox: View {
    @Binding var text: String
    var body: some View { TextField("", text: $text) }
}`,
    kotlin: `@Composable
fun SearchBox(text: String, onTextChange: (String) -> Unit) {
    OutlinedTextField(value = text, onValueChange = onTextChange)
}`,
  },
  {
    id: 'ros-observable-vm',
    category: 'State',
    concept: 'Observable Screen State',
    iosSwiftUI: '@Observable class + View',
    iosUIKit: 'Combine @Published + sink',
    androidCompose: 'StateFlow + collectAsStateWithLifecycle',
    androidViews: 'repeatOnLifecycle + collect',
    gotcha: 'Always prefer `collectAsStateWithLifecycle()` over `collectAsState()` so collection pauses in background.',
    deckId: 'state',
    cardId: 'state-udf-loop',
    swift: `@Observable final class ProfileVM {
    var name = "Alex"
}
// View reads vm.name directly`,
    kotlin: `val uiState by viewModel.uiState
    .collectAsStateWithLifecycle()
Text(uiState.name)`,
  },
  {
    id: 'ros-derived-state',
    category: 'State',
    concept: 'Derived / Computed State',
    iosSwiftUI: 'Computed var on View / VM',
    iosUIKit: 'Combine .map().removeDuplicates()',
    androidCompose: 'derivedStateOf { ... }',
    androidViews: 'Flow.map().distinctUntilChanged()',
    gotcha: 'Wrap fast scroll checks like `firstVisibleItemIndex > 0` in `derivedStateOf` to skip redundant recompositions.',
    deckId: 'state',
    cardId: 'state-recomposition-tree',
    swift: `var showScrollTop: Bool {
    firstVisibleIndex > 0
}`,
    kotlin: `val showScrollTop by remember {
    derivedStateOf { listState.firstVisibleItemIndex > 0 }
}`,
  },
  {
    id: 'ros-launched-effect',
    category: 'State',
    concept: 'Lifecycle-Bound Async Task',
    iosSwiftUI: '.task(id: userId) { ... }',
    iosUIKit: 'Task { } + cancel() in deinit',
    androidCompose: 'LaunchedEffect(userId) { ... }',
    androidViews: 'lifecycleScope.launch { }',
    gotcha: 'For button taps (outside composition), call `rememberCoroutineScope().launch { ... }` instead of `LaunchedEffect`.',
    deckId: 'state',
    cardId: 'state-side-effects',
    swift: `ProfileBody()
    .task(id: userId) {
        await vm.load(userId)
    }`,
    kotlin: `LaunchedEffect(userId) {
    vm.load(userId)
}
ProfileBody()`,
  },

  // =========================================================================
  // 5. CONCURRENCY (5 tiles)
  // =========================================================================
  {
    id: 'ros-async-suspend',
    category: 'Concurrency',
    concept: 'Async / Suspend Function',
    iosSwiftUI: 'func fetch() async throws -> T',
    iosUIKit: 'func fetch() async throws -> T',
    androidCompose: 'suspend fun fetch(): T',
    androidViews: 'suspend fun fetch(): T',
    gotcha: 'Kotlin needs no `await` keyword at call sites—Android Studio shows a gutter icon wherever a function suspends.',
    deckId: 'coroutines',
    cardId: 'coroutines-suspend-timeline',
    swift: `func fetchUser(_ id: String) async throws -> User {
    let data = try await client.get("/users/\\(id)")
    return try decoder.decode(User.self, from: data)
}`,
    kotlin: `suspend fun fetchUser(id: String): User {
    val body = client.get("/users/$id")
    return json.decodeFromString(body)
}`,
  },
  {
    id: 'ros-main-thread',
    category: 'Concurrency',
    concept: 'Main vs. Background Threading',
    iosSwiftUI: '@MainActor / Task.detached',
    iosUIKit: 'DispatchQueue.main.async',
    androidCompose: 'withContext(Dispatchers.IO / Default)',
    androidViews: 'withContext(Dispatchers.Main / IO)',
    gotcha: 'Make `suspend` repositories main-safe internally with `withContext(ioDispatcher)` so callers never guess threads.',
    deckId: 'coroutines',
    cardId: 'coroutines-dispatchers',
    swift: `@MainActor func refresh() async {
    let items = await repo.fetch()
    self.items = items
}`,
    kotlin: `suspend fun fetch(): List<Item> =
    withContext(Dispatchers.IO) {
        api.getItems()
    }`,
  },
  {
    id: 'ros-parallel-tasks',
    category: 'Concurrency',
    concept: 'Parallel Structured Fan-Out',
    iosSwiftUI: 'async let / withTaskGroup',
    iosUIKit: 'withThrowingTaskGroup',
    androidCompose: 'coroutineScope { async { } }',
    androidViews: 'coroutineScope { async { } }',
    gotcha: 'Use `supervisorScope` when sibling child failures should NOT cancel the other running tasks.',
    deckId: 'coroutines',
    cardId: 'coroutines-scope-tree',
    swift: `async let a = api.profile()
async let b = api.settings()
let screen = try await Screen(a, b)`,
    kotlin: `coroutineScope {
    val a = async { api.profile() }
    val b = async { api.settings() }
    Screen(a.await(), b.await())
}`,
  },
  {
    id: 'ros-cold-flow',
    category: 'Concurrency',
    concept: 'Cold Asynchronous Stream',
    iosSwiftUI: 'AsyncStream<T> / AsyncSequence',
    iosUIKit: 'Combine Publisher',
    androidCompose: 'Flow<T> + flow { emit(...) }',
    androidViews: 'Flow<T>',
    gotcha: 'Cold `Flow` code doesn’t execute until someone calls `.collect`—each collector gets its own fresh stream.',
    deckId: 'coroutines',
    cardId: 'coroutines-flow-lifecycle',
    swift: `let ticks = AsyncStream<Int> { cont in
    Task {
        for i in 1...3 { cont.yield(i) }
        cont.finish()
    }
}`,
    kotlin: `val ticks: Flow<Int> = flow {
    for (i in 1..3) {
        emit(i)
        delay(1_000)
    }
}`,
  },
  {
    id: 'ros-hot-stateflow',
    category: 'Concurrency',
    concept: 'Hot Shared State Stream',
    iosSwiftUI: 'CurrentValueSubject / @Published',
    iosUIKit: 'CurrentValueSubject',
    androidCompose: 'StateFlow + WhileSubscribed(5_000)',
    androidViews: 'StateFlow / LiveData (legacy)',
    gotcha: '`WhileSubscribed(5_000)` keeps upstream alive across quick rotations while stopping work after 5s in background.',
    deckId: 'coroutines',
    cardId: 'coroutines-flow-lifecycle',
    swift: `let query = CurrentValueSubject<String, Never>("")
let results = query
    .debounce(for: .milliseconds(300), scheduler: RunLoop.main)`,
    kotlin: `val results: StateFlow<List<Item>> = query
    .debounce(300)
    .flatMapLatest(repo::search)
    .stateIn(viewModelScope, WhileSubscribed(5_000), emptyList())`,
  },

  // =========================================================================
  // 6. NAVIGATION (5 tiles)
  // =========================================================================
  {
    id: 'ros-nav-stack',
    category: 'Navigation',
    concept: 'Type-Safe Push Navigation',
    iosSwiftUI: 'NavigationStack + Hashable',
    iosUIKit: 'UINavigationController.push',
    androidCompose: 'NavHost + @Serializable',
    androidViews: 'NavHostFragment + SafeArgs',
    gotcha: 'Pass lightweight primitive IDs inside `@Serializable` route classes, never big domain objects.',
    deckId: 'navigation',
    cardId: 'nav-backstack-phones',
    swift: `struct Detail: Hashable { let id: String }
path.append(Detail(id: "42"))`,
    kotlin: `@Serializable data class Detail(val id: String)
navController.navigate(Detail(id = "42"))`,
  },
  {
    id: 'ros-back-handler',
    category: 'Navigation',
    concept: 'Intercepting System Back',
    iosSwiftUI: '.interactiveDismissDisabled',
    iosUIKit: 'interactivePopGestureRecognizer',
    androidCompose: 'BackHandler(enabled) { }',
    androidViews: 'OnBackPressedCallback',
    gotcha: 'Disable `BackHandler` when there is nothing to intercept so Android’s Predictive Back preview works.',
    deckId: 'navigation',
    cardId: 'nav-system-back-phone',
    swift: `DraftView()
    .interactiveDismissDisabled(isDirty)`,
    kotlin: `BackHandler(enabled = isDirty) {
    showDiscardDialog = true
}`,
  },
  {
    id: 'ros-bottom-sheet',
    category: 'Navigation',
    concept: 'Modal Bottom Sheet',
    iosSwiftUI: '.sheet + .presentationDetents',
    iosUIKit: 'UISheetPresentationController',
    androidCompose: 'ModalBottomSheet',
    androidViews: 'BottomSheetDialogFragment',
    gotcha: 'Always clear your boolean state inside `onDismissRequest` so scrim taps and back gestures close cleanly.',
    deckId: 'navigation',
    cardId: 'nav-sheets-phones',
    swift: `.sheet(isPresented: $open) {
    ShareSheet()
        .presentationDetents([.medium])
}`,
    kotlin: `if (open) {
    ModalBottomSheet(onDismissRequest = { open = false }) {
        ShareSheet()
    }
}`,
  },
  {
    id: 'ros-bottom-tabs',
    category: 'Navigation',
    concept: 'Bottom Tab Bar',
    iosSwiftUI: 'TabView { Tab(...) }',
    iosUIKit: 'UITabBarController',
    androidCompose: 'NavigationBar + NavigationBarItem',
    androidViews: 'BottomNavigationView',
    gotcha: 'Use `saveState = true` and `restoreState = true` in `navController.navigate(...)` to keep per-tab scroll state.',
    deckId: 'navigation',
    cardId: 'nav-backstack-phones',
    swift: `TabView {
    HomeView().tabItem { Label("Home", systemImage: "house") }
    SearchView().tabItem { Label("Search", systemImage: "magnifyingglass") }
}`,
    kotlin: `NavigationBar {
    tabs.forEach { tab ->
        NavigationBarItem(
            selected = current == tab,
            onClick = { onSelect(tab) },
            icon = { Icon(tab.icon, tab.label) }
        ) }
}`,
  },
  {
    id: 'ros-deep-links',
    category: 'Navigation',
    concept: 'Verified HTTPS Deep Links',
    iosSwiftUI: 'Universal Links + AASA + .onOpenURL',
    iosUIKit: 'continue userActivity',
    androidCompose: 'App Links + assetlinks.json + navDeepLink',
    androidViews: '<intent-filter android:autoVerify="true">',
    gotcha: 'Without `android:autoVerify="true"` and valid `assetlinks.json`, links open the browser instead of your app.',
    deckId: 'navigation',
    cardId: 'nav-deeplink-routing',
    swift: `ContentView()
    .onOpenURL { url in router.open(url) }`,
    kotlin: `composable<Detail>(
    deepLinks = listOf(navDeepLink<Detail>("https://app.io/item"))
) { entry ->
    DetailScreen(entry.toRoute<Detail>().id)
}`,
  },

  // =========================================================================
  // 7. VIEWS & INTEROP (6 tiles)
  // =========================================================================
  {
    id: 'ros-constraintlayout',
    category: 'Views & Interop',
    concept: 'Constraint-Based XML Layout',
    iosSwiftUI: 'Auto Layout (UIKit)',
    iosUIKit: 'NSLayoutConstraint / Anchors',
    androidCompose: 'Column / Row / ConstraintLayout',
    androidViews: 'ConstraintLayout + 0dp',
    gotcha: 'Use `android:layout_width="0dp"` (match constraints) instead of `match_parent` inside `ConstraintLayout`.',
    deckId: 'views-interop',
    cardId: 'views-constraintlayout',
    swift: `title.leadingAnchor.constraint(equalTo: icon.trailingAnchor, constant: 8)
    .isActive = true`,
    kotlin: `<TextView
    android:layout_width="0dp"
    android:layout_height="wrap_content"
    app:layout_constraintStart_toEndOf="@id/icon"
    app:layout_constraintEnd_toEndOf="parent" />`,
  },
  {
    id: 'ros-fragment-lifecycle',
    category: 'Views & Interop',
    concept: 'Fragment View Binding Cleanup',
    iosSwiftUI: 'N/A (no Fragment split)',
    iosUIKit: 'UIViewController.view',
    androidCompose: 'Pure @Composable screen',
    androidViews: 'viewLifecycleOwner + _binding = null',
    gotcha: 'A back-stacked `Fragment` keeps living after `onDestroyView()`—always null `_binding` to avoid leaking Views.',
    deckId: 'views-interop',
    cardId: 'views-fragment-leak',
    swift: `// UIViewController releases its view together with VC deinit.
override func viewDidLoad() {
    super.viewDidLoad()
    bindViewModel()
}`,
    kotlin: `override fun onViewCreated(v: View, s: Bundle?) {
    viewLifecycleOwner.lifecycleScope.launch { /* collect */ }
}
override fun onDestroyView() {
    _binding = null
    super.onDestroyView()
}`,
  },
  {
    id: 'ros-recyclerview',
    category: 'Views & Interop',
    concept: 'Legacy List Diffing & Reuse',
    iosSwiftUI: 'List (SwiftUI)',
    iosUIKit: 'UICollectionViewDiffableDataSource',
    androidCompose: 'LazyColumn + key',
    androidViews: 'RecyclerView + ListAdapter + DiffUtil',
    gotcha: 'Always pass a fresh list reference to `submitList(newList)` or `ListAdapter` ignores the update.',
    deckId: 'views-interop',
    cardId: 'views-recyclerview-pool',
    swift: `var snap = NSDiffableDataSourceSnapshot<Int, Item>()
snap.appendSections([0])
snap.appendItems(items)
dataSource.apply(snap)`,
    kotlin: `object ItemDiff : DiffUtil.ItemCallback<Item>() {
    override fun areItemsTheSame(a: Item, b: Item) = a.id == b.id
    override fun areContentsTheSame(a: Item, b: Item) = a == b
}
// adapter.submitList(items.toList())`,
  },
  {
    id: 'ros-compose-in-views',
    category: 'Views & Interop',
    concept: 'Embed Compose in Legacy Views',
    iosSwiftUI: 'UIHostingController',
    iosUIKit: 'UIHostingController',
    androidCompose: 'ComposeView',
    androidViews: 'ComposeView (XML or Kotlin)',
    gotcha: 'In Fragments, set `DisposeOnViewTreeLifecycleDestroyed` so Compose disposes with the Fragment’s view.',
    deckId: 'views-interop',
    cardId: 'views-compose-interop-phones',
    swift: `let host = UIHostingController(rootView: PromoBanner())
addChild(host)
container.addSubview(host.view)
host.didMove(toParent: self)`,
    kotlin: `composeView.setViewCompositionStrategy(
    ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed
)
composeView.setContent {
    AppTheme { PromoBanner() }
}`,
  },
  {
    id: 'ros-views-in-compose',
    category: 'Views & Interop',
    concept: 'Embed Legacy View in Compose',
    iosSwiftUI: 'UIViewRepresentable',
    iosUIKit: 'UIView directly',
    androidCompose: 'AndroidView(factory, update)',
    androidViews: 'View directly',
    gotcha: '`factory` runs once to construct the legacy `View`; `update` re-runs whenever read Compose state changes.',
    deckId: 'views-interop',
    cardId: 'views-compose-interop-phones',
    swift: `struct MapBox: UIViewRepresentable {
    func makeUIView(context: Context) -> MKMapView { MKMapView() }
    func updateUIView(_ view: MKMapView, context: Context) { }
}`,
    kotlin: `@Composable
fun WebBox(url: String) {
    AndroidView(
        factory = { ctx -> WebView(ctx) },
        update = { it.loadUrl(url) }
    )
}`,
  },
  {
    id: 'ros-viewbinding',
    category: 'Views & Interop',
    concept: 'Type-Safe View References',
    iosSwiftUI: 'N/A (declarative)',
    iosUIKit: '@IBOutlet / programmatic var',
    androidCompose: 'N/A (declarative)',
    androidViews: 'ViewBinding (generated)',
    gotcha: 'Prefer generated `ViewBinding` over `findViewById`—it guarantees null-safety and type-safety at compile time.',
    deckId: 'views-interop',
    cardId: 'views-incremental-migration',
    swift: `@IBOutlet private weak var titleLabel: UILabel!
titleLabel.text = state.title`,
    kotlin: `val binding = ActivityMainBinding.inflate(layoutInflater)
setContentView(binding.root)
binding.titleLabel.text = state.title`,
  },

  // =========================================================================
  // 8. ARCHITECTURE & DI (5 tiles)
  // =========================================================================
  {
    id: 'ros-single-activity',
    category: 'Architecture & DI',
    concept: 'App Entry Point',
    iosSwiftUI: '@main struct MyApp: App',
    iosUIKit: 'AppDelegate + SceneDelegate',
    androidCompose: 'Application + Single ComponentActivity',
    androidViews: 'Application + Activity + Fragments',
    gotcha: 'Keep one `ComponentActivity` with `setContent { AppNavHost() }` instead of spawning an Activity per screen.',
    deckId: 'architecture',
    cardId: 'arch-udf-layers',
    swift: `@main struct ShopApp: App {
    var body: some Scene {
        WindowGroup { RootView() }
    }
}`,
    kotlin: `@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { AppTheme { AppNavHost() } }
    }
}`,
  },
  {
    id: 'ros-hilt-vm',
    category: 'Architecture & DI',
    concept: 'Injected ViewModel',
    iosSwiftUI: '@Environment / init injection',
    iosUIKit: 'Coordinator factory',
    androidCompose: '@HiltViewModel + hiltViewModel()',
    androidViews: '@HiltViewModel + by viewModels()',
    gotcha: 'Annotate both the hosting `Activity` with `@AndroidEntryPoint` and the `Application` with `@HiltAndroidApp`.',
    deckId: 'architecture',
    cardId: 'arch-udf-layers',
    swift: `@Observable final class FeedVM {
    let repo: FeedRepo
    init(repo: FeedRepo) { self.repo = repo }
}`,
    kotlin: `@HiltViewModel
class FeedVM @Inject constructor(
    private val repo: FeedRepo
) : ViewModel()
// In Compose: val vm: FeedVM = hiltViewModel()`,
  },
  {
    id: 'ros-di-binds',
    category: 'Architecture & DI',
    concept: 'Interface-to-Impl DI Wiring',
    iosSwiftUI: 'Protocol + manual factory',
    iosUIKit: 'Swinject / Needle / Factory',
    androidCompose: '@Binds / @Provides (Hilt)',
    androidViews: '@Binds / @Provides (Hilt)',
    gotcha: 'Missing Hilt bindings fail the build at compile time—never with a surprise runtime crash in production.',
    deckId: 'architecture',
    cardId: 'arch-di-wiring',
    swift: `protocol AuthRepo { func token() -> String }
struct LiveAuthRepo: AuthRepo {
    func token() -> String { "abc" }
}`,
    kotlin: `@Module @InstallIn(SingletonComponent::class)
abstract class AuthModule {
    @Binds @Singleton
    abstract fun bindAuth(impl: LiveAuthRepo): AuthRepo
}`,
  },
  {
    id: 'ros-persistence',
    category: 'Architecture & DI',
    concept: 'Local Storage & Database',
    iosSwiftUI: 'UserDefaults / SwiftData',
    iosUIKit: 'UserDefaults / Core Data',
    androidCompose: 'DataStore / Room',
    androidViews: 'DataStore / Room',
    gotcha: 'Room DAOs return reactive `Flow<List<T>>` directly—every database write pushes straight into Compose.',
    deckId: 'architecture',
    cardId: 'arch-udf-layers',
    swift: `@Query var notes: [Note]
// SwiftData updates View automatically`,
    kotlin: `@Dao interface NoteDao {
    @Query("SELECT * FROM notes")
    fun observeAll(): Flow<List<NoteEntity>>
}`,
  },
  {
    id: 'ros-multi-module',
    category: 'Architecture & DI',
    concept: 'Feature Module Graph',
    iosSwiftUI: 'SwiftPM local packages',
    iosUIKit: 'Frameworks / SwiftPM',
    androidCompose: 'Gradle :feature:api & :impl',
    androidViews: 'Gradle multi-module',
    gotcha: 'Depend on `:feature:api` contracts rather than `:feature:impl` so Gradle compiles features in parallel.',
    deckId: 'architecture',
    cardId: 'arch-multi-module',
    swift: `.target(
    name: "ProfileImpl",
    dependencies: ["ProfileAPI", "CoreUI"]
)`,
    kotlin: `dependencies {
    implementation(projects.feature.profile.api)
    implementation(projects.core.ui)
}`,
  },

  // =========================================================================
  // 9. TESTING & BUILD (4 tiles)
  // =========================================================================
  {
    id: 'ros-deps-catalog',
    category: 'Testing & Build',
    concept: 'Dependency Management',
    iosSwiftUI: 'Package.swift (SwiftPM)',
    iosUIKit: 'Package.swift / CocoaPods',
    androidCompose: 'gradle/libs.versions.toml',
    androidViews: 'gradle/libs.versions.toml',
    gotcha: 'Use a Compose BOM (`platform(libs.compose.bom)`) so all Compose libraries stay on compatible versions automatically.',
    deckId: 'testing-tooling',
    cardId: 'test-gradle-graph',
    swift: `dependencies: [
    .package(url: "https://.../kingfisher", from: "8.0.0")
]`,
    kotlin: `[libraries]
coil-compose = { module = "io.coil-kt.coil3:coil-compose", version = "3.0.4" }
# build.gradle.kts: implementation(libs.coil.compose)`,
  },
  {
    id: 'ros-async-tests',
    category: 'Testing & Build',
    concept: 'Virtual-Time Async Unit Test',
    iosSwiftUI: 'Swift Testing @Test async',
    iosUIKit: 'XCTest + XCTestExpectation',
    androidCompose: 'runTest + Turbine',
    androidViews: 'runTest + Turbine',
    gotcha: '`runTest` skips real `delay()` walls—test 5-second timeouts or debounces deterministically in milliseconds.',
    deckId: 'testing-tooling',
    cardId: 'test-virtual-time',
    swift: `@Test func loadsUser() async {
    let vm = UserVM(repo: FakeRepo())
    await vm.load()
    #expect(vm.name == "Alex")
}`,
    kotlin: `@Test fun loadsUser() = runTest {
    val vm = UserVM(FakeRepo())
    vm.state.test {
        vm.load()
        assertEquals("Alex", awaitItem().name)
    }
}`,
  },
  {
    id: 'ros-ui-tests',
    category: 'Testing & Build',
    concept: 'UI & Accessibility Testing',
    iosSwiftUI: 'XCUITest + accessibilityIdentifier',
    iosUIKit: 'XCUITest + accessibilityIdentifier',
    androidCompose: 'createComposeRule + testTag',
    androidViews: 'Espresso (onView / withId)',
    gotcha: 'Compose UI tests query the Semantics Tree—meaning tests verify TalkBack accessibility labels at the same time.',
    deckId: 'testing-tooling',
    cardId: 'test-semantics-tree',
    swift: `app.buttons["pay_btn"].tap()
XCTAssertTrue(app.staticTexts["Paid"].exists)`,
    kotlin: `rule.onNodeWithTag("pay_btn").performClick()
rule.onNodeWithText("Paid").assertIsDisplayed()`,
  },
  {
    id: 'ros-inspector',
    category: 'Testing & Build',
    concept: 'Visual Hierarchy & Perf Debugger',
    iosSwiftUI: 'Xcode View Debugger + _printChanges()',
    iosUIKit: 'Xcode View Debugger',
    androidCompose: 'Android Studio Layout Inspector',
    androidViews: 'Android Studio Layout Inspector',
    gotcha: 'Enable "Show Recomposition Counts" in Layout Inspector to spot composables redrawing unnecessarily.',
    deckId: 'testing-tooling',
    cardId: 'test-layout-inspector',
    swift: `var body: some View {
    let _ = Self._printChanges()
    ProfileHeader(user: user)
}`,
    kotlin: `// Layout Inspector -> Show Recomposition Counts
// Healthy:  [Recomposed: 1 | Skipped: 22]
// Leak:     [Recomposed: 94 | Skipped: 0]`,
  },
];
