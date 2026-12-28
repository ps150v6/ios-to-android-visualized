import type { VisualDeck } from '../types';

export const DECKS_PART_2: VisualDeck[] = [
  {
    id: 'navigation',
    number: 6,
    title: 'Navigation & Back Stack',
    shortTitle: 'Navigation',
    tagline: 'Type-safe NavHost routes, universal system back, sheets, and deep links.',
    track: 'platform',
    accentHint: 'blue-green',
    iconName: 'Compass',
    cards: [
      {
        id: 'nav-backstack-phones',
        deckId: 'navigation',
        index: 1,
        eyebrow: 'Deck 6 · Route Stack',
        title: 'Type-Safe NavHost Back Stack',
        caption:
          'Navigation Compose 2.8+ replaces string routes with `@Serializable` route objects—just like SwiftUI `NavigationStack` + `navigationDestination(for:)`.',
        captionUIKit:
          'Instead of pushing `UIViewController` instances onto `UINavigationController`, call `navController.navigate(Detail(id))` using `@Serializable` route keys.',
        iosTag: { swiftui: 'NavigationStack', uikit: 'UINavigationController' },
        androidTag: { compose: 'NavHost + @Serializable', views: 'NavController' },
        gotchaOneLiner:
          'Pass IDs in routes, never whole domain models—load full entities from your repository or `ViewModel`.',
        sceneId: 'nav-backstack-phones',
        code: {
          iosFilename: { swiftui: 'AppRouter.swift', uikit: 'AppCoordinator.swift' },
          androidFilename: { compose: 'AppNavHost.kt' },
          swiftUI: `struct DetailRoute: Hashable { let id: String }

NavigationStack(path: $path) {
    FeedView()
        .navigationDestination(for: DetailRoute.self) {
            DetailView(id: $0.id)
        }
}`,
          uiKit: `let detailVC = DetailViewController(id: item.id)
navigationController?.pushViewController(detailVC, animated: true)
// Pop back:
navigationController?.popViewController(animated: true)`,
          compose: `@Serializable data object Feed
@Serializable data class Detail(val id: String)

NavHost(navController, startDestination = Feed) {
    composable<Feed> {
        FeedScreen(onOpen = { navController.navigate(Detail(it)) })
    }
    composable<Detail> { entry ->
        DetailScreen(id = entry.toRoute<Detail>().id)
    }
}`,
          tokenPairs: [
            { ios: 'NavigationStack', iosUIKit: 'UINavigationController', android: 'NavHost' },
            { ios: 'Hashable route', android: '@Serializable route' },
            { ios: 'path.append(r)', iosUIKit: 'pushViewController', android: 'navController.navigate(r)' },
          ],
        },
      },
      {
        id: 'nav-system-back-phone',
        deckId: 'navigation',
        index: 2,
        eyebrow: 'Deck 6 · Universal Back',
        title: 'System & Predictive Back Gesture',
        caption:
          'Every Android screen can be popped by the system edge-swipe gesture. Intercept unsaved edits with `BackHandler(enabled)` and let Android preview the previous screen live.',
        iosTag: { swiftui: 'Edge swipe / .interactiveDismissDisabled', uikit: 'interactivePopGestureRecognizer' },
        androidTag: { compose: 'BackHandler / Predictive Back', views: 'OnBackPressedCallback' },
        gotchaOneLiner:
          'Only enable `BackHandler` when needed (`enabled = isDirty`) so Predictive Back animations stay smooth.',
        sceneId: 'nav-system-back-phone',
        code: {
          iosFilename: { swiftui: 'EditorView.swift', uikit: 'EditorVC.swift' },
          androidFilename: { compose: 'EditorScreen.kt', views: 'EditorFragment.kt' },
          swiftUI: `EditorSheet(draft: $draft)
    .interactiveDismissDisabled(hasUnsavedChanges)
    .alert("Discard draft?", isPresented: $showAlert) {
        Button("Discard", role: .destructive) { dismiss() }
    }`,
          uiKit: `navigationController?.interactivePopGestureRecognizer?.isEnabled =
    !hasUnsavedChanges`,
          compose: `BackHandler(enabled = hasUnsavedChanges) {
    showDiscardDialog = true
}
if (showDiscardDialog) {
    AlertDialog(
        onDismissRequest = { showDiscardDialog = false },
        confirmButton = { Button(onClick = onDiscard) { Text("Discard") } },
        text = { Text("Discard unsaved draft?") }
    )
}`,
          views: `requireActivity().onBackPressedDispatcher
    .addCallback(viewLifecycleOwner, object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() { showDiscardDialog() }
    })`,
          tokenPairs: [
            { ios: 'Edge swipe pop', android: 'System Back gesture' },
            { ios: 'interactiveDismissDisabled', android: 'BackHandler(enabled)' },
            { ios: 'Pop transition', android: 'Predictive Back' },
          ],
        },
      },
      {
        id: 'nav-sheets-phones',
        deckId: 'navigation',
        index: 3,
        eyebrow: 'Deck 6 · Modals & Sheets',
        title: 'ModalBottomSheet & Dialogs',
        caption:
          'SwiftUI `.sheet(isPresented:)` maps to Material 3 `ModalBottomSheet` driven by state—or a `dialog<Route>` destination inside `NavHost` when the modal needs its own `ViewModel`.',
        captionUIKit:
          'Replace `UISheetPresentationController` detents with Material 3 `ModalBottomSheet` and `rememberModalBottomSheetState(skipPartiallyExpanded = ...)`.',
        iosTag: { swiftui: '.sheet / .alert', uikit: 'UISheetPresentationController' },
        androidTag: { compose: 'ModalBottomSheet / AlertDialog' },
        gotchaOneLiner:
          'Reset your `showSheet` flag inside `onDismissRequest`—tapping the scrim or swiping back triggers it automatically.',
        sceneId: 'nav-sheets-phones',
        code: {
          iosFilename: { swiftui: 'FilterView.swift', uikit: 'FilterSheet.swift' },
          androidFilename: { compose: 'FilterSheet.kt' },
          swiftUI: `.sheet(isPresented: $showFilters) {
    FilterContent()
        .presentationDetents([.medium, .large])
}`,
          uiKit: `let vc = FilterViewController()
vc.sheetPresentationController?.detents = [.medium(), .large()]
present(vc, animated: true)`,
          compose: `if (showFilters) {
    ModalBottomSheet(
        onDismissRequest = { showFilters = false },
        sheetState = rememberModalBottomSheetState()
    ) {
        FilterContent(onApply = { showFilters = false })
    }
}`,
          tokenPairs: [
            { ios: '.sheet(isPresented:)', iosUIKit: 'UISheetPresentationController', android: 'ModalBottomSheet' },
            { ios: '.presentationDetents', android: 'rememberModalBottomSheetState' },
            { ios: '.alert(...)', android: 'AlertDialog' },
          ],
        },
      },
      {
        id: 'nav-deeplink-routing',
        deckId: 'navigation',
        index: 4,
        eyebrow: 'Deck 6 · Deep Links',
        title: 'App Links & navDeepLink Routing',
        caption:
          'Android verifies domains with `assetlinks.json` (like Apple’s AASA) and routes `Intent` URLs straight into `composable<Route>(deepLinks = ...)` with a synthetic back stack.',
        iosTag: { swiftui: '.onOpenURL / AASA', uikit: 'continue userActivity' },
        androidTag: { compose: 'navDeepLink + assetlinks.json' },
        gotchaOneLiner:
          'Set `android:autoVerify="true"` on your manifest `<intent-filter>` or HTTPS links fall back to a browser chooser.',
        sceneId: 'nav-deeplink-routing',
        code: {
          iosFilename: { swiftui: 'DeepLink.swift' },
          androidFilename: { compose: 'AppNavHost.kt' },
          swiftUI: `RootView()
    .onOpenURL { url in
        if let id = parseItemId(url) {
            path.append(DetailRoute(id: id))
        }
    }`,
          compose: `composable<Detail>(
    deepLinks = listOf(
        navDeepLink<Detail>(
            basePath = "https://shop.app/item"
        )
    )
) { entry ->
    DetailScreen(entry.toRoute<Detail>().id)
}`,
          tokenPairs: [
            { ios: 'apple-app-site-association', android: 'assetlinks.json' },
            { ios: 'Universal Link', android: 'Android App Link' },
            { ios: '.onOpenURL', android: 'navDeepLink + Intent' },
          ],
        },
      },
    ],
  },
  {
    id: 'architecture',
    number: 7,
    title: 'Architecture & Hilt DI',
    shortTitle: 'Architecture',
    tagline: 'Single-Activity UDF layers, Hilt scopes, compile-time wiring, and Gradle modules.',
    track: 'platform',
    accentHint: 'teal',
    iconName: 'Boxes',
    cards: [
      {
        id: 'arch-udf-layers',
        deckId: 'architecture',
        index: 1,
        eyebrow: 'Deck 7 · App Architecture',
        title: 'Single-Activity Layered UDF',
        caption:
          'Modern Android uses one `ComponentActivity` hosting `NavHost`. Data flows up from `DataSource` → `Repository` → `ViewModel` → UI; user events flow cleanly downward.',
        iosTag: { swiftui: 'App → View → VM → Repo', uikit: 'Coordinator + MVVM' },
        androidTag: { compose: '1 Activity → NavHost → VM → Repo' },
        gotchaOneLiner:
          'Keep `Activity` thin—put screen logic in `ViewModel` and data caching in `Repository`, never in composables.',
        sceneId: 'arch-udf-layers',
        code: {
          iosFilename: { swiftui: 'FeedLayer.swift' },
          androidFilename: { compose: 'FeedViewModel.kt' },
          swiftUI: `@Observable final class FeedVM {
    private let repo: FeedRepository
    var state: FeedState = .loading
    func refresh() async {
        state = await repo.loadFeed()
    }
}`,
          compose: `@HiltViewModel
class FeedViewModel @Inject constructor(
    private val repo: FeedRepository
) : ViewModel() {
    val state: StateFlow<FeedState> = repo.observeFeed()
        .stateIn(viewModelScope, WhileSubscribed(5_000), Loading)
}`,
          tokenPairs: [
            { ios: 'SwiftUI App + WindowGroup', android: 'Single ComponentActivity' },
            { ios: '@Observable VM', android: '@HiltViewModel' },
            { ios: 'Repository protocol', android: 'Repository interface' },
          ],
        },
      },
      {
        id: 'arch-hilt-scopes',
        deckId: 'architecture',
        index: 2,
        eyebrow: 'Deck 7 · DI Lifelines',
        title: 'Hilt Scope Lifelines',
        caption:
          'Hilt matches Android’s lifecycles: `@Singleton` spans the app, `@ActivityRetainedScoped` survives rotation, and `@ViewModelScoped` matches one screen’s `ViewModel`.',
        iosTag: { swiftui: '@Environment / Singleton', uikit: 'Container scopes' },
        androidTag: { compose: '@Singleton / @ViewModelScoped' },
        gotchaOneLiner:
          'Only scope objects that hold state or are expensive—unscoped `@Inject` bindings are cheaper and leak-proof.',
        sceneId: 'arch-hilt-scopes',
        code: {
          iosFilename: { swiftui: 'AppContainer.swift' },
          androidFilename: { compose: 'Scopes.kt' },
          swiftUI: `// Process-wide singleton:
final class AuthSession { static let shared = AuthSession() }
// Screen-scoped: owned by @State / ViewModel`,
          compose: `@Singleton
class AuthSession @Inject constructor()

@ViewModelScoped
class DraftValidator @Inject constructor()

@HiltViewModel
class EditVM @Inject constructor(
    val session: AuthSession,
    val validator: DraftValidator
) : ViewModel()`,
          tokenPairs: [
            { ios: 'App singleton', android: '@Singleton' },
            { ios: 'Rotation-safe scope', android: '@ActivityRetainedScoped' },
            { ios: 'Screen VM scope', android: '@ViewModelScoped' },
          ],
        },
      },
      {
        id: 'arch-di-wiring',
        deckId: 'architecture',
        index: 3,
        eyebrow: 'Deck 7 · Compile-Time Graph',
        title: 'Hilt @Inject, @Binds, and @Provides',
        caption:
          'Unlike runtime iOS containers or `@Environment`, Hilt verifies the entire dependency graph at compile time via KSP. Use `@Binds` for interfaces and `@Provides` for third-party builders.',
        iosTag: { swiftui: 'Protocol + @Environment', uikit: 'Init / Swinject' },
        androidTag: { compose: '@Inject / @Binds / @Provides' },
        gotchaOneLiner:
          'Prefer `@Binds` over `@Provides` when binding an interface to your own `@Inject` class—Hilt generates less code.',
        sceneId: 'arch-di-wiring',
        code: {
          iosFilename: { swiftui: 'UserRepo.swift' },
          androidFilename: { compose: 'DataModule.kt' },
          swiftUI: `protocol UserRepo { func fetch() async -> User }
struct LiveUserRepo: UserRepo {
    let client: HTTPClient
    func fetch() async -> User { /* ... */ }
}`,
          compose: `@Module @InstallIn(SingletonComponent::class)
abstract class DataModule {
    @Binds @Singleton
    abstract fun bindRepo(impl: LiveUserRepo): UserRepo
}
@Module @InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides @Singleton
    fun provideClient(): OkHttpClient = OkHttpClient()
}`,
          tokenPairs: [
            { ios: 'init(repo: UserRepo)', android: '@Inject constructor(repo: UserRepo)' },
            { ios: 'Protocol binding', android: '@Binds' },
            { ios: 'Factory closure', android: '@Provides' },
          ],
        },
      },
      {
        id: 'arch-multi-module',
        deckId: 'architecture',
        index: 4,
        eyebrow: 'Deck 7 · Modularity',
        title: 'Gradle :api & :impl Feature Modules',
        caption:
          'Gradle multi-module builds mirror SwiftPM packages. Splitting features into thin `:api` contracts and `:impl` modules unlocks parallel compilation and avoids full-app rebuilds.',
        iosTag: { swiftui: 'SwiftPM Packages', uikit: 'Frameworks / SwiftPM' },
        androidTag: { compose: ':feature:api + :feature:impl' },
        gotchaOneLiner:
          'Use `implementation(...)` by default in Gradle—only use `api(...)` when callers need the exposed types.',
        sceneId: 'arch-multi-module',
        code: {
          iosFilename: { swiftui: 'Package.swift' },
          androidFilename: { compose: 'build.gradle.kts' },
          swiftUI: `// Package.swift
.target(
    name: "CheckoutFeature",
    dependencies: ["CoreNetwork", "CartAPI"]
)`,
          compose: `// feature/checkout/impl/build.gradle.kts
dependencies {
    implementation(projects.feature.checkout.api)
    implementation(projects.feature.cart.api)
    implementation(projects.core.network)
}`,
          tokenPairs: [
            { ios: 'Package.swift', android: 'settings.gradle.kts' },
            { ios: 'Target dependency', android: 'implementation(projects.*)' },
            { ios: 'Public protocol target', android: ':feature:api module' },
          ],
        },
      },
    ],
  },
  {
    id: 'views-interop',
    number: 8,
    title: 'Legacy Views & Compose Interop',
    shortTitle: 'Views & Interop',
    tagline: 'ConstraintLayout, Fragment traps, RecyclerView, and leaf-to-root migration.',
    track: 'interop',
    accentHint: 'amber',
    iconName: 'ArrowLeftRight',
    cards: [
      {
        id: 'views-constraintlayout',
        deckId: 'views-interop',
        index: 1,
        eyebrow: 'Deck 8 · XML Layouts',
        title: 'ConstraintLayout vs. Auto Layout',
        caption:
          'In existing Android XML codebases, `ConstraintLayout` plays Auto Layout’s role. Setting width to `0dp` means “match constraints”—stretching cleanly between start and end pins.',
        captionUIKit:
          'Map `NSLayoutConstraint` anchors directly to `layout_constraintStart_toEndOf` attributes; `0dp` acts like pinning both leading and trailing anchors with no fixed width.',
        iosTag: { swiftui: 'Auto Layout (UIKit)', uikit: 'NSLayoutConstraint' },
        androidTag: { compose: 'Compose Column/Row', views: 'ConstraintLayout (0dp)' },
        gotchaOneLiner:
          'In `ConstraintLayout`, never use `match_parent` on children—always use `0dp` (match constraints) between anchors.',
        sceneId: 'views-constraintlayout',
        code: {
          iosFilename: { swiftui: 'CardLayout.swift', uikit: 'CardConstraints.swift' },
          androidFilename: { compose: 'CardRow.kt', views: 'card_row.xml' },
          swiftUI: `HStack(spacing: 12) {
    Avatar()
    Text(title).frame(maxWidth: .infinity, alignment: .leading)
    Badge()
}`,
          uiKit: `NSLayoutConstraint.activate([
    title.leadingAnchor.constraint(equalTo: avatar.trailingAnchor, constant: 12),
    title.trailingAnchor.constraint(equalTo: badge.leadingAnchor, constant: -12),
    title.centerYAnchor.constraint(equalTo: avatar.centerYAnchor)
])`,
          compose: `Row(verticalAlignment = Alignment.CenterVertically) {
    Avatar()
    Text(title, Modifier.weight(1f).padding(horizontal = 12.dp))
    Badge()
}`,
          views: `<TextView
    android:id="@+id/title"
    android:layout_width="0dp"
    android:layout_height="wrap_content"
    app:layout_constraintStart_toEndOf="@id/avatar"
    app:layout_constraintEnd_toStartOf="@id/badge"
    app:layout_constraintTop_toTopOf="@id/avatar" />`,
          tokenPairs: [
            { ios: 'leadingAnchor', iosUIKit: 'leadingAnchor', android: 'constraintStart_to*' },
            { ios: 'trailingAnchor', iosUIKit: 'trailingAnchor', android: 'constraintEnd_to*' },
            { ios: 'Flexible width', iosUIKit: 'Pinned leading+trailing', android: 'layout_width="0dp"' },
          ],
        },
      },
      {
        id: 'views-fragment-leak',
        deckId: 'views-interop',
        index: 2,
        eyebrow: 'Deck 8 · Legacy Gotcha',
        title: 'The Fragment Dual-Lifecycle Trap',
        caption:
          'Unlike `UIViewController`, a back-stacked `Fragment` outlives its `View` tree. Collect on `viewLifecycleOwner` and clear `_binding = null` to prevent view leaks.',
        iosTag: { swiftui: 'View lifecycle', uikit: 'UIViewController' },
        androidTag: { compose: 'No Fragments needed', views: 'viewLifecycleOwner + _binding = null' },
        gotchaOneLiner:
          'Always observe with `viewLifecycleOwner` and clear `_binding = null` in `onDestroyView()`.',
        sceneId: 'views-fragment-leak',
        code: {
          iosFilename: { swiftui: 'ProfileVC.swift', uikit: 'ProfileVC.swift' },
          androidFilename: { compose: 'ProfileScreen.kt', views: 'ProfileFragment.kt' },
          swiftUI: `// SwiftUI has no Fragment dual-lifecycle split.
// See UIKit lens for UIViewController comparison.`,
          uiKit: `final class ProfileVC: UIViewController {
    // View & VC share lifecycle while on nav stack
    override func viewDidLoad() {
        super.viewDidLoad()
        observeProfile()
    }
}`,
          compose: `// Pure Compose replaces Fragments with composables:
@Composable
fun ProfileScreen(vm: ProfileVM = hiltViewModel()) {
    val state by vm.state.collectAsStateWithLifecycle()
    ProfileContent(state)
}`,
          views: `private var _binding: FragmentProfileBinding? = null
private val binding get() = _binding!!

override fun onViewCreated(v: View, s: Bundle?) {
    viewLifecycleOwner.lifecycleScope.launch {
        viewLifecycleOwner.repeatOnLifecycle(STARTED) {
            vm.state.collect { binding.name.text = it.name }
        }
    }
}
override fun onDestroyView() { _binding = null; super.onDestroyView() }`,
          tokenPairs: [
            { ios: 'UIViewController', iosUIKit: 'UIViewController', android: 'Fragment (dual lifecycle)' },
            { ios: 'viewDidLoad', android: 'onViewCreated' },
            { ios: 'deinit', android: 'onDestroyView → _binding = null' },
          ],
        },
      },
      {
        id: 'views-recyclerview-pool',
        deckId: 'views-interop',
        index: 3,
        eyebrow: 'Deck 8 · Legacy Lists',
        title: 'RecyclerView + ListAdapter + DiffUtil',
        caption:
          '`RecyclerView` recycles off-screen `ViewHolder`s from a shared pool—just like `UICollectionView` reuse. Pair `ListAdapter` with `DiffUtil` for background diffs.',
        iosTag: { swiftui: 'List / LazyVStack', uikit: 'UICollectionViewDiffableDataSource' },
        androidTag: { compose: 'LazyColumn', views: 'ListAdapter + DiffUtil' },
        gotchaOneLiner:
          'Always pass a new list copy to `adapter.submitList(items.toList())`—mutating the same list skips diffing.',
        sceneId: 'views-recyclerview-pool',
        code: {
          iosFilename: { swiftui: 'FeedDiffable.swift', uikit: 'FeedDataSource.swift' },
          androidFilename: { compose: 'FeedList.kt', views: 'PostAdapter.kt' },
          swiftUI: `List(posts) { post in
    PostRow(post: post)
}`,
          uiKit: `var snapshot = NSDiffableDataSourceSnapshot<Section, Post>()
snapshot.appendSections([.main])
snapshot.appendItems(posts)
dataSource.apply(snapshot, animatingDifferences: true)`,
          compose: `LazyColumn {
    items(posts, key = { it.id }) { post ->
        PostRow(post)
    }
}`,
          views: `class PostAdapter : ListAdapter<Post, PostVH>(PostDiff) {
    override fun onBindViewHolder(vh: PostVH, pos: Int) =
        vh.bind(getItem(pos))
}
object PostDiff : DiffUtil.ItemCallback<Post>() {
    override fun areItemsTheSame(a: Post, b: Post) = a.id == b.id
    override fun areContentsTheSame(a: Post, b: Post) = a == b
}`,
          tokenPairs: [
            { ios: 'Identifiable', iosUIKit: 'UICollectionViewCell', android: 'RecyclerView.ViewHolder' },
            { ios: 'ForEach diff', iosUIKit: 'DiffableDataSource', android: 'ListAdapter + DiffUtil' },
            { ios: 'apply(snapshot)', android: 'submitList(list)' },
          ],
        },
      },
      {
        id: 'views-compose-interop-phones',
        deckId: 'views-interop',
        index: 4,
        eyebrow: 'Deck 8 · Bidirectional Bridge',
        title: 'ComposeView & AndroidView Bridges',
        caption:
          'Host Compose in XML with `ComposeView` (like `UIHostingController`), or embed a legacy Map/WebView in Compose via `AndroidView` (like `UIViewRepresentable`).',
        iosTag: { swiftui: 'UIHostingController / UIViewRepresentable', uikit: 'UIHostingController' },
        androidTag: { compose: 'ComposeView / AndroidView', views: 'ComposeView' },
        gotchaOneLiner:
          'Inside a `Fragment`, set `ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed` on `ComposeView`.',
        sceneId: 'views-compose-interop-phones',
        code: {
          iosFilename: { swiftui: 'WebBridge.swift', uikit: 'HostBridge.swift' },
          androidFilename: { compose: 'WebBridge.kt', views: 'LegacyFragment.kt' },
          swiftUI: `struct WebBox: UIViewRepresentable {
    let url: URL
    func makeUIView(context: Context) -> WKWebView { WKWebView() }
    func updateUIView(_ v: WKWebView, context: Context) {
        v.load(URLRequest(url: url))
    }
}`,
          uiKit: `let host = UIHostingController(rootView: BannerView())
addChild(host)
container.addSubview(host.view)
host.didMove(toParent: self)`,
          compose: `@Composable
fun WebBox(url: String) {
    AndroidView(
        factory = { ctx -> WebView(ctx) },
        update = { webView -> webView.loadUrl(url) }
    )
}`,
          views: `composeView.apply {
    setViewCompositionStrategy(
        ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed
    )
    setContent { AppTheme { BannerCard(state) } }
}`,
          tokenPairs: [
            { ios: 'UIHostingController', iosUIKit: 'UIHostingController', android: 'ComposeView' },
            { ios: 'UIViewRepresentable', android: 'AndroidView(factory, update)' },
            { ios: 'updateUIView', android: 'update = { view -> }' },
          ],
        },
      },
      {
        id: 'views-incremental-migration',
        deckId: 'views-interop',
        index: 5,
        eyebrow: 'Deck 8 · Safe Migration',
        title: 'Leaf-to-Root Incremental Migration',
        caption:
          'Never rewrite an app at once. Share one `ViewModel` + `StateFlow` across both XML Views and Compose screens, migrating leaf cards first, then screens, then `NavHost`.',
        iosTag: { swiftui: 'Shared @Observable VM', uikit: 'UIKit + SwiftUI hybrid' },
        androidTag: { compose: 'Shared ViewModel + StateFlow', views: 'Leaf → Screen → NavHost' },
        gotchaOneLiner:
          'Build new features 100% in Compose and share your `ViewModel` so migrating UI never breaks business logic.',
        sceneId: 'views-incremental-migration',
        code: {
          iosFilename: { swiftui: 'SharedVM.swift' },
          androidFilename: { compose: 'HybridScreen.kt', views: 'HybridFragment.kt' },
          swiftUI: `// Same @Observable ViewModel drives both UIKit & SwiftUI:
let vm = CheckoutViewModel()
let summary = UIHostingController(
    rootView: SummaryCard(vm: vm)
)`,
          compose: `// New Compose card shares the existing ViewModel:
@Composable
fun SummaryCard(vm: CheckoutViewModel) {
    val total by vm.total.collectAsStateWithLifecycle()
    Text("Total: $total")
}`,
          views: `// Legacy Fragment hosts one Compose card while keeping XML:
binding.summaryCompose.setContent {
    AppTheme { SummaryCard(vm = viewModel) }
}`,
          tokenPairs: [
            { ios: 'Shared Observable VM', android: 'Shared ViewModel' },
            { ios: 'Hybrid VC + Hosting', android: 'Fragment + ComposeView' },
            { ios: 'Full SwiftUI App', android: 'Single-Activity NavHost' },
          ],
        },
      },
    ],
  },
  {
    id: 'testing-tooling',
    number: 9,
    title: 'Testing & Tooling',
    shortTitle: 'Testing',
    tagline: 'Gradle version catalogs, virtual-time tests, Semantics Tree, and Layout Inspector.',
    track: 'platform',
    accentHint: 'blue-green',
    iconName: 'FlaskConical',
    cards: [
      {
        id: 'test-gradle-graph',
        deckId: 'testing-tooling',
        index: 1,
        eyebrow: 'Deck 9 · Build System',
        title: 'Gradle Kotlin DSL & Version Catalogs',
        caption:
          'Android builds live in `build.gradle.kts`—zero `.pbxproj` merge conflicts. Pin every dependency in `gradle/libs.versions.toml` with type-safe `libs.*` accessors.',
        iosTag: { swiftui: 'Xcode / Package.swift', uikit: '.xcodeproj + SwiftPM' },
        androidTag: { compose: 'build.gradle.kts + libs.versions.toml' },
        gotchaOneLiner:
          'Always run `./gradlew` (the wrapper), never global `gradle`, so CI and teammates share exact versions.',
        sceneId: 'test-gradle-graph',
        code: {
          iosFilename: { swiftui: 'Package.swift' },
          androidFilename: { compose: 'libs.versions.toml' },
          swiftUI: `// Package.swift
dependencies: [
    .package(url: "https://.../alamofire", from: "5.9.0")
]`,
          compose: `# gradle/libs.versions.toml
[versions]
composeBom = "2025.02.00"

[libraries]
compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
# build.gradle.kts: implementation(platform(libs.compose.bom))`,
          tokenPairs: [
            { ios: 'Package.swift', android: 'libs.versions.toml' },
            { ios: 'Xcode Schemes', android: 'Build Variants / Flavors' },
            { ios: 'xcodebuild', android: './gradlew assembleDebug' },
          ],
        },
      },
      {
        id: 'test-virtual-time',
        deckId: 'testing-tooling',
        index: 2,
        eyebrow: 'Deck 9 · Async Unit Tests',
        title: 'Virtual-Time Coroutine & Flow Tests',
        caption:
          '`runTest` swaps real `delay()` walls for instant virtual time—a 5s debounce test finishes in 2ms! Pair `StandardTestDispatcher` with Turbine’s `.test { awaitItem() }`.',
        iosTag: { swiftui: 'Swift Testing / XCTest', uikit: 'XCTestExpectation' },
        androidTag: { compose: 'runTest + Turbine' },
        gotchaOneLiner:
          'Never use `Thread.sleep` in coroutine tests—use `advanceUntilIdle()` or `advanceTimeBy(...)` inside `runTest`.',
        sceneId: 'test-virtual-time',
        code: {
          iosFilename: { swiftui: 'SearchVMTests.swift' },
          androidFilename: { compose: 'SearchVMTest.kt' },
          swiftUI: `@Test func searchDebounces() async {
    let vm = SearchVM(api: FakeAPI())
    vm.query = "kotlin"
    await vm.performSearch()
    #expect(vm.results.count == 2)
}`,
          compose: `@Test fun searchDebouncesInstantly() = runTest {
    val vm = SearchVM(FakeApi())
    vm.results.test {
        vm.onQuery("kotlin")
        advanceTimeBy(300) // Virtual 300ms -> 0ms real wait
        assertEquals(2, awaitItem().size)
    }
}`,
          tokenPairs: [
            { ios: '@Test async', iosUIKit: 'XCTestExpectation', android: 'runTest { }' },
            { ios: 'Clock mock', android: 'StandardTestDispatcher' },
            { ios: 'AsyncSequence test', android: 'Turbine .test { awaitItem() }' },
          ],
        },
      },
      {
        id: 'test-semantics-tree',
        deckId: 'testing-tooling',
        index: 3,
        eyebrow: 'Deck 9 · UI Testing',
        title: 'Compose Semantics Tree & testTag',
        caption:
          'Compose tests query the Semantics Tree (the TalkBack accessibility tree), not pixels. Match by text or `Modifier.testTag(...)`—even fast on the JVM.',
        iosTag: { swiftui: 'XCUITest / accessibilityIdentifier', uikit: 'XCUIApplication' },
        androidTag: { compose: 'createComposeRule + testTag', views: 'Espresso' },
        gotchaOneLiner:
          'Prefer querying by visible text or `contentDescription` first—it verifies accessibility and UI behavior together.',
        sceneId: 'test-semantics-tree',
        code: {
          iosFilename: { swiftui: 'CartUITest.swift' },
          androidFilename: { compose: 'CartScreenTest.kt' },
          swiftUI: `let app = XCUIApplication()
app.buttons["checkout_btn"].tap()
XCTAssertTrue(app.staticTexts["Order Placed"].exists)`,
          compose: `@get:Rule val rule = createComposeRule()

@Test fun checkoutShowsConfirmation() {
    rule.setContent { CartScreen(vm = fakeVm) }
    rule.onNodeWithTag("checkout_btn").performClick()
    rule.onNodeWithText("Order Placed").assertIsDisplayed()
}`,
          tokenPairs: [
            { ios: 'accessibilityIdentifier', android: 'Modifier.testTag("...")' },
            { ios: 'XCUIApplication', android: 'createComposeRule()' },
            { ios: '.tap()', android: '.performClick()' },
          ],
        },
      },
      {
        id: 'test-layout-inspector',
        deckId: 'testing-tooling',
        index: 4,
        eyebrow: 'Deck 9 · Live Profiling',
        title: 'Layout Inspector & Recomposition Counts',
        caption:
          'Android Studio’s Layout Inspector combines Xcode’s View Debugger with live **recomposition** vs. **skip** counters on every composable—exposing runaway redraws in seconds.',
        iosTag: { swiftui: 'Xcode View Debugger + Self._printChanges()', uikit: 'Xcode View Debugger' },
        androidTag: { compose: 'Layout Inspector (Recompose / Skip)' },
        gotchaOneLiner:
          'Green skip counts prove healthy stability; climbing red recomposition counts pinpoint state leaks.',
        sceneId: 'test-layout-inspector',
        code: {
          iosFilename: { swiftui: 'DebugView.swift' },
          androidFilename: { compose: 'RowCard.kt' },
          swiftUI: `struct RowCard: View {
    let title: String
    var body: some View {
        let _ = Self._printChanges() // Console diff trace
        Text(title)
    }
}`,
          compose: `// Open: Android Studio -> Tools -> Layout Inspector
// Enable: "Show Recomposition Counts"
@Composable
fun RowCard(title: String) {
    // Inspector badge: [Recomposed: 1 | Skipped: 14]
    Text(title)
}`,
          tokenPairs: [
            { ios: 'Xcode View Debugger', android: 'Layout Inspector' },
            { ios: 'Self._printChanges()', android: 'Live Recompose / Skip counts' },
            { ios: 'Instruments', android: 'Android Studio Profiler' },
          ],
        },
      },
    ],
  },
];
