# Graph Report - Website  (2026-12-14)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 4965 nodes · 14351 edges · 221 communities (148 shown, 73 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1276 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `034bc2c5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- vision_wasm_internal.js
- loveaCanvasBridge.ts
- GuestEntity
- tools.jackson.databind.ObjectMapper
- WeddingInvitationRepository
- ensureChrome
- BusinessValidationException
- LoveaEditorPage.tsx
- EditorMedia
- AdminCoreDatabaseTest.java
- UserRepository
- AdminCommerceService
- sourceTemplateRuntime.ts
- getStoredToken
- loveaAutosave.ts
- OAuthAccountServiceTest.java
- catalogData.ts
- PlansPage.tsx
- ChineseLuxuryInvitation.tsx
- WeddingTemplate
- ref_node_assert
- uuid
- PricingOrderEntity
- org.junit.jupiter.api.Test
- ApiResponse
- OAuthAccountService
- org.springframework.transaction.annotation.Transactional
- AdminAuthApp.tsx
- HomePage.tsx
- OwnerSetupCommand
- AdminStoreContext.tsx
- org.springframework.stereotype.Service
- UserEntity
- .saveDraft
- OwnerWorkspace.tsx
- templateDomSync.ts
- GlobalExceptionHandler
- AdminAuthService
- WeddingInvitationEntity
- org.springframework.http.ResponseEntity
- AdminCommerceDatabaseTest
- ref_react
- ref_node_path
- formatters.ts
- tools.jackson.databind.JsonNode
- WeddingInvitationService
- editorEvents.ts
- org.springframework.web.bind.annotation.RestController
- AdminCoreService
- .resolveUser
- SupportPage.tsx
- AppRouter.tsx
- animationEngine.ts
- servePublishedSite.mjs
- JwtService
- dashboardData.ts
- LoveaFeedPreview
- steps
- build-full-catalog.mjs
- admin/package.json
- web/package.json
- LoveaFeedPreview.tsx
- LoveaBrand
- Header.tsx
- .validatePublish
- OAuthSecurityFlowTest
- common.ps1
- .login
- org.springframework.web.bind.annotation.GetMapping
- InvitationRevisionEntity
- .publishInvitation
- InvitationVersions
- WeddingTemplateEntity
- V22__admin_commerce_finance.sql
- jakarta.servlet.http.HttpServletRequest
- PublicInvitationEngagement.tsx
- LoveaImage
- legacyTemplatesPlugin.ts
- AdminOwnerSecurityService
- InvitationViewPage.tsx
- AdminCrypto
- .run
- compilerOptions
- compilerOptions
- scripts
- AdminCommerceController
- verify-c42-seven-repairs.cjs
- SavedTemplateController
- V1__init_schema.sql
- CatalogPage.tsx
- TemplateCollectionPage
- qrCode.ts
- PlatformMaintenanceInterceptor.java
- EditorGuestsPanel.tsx
- initialize
- installWeddingCoverV5
- editorHistory.ts
- compilerOptions
- compilerOptions
- WeddingInvitationServiceTest
- AdminSecurityChainTest
- Config
- ref_fs
- users
- postgres
- applyTemplateLayoutCorrections
- loveaSaveSupport.ts
- prune-replaced-template-images.mjs
- run-postpatch-benchmark.js
- CreateInvitationRequest.java
- OAuthClientRegistry
- TemplateEditorPage
- abort
- guestCsv.ts
- V24__account_packages_and_pricing_policy.sql
- admin-brand.test.mjs
- ExceptionInfo
- templateFontLoader.ts
- Override
- JwtAuthoritySecurityTest
- createCardPreviewCoordinator
- loveaPreviewMetadata.ts
- AdminOperationsSupport
- installCollectionEntryCover
- ref_path
- inspect-sample-overlap.js
- RsvpController
- .completeWorkspaceSecurityAndBrowserFixture
- AdminOwnerDatabaseTest
- run-baseline-benchmark.js
- app
- jpa
- createWasm
- layout-assertions.js
- cookie
- @playwright/test
- faceCrop.ts
- installArchivedInteractions
- verify-c42-typography.js
- OAuthClientRegistryTest
- PlanFeatureException
- verify.cjs
- .oxlintrc.json
- scripts
- test-cl-parser.js
- verify-c42-click-opening.cjs
- verify-catalog-hover-scroll.cjs
- verify-demo-input-opening.cjs
- verify-detail-cover-load.cjs
- verify-detail-preview.cjs
- verify-floating-preview-wishes.cjs
- verify-lovea-references.cjs
- verify-shared-preview-messages.cjs
- verify-template-collections.cjs
- spring
- oauth
- scripts
- makeEntry
- find-all-dupe-nodes.js
- find-inline-pc.js
- inspect-template-structure.js
- test-parse-lovea.js
- SepayWebhookController
- WeddingInvitationApplication.java
- admin
- datasource
- V23__admin_operations_security.sql
- init
- makeBlendState
- makeVertexAttributes
- flyway
- multipart
- exceljs
- getFullscreenElement
- run
- makeColorAttachments
- oauth_identities
- editor_media
- invitation_revisions
- V27__customer_login_rate_limit.sql
- V28__revoked_customer_tokens.sql
- .session
- admin/tsconfig.json
- syncfs
- web/tsconfig.json
- setup-owner.ps1
- BindingError
- convertReturnValue
- EmscriptenEH
- exitFullscreen
- ExitStatus
- fromWireType
- makeDepthStencilState
- registerType
- ___syscall_utimensat
- V11__add_user_avatar_url.sql
- V12__separate_invitation_versions.sql
- V14__template_editor_manifests.sql
- V17__unify_lovea_template_brand.sql
- readdir
- vn.thiepcuoi:wedding-invitation-api

## God Nodes (most connected - your core abstractions)
1. `ApiResponse` - 135 edges
2. `WeddingInvitationEntity` - 133 edges
3. `LoveaEditorWorkspace()` - 97 edges
4. `AdminCommerceService` - 93 edges
5. `WeddingTemplateEntity` - 80 edges
6. `PlanEntitlementService` - 71 edges
7. `UserEntity` - 67 edges
8. `WeddingInvitationRepository` - 61 edges
9. `GuestEntity` - 59 edges
10. `UserRepository` - 48 edges

## Surprising Connections (you probably didn't know these)
- `verifySourceHash()` --calls--> `resolveCleanTemplateImageUrl()`  [EXTRACTED]
  tests/layout-qa/verify-clean-images.mjs → fe/web/src/features/invitation/templateCleanImages.ts
- `walk()` --calls--> `resolveCleanTemplateImageUrl()`  [EXTRACTED]
  scripts/prune-replaced-template-images.mjs → fe/web/src/features/invitation/templateCleanImages.ts
- `exitFullscreen()` --indirect_call--> `document()`  [INFERRED]
  fe/web/public/vendor/face-detection/vision_wasm_internal.js → tests/brand/preview-metadata.test.mjs
- `CatalogRow` --references--> `WeddingTemplate`  [EXTRACTED]
  fe/web/src/services/publicTemplateRegistry.ts → fe/web/src/types/domain.ts
- `GuidePageProps` --references--> `WeddingTemplate`  [EXTRACTED]
  fe/web/src/pages/GuidePage.tsx → fe/web/src/types/domain.ts

## Import Cycles
- 2-file cycle: `fe/web/src/features/invitation/animations/animationRegistry.ts -> fe/web/src/features/invitation/animations/transitionKey.ts -> fe/web/src/features/invitation/animations/animationRegistry.ts`

## Communities (221 total, 73 thin omitted)

### Community 1 - "loveaCanvasBridge.ts"
Cohesion: 0.04
Nodes (80): checkPerTemplateScrollReveals(), syncBespokeEntryCoverNames(), getTemplateFontState(), colorChannels(), computedStyle(), getInvitationSurroundForeground(), contrast(), luminance() (+72 more)

### Community 2 - "GuestEntity"
Cohesion: 0.04
Nodes (15): OAuthAccountService, OAuthIdentityRepository, AuthService, JwtAuthenticationFilter, JwtService, RevokedCustomerTokens, PlanConfiguration, UserRepository (+7 more)

### Community 4 - "WeddingInvitationRepository"
Cohesion: 0.04
Nodes (82): readTemplatePreviewMetadata(), getSourceTemplate(), detectTemplateSlugFromDoc(), getTemplateImageOverrides(), getWeddingCoverV5(), splitCoupleText(), eventBoundSharedData(), googleWeddingCalendarUrl() (+74 more)

### Community 5 - "ensureChrome"
Cohesion: 0.05
Nodes (8): OAuthAccountServiceTest, OAuthClientRegistryTest, OAuthSecurityFlowTest, JwtAuthoritySecurityTest, JwtSecretIsolationTest, OrderControllerSecurityTest, PlanPolicyTest, OwnerRsvpSecurityTest

### Community 6 - "BusinessValidationException"
Cohesion: 0.05
Nodes (11): EditorMedia, EditorMediaRepository, MediaFiles, Checked, MediaReadTokens, MediaService, Content, LibraryPage (+3 more)

### Community 7 - "LoveaEditorPage.tsx"
Cohesion: 0.05
Nodes (63): AccountAvatar(), photoUrl(), AccountDashboard(), DashboardWorkspace(), edit(), favorite(), Props, combineDashboardInvitations() (+55 more)

### Community 8 - "EditorMedia"
Cohesion: 0.04
Nodes (59): http, testPage(), ensureChrome(), http, isChromeRunning(), { spawn }, stopChrome(), http (+51 more)

### Community 9 - "AdminCoreDatabaseTest.java"
Cohesion: 0.09
Nodes (5): SecurityConfig, ResourceNotFoundException, GuestRepository, InvitationFeaturesController, WeddingInvitationRepository

### Community 10 - "UserRepository"
Cohesion: 0.05
Nodes (4): AdminCoreDatabaseTest, AccountStatusMigrationTest, QuickPhotosGuestDatabaseTest, EditorDatabaseFlowTest

### Community 11 - "AdminCommerceService"
Cohesion: 0.05
Nodes (55): setTemplateAudioMuted(), equalDesignState(), equalValue(), expandDateBindings(), sharedPatchBindings(), EditorCoupleFields(), EXTENDED_COUPLE_FIELDS, EditorGuidedNavigation() (+47 more)

### Community 12 - "sourceTemplateRuntime.ts"
Cohesion: 0.08
Nodes (60): EditorCloudConflict(), adoptGuestEditorCopy(), hasGuestEditorPage(), hasLegacyEditorPage(), readGuest(), readLegacy(), recoverLegacyEditorCopy(), loadEditorRoute() (+52 more)

### Community 13 - "getStoredToken"
Cohesion: 0.14
Nodes (42): SubNavTabs(), SubTabItem, EmptyState(), GlassSegmented(), SegmentedOption, ReasonAction(), BadgeTone, StatusBadge() (+34 more)

### Community 14 - "loveaAutosave.ts"
Cohesion: 0.08
Nodes (5): SubmitRsvpRequest, GuestResponseEntity, GuestResponseRepository, RsvpService, RsvpPolicyTest

### Community 15 - "OAuthAccountServiceTest.java"
Cohesion: 0.07
Nodes (46): active, syncEditorCountdown(), cleanup(), tick(), weddingCountdown(), EditorEventBinding(), EVENT_FIELDS, escapeIcs() (+38 more)

### Community 17 - "PlansPage.tsx"
Cohesion: 0.07
Nodes (49): SUPPORT_PROCESS_STEPS, SupportProcessStep, OPENING_TABS, parseStyleParam(), SORT_OPTIONS, TemplatesPage(), COLOR_CATEGORY_OPTIONS, COLOR_LABEL_MAP (+41 more)

### Community 18 - "ChineseLuxuryInvitation.tsx"
Cohesion: 0.08
Nodes (6): CreateOrderRequest, OrderResponse, PricingOrderEntity, PricingOrderRepository, OrderService, OrderServiceSecurityTest

### Community 19 - "WeddingTemplate"
Cohesion: 0.07
Nodes (30): ConfirmInline(), SETTINGS_TABS, SettingsGeneralPage(), menuGroups, EditorToolbarProps, SupportPage(), commit(), setInput() (+22 more)

### Community 20 - "ref_node_assert"
Cohesion: 0.08
Nodes (47): BankAccountItem, CeremonyEventItem, DEFAULT_GALLERY_PHOTOS, DEFAULT_TIMELINE_SUGGESTIONS, DRESSCODE_PRESETS, extractShortName(), getTemplateEditorData(), INITIAL_EDITOR_DATA (+39 more)

### Community 21 - "uuid"
Cohesion: 0.10
Nodes (37): SaveTemplateButton(), toggle(), AccountPackagePanel(), date(), DashboardOverview(), DashboardSettings(), Analytics, InvitationAnalyticsPanel() (+29 more)

### Community 22 - "PricingOrderEntity"
Cohesion: 0.06
Nodes (23): fs, path, web, assert, app, assert, assert, assert (+15 more)

### Community 23 - "org.junit.jupiter.api.Test"
Cohesion: 0.09
Nodes (38): Props, SocialSignIn(), callbackMessages, useSocialSignIn(), dismissError(), start(), formatVnd(), loveaMedia (+30 more)

### Community 24 - "ApiResponse"
Cohesion: 0.07
Nodes (36): benefits, HomeReferenceBenefits(), HomeReferenceEditor(), HomeReferenceEvents(), HomeReferenceFaq(), HomeReferenceFinalCta(), HomeReferenceIntro(), HomeReferencePricing() (+28 more)

### Community 25 - "OAuthAccountService"
Cohesion: 0.08
Nodes (5): BusinessValidationException, WeddingInvitationMapper, EditorManifestInitializer, TemplateDataInitializer, WeddingTemplateRepository

### Community 26 - "org.springframework.transaction.annotation.Transactional"
Cohesion: 0.07
Nodes (40): CoverPhase, LiveInvitationStageProps, PLAN_FEATURES, DEFAULT_LAYOUT_SECTIONS, OPENING_EFFECT_LABELS, SCROLL_EFFECT_LABELS, PlanDetailPage(), EditorTab (+32 more)

### Community 27 - "AdminAuthApp.tsx"
Cohesion: 0.12
Nodes (4): PublicInvitationBrandingController, PlanEntitlementService, TypeReference<LinkedHashMap<String,Object>>, InvitationFeatureEndpointsTest

### Community 28 - "HomePage.tsx"
Cohesion: 0.11
Nodes (8): AdminAuditService, AdminAuthRepository, Session, AdminAuthService, Enrollment, Issued, SessionView, User

### Community 29 - "OwnerSetupCommand"
Cohesion: 0.11
Nodes (8): OwnerSetupCommand, Existing, Result, SetupRequest, OwnerSetupCommandTest, OwnerSetupDatabaseTest, SchemaWork, LoveaBrandDatabaseTest

### Community 30 - "AdminStoreContext.tsx"
Cohesion: 0.10
Nodes (3): InvitationDraftSnapshot, WeddingInvitationEntity, InvitationDraftSnapshotTest

### Community 32 - "org.springframework.stereotype.Service"
Cohesion: 0.08
Nodes (27): App(), AdminApiError, adminAuthApi, anonymousSession, MfaEnrollment, MfaResult, OwnerDashboard, OwnerProfile (+19 more)

### Community 33 - "UserEntity"
Cohesion: 0.09
Nodes (30): DEMO_SUBMIT_MESSAGE, installDemoFormGuard(), blocked(), showNotice(), isDialogForm(), isSubmitTriggerButton(), DEFAULT_WISHES, GuestWish (+22 more)

### Community 34 - ".saveDraft"
Cohesion: 0.10
Nodes (5): AdminOperationsAdvice, AdminAuthAdvice, BusinessException, GlobalExceptionHandler, PlanExceptionHandler

### Community 35 - "OwnerWorkspace.tsx"
Cohesion: 0.08
Nodes (30): InvitationDemoModal(), LoveaFeedPreview, activeDialogs, lockBody(), ModalSurface(), TemplateCardLivePreview(), TemplatePreviewMetadata, DashboardCollections() (+22 more)

### Community 36 - "templateDomSync.ts"
Cohesion: 0.11
Nodes (5): AuthResponse, UserResponse, UserEntity, AuthProfileAvatarTest, LockedAccountLoginTest

### Community 37 - "GlobalExceptionHandler"
Cohesion: 0.09
Nodes (22): CardPreviewControls(), motionListeners, motionQuery(), notifyMotion(), subscribeMotion(), cardPreviewCoordinator, PreviewPhase, useCardPreview() (+14 more)

### Community 39 - "WeddingInvitationEntity"
Cohesion: 0.09
Nodes (3): AdminCommerceDatabaseTest, Fixture, Work

### Community 41 - "org.springframework.http.ResponseEntity"
Cohesion: 0.15
Nodes (4): AdminWorkspaceController, AdminCoreService, tools.jackson.core.type.TypeReference<Map<String,Object>>, AdminAuthFailure

### Community 42 - "AdminCommerceDatabaseTest"
Cohesion: 0.11
Nodes (4): AdminTemplateConfig, AdminTemplateDocument, AdminTemplatePublicController, AdminTemplateConfigTest

### Community 43 - "ref_react"
Cohesion: 0.06
Nodes (28): code, dist, javascriptFiles(), appRoot, path, resolveRecordedPath(), workspaceRoot, aliases (+20 more)

### Community 44 - "ref_node_path"
Cohesion: 0.08
Nodes (21): PublicRouteState(), HeaderProps, nav, AccountMenu(), CatalogCinematicHero(), quick, CatalogDiscoveryControls(), CatalogResultsToolbar() (+13 more)

### Community 45 - "formatters.ts"
Cohesion: 0.09
Nodes (24): BESPOKE_ENTRY_COVER_SLUGS, BespokeEntryCoverNames, installBespokeEntryCover(), COLLECTION_ENTRY_COVER_SLUGS, hasCollectionEntryCover(), installL53Envelope(), read(), sync() (+16 more)

### Community 46 - "tools.jackson.databind.JsonNode"
Cohesion: 0.11
Nodes (8): OAuthHandoff, Pending, OAuthLoginHandlers, OAuthProperties, Provider, OAuthControllerTest, OAuthHandoffTest, OAuthLoginHandlersTest

### Community 47 - "WeddingInvitationService"
Cohesion: 0.09
Nodes (6): CustomerLoginRateLimiter, WeddingTemplateMapper, WeddingTemplateService, CustomerLoginRateLimiterTest, TemplateBrandCompatibilityTest, WeddingTemplatePaginationTest

### Community 48 - "editorEvents.ts"
Cohesion: 0.10
Nodes (25): App(), AboutPage, AccountDashboard, AccountPage, AppContent(), handleSelectTemplate(), AppRouter(), AuthenticatedEditor() (+17 more)

### Community 49 - "org.springframework.web.bind.annotation.RestController"
Cohesion: 0.12
Nodes (3): InvitationRevisionResponse, WeddingInvitationService, InvitationEntitlementGuardTest

### Community 50 - "AdminCoreService"
Cohesion: 0.11
Nodes (3): PublishInvitationRequest, ExternalMusicPolicyTest, InvitationVersionSafetyTest

### Community 51 - ".resolveUser"
Cohesion: 0.12
Nodes (20): prepareLoveaPreviewHtml(), resolveCleanTemplateImageUrl(), rewriteCleanTemplateImageUrls(), TemplateImageOverride, TemplateImageOverrides, canonicalLoveaAssetPath(), legacyTemplatesMiddlewarePlugin(), createLegacyMiddleware() (+12 more)

### Community 52 - "SupportPage.tsx"
Cohesion: 0.18
Nodes (4): OAuthController, PublicGuestController, PricingPlanController, WeddingTemplateController

### Community 53 - "AppRouter.tsx"
Cohesion: 0.11
Nodes (24): AnimationEngineOptions, AnimationSession, applyPerTemplateAnimations(), bindNodes(), resolveRawConfig(), check(), handleCoverOpen(), initialize() (+16 more)

### Community 54 - "animationEngine.ts"
Cohesion: 0.11
Nodes (4): OAuthSecurityConfig, AuthorizationRequestRepository<>, OAuth2AuthorizedClientRepository, OncePerRequestFilter

### Community 55 - "servePublishedSite.mjs"
Cohesion: 0.06
Nodes (30): args, inputs, integration, spec, default, prompt, type, any (+22 more)

### Community 56 - "JwtService"
Cohesion: 0.13
Nodes (4): AdminCrypto, AdminWorkspaceDatabaseTest, Client, AdminCryptoTest

### Community 57 - "dashboardData.ts"
Cohesion: 0.11
Nodes (12): normalizePublicOrigin(), editorManifestPlugin(), injectInvitationMetadata(), injectPublicSiteOrigin(), invitationSharePlugin(), configuredOrigin(), middleware(), dist (+4 more)

### Community 58 - "LoveaFeedPreview"
Cohesion: 0.10
Nodes (20): applyCoverCatalogUpdates(), archivedTemplatesDir, canonicalTemplateUrl(), catalog, curatedById, __dirname, frontendPath, modes (+12 more)

### Community 59 - "steps"
Cohesion: 0.10
Nodes (3): AdminOperationsSupport, PricingPlanResponse, OwnerPackageController

### Community 60 - "build-full-catalog.mjs"
Cohesion: 0.12
Nodes (3): RevisionConflictException, InvitationVersions, InvitationGiftSafetyTest

### Community 61 - "admin/package.json"
Cohesion: 0.17
Nodes (3): CanvasDocumentEngine, CanvasEngineCompatibilityTest, InvitationEventValidationTest

### Community 62 - "web/package.json"
Cohesion: 0.13
Nodes (17): copyrightYear, Footer(), AboutFooter(), copyrightYear, footerGroups, AccountFooter(), copyrightYear, copyrightYear (+9 more)

### Community 63 - "LoveaFeedPreview.tsx"
Cohesion: 0.16
Nodes (19): Find-SpecifyRoot(), Format-SpecKitCommand(), Get-CurrentBranch(), Get-FeaturePathsEnv(), Get-InvokeSeparator(), Get-NormalizedPriority(), Get-Python3Command(), Get-RepoRoot() (+11 more)

### Community 68 - "common.ps1"
Cohesion: 0.13
Nodes (23): idx_pricing_orders_user_id, pricing_orders, capital_fundings, commerce_evidence_refs, finance_ledger, idx_finance_ledger_created, idx_order_refunds_order, idx_pricing_orders_status_created (+15 more)

### Community 69 - ".login"
Cohesion: 0.10
Nodes (24): devDependencies, oxlint@^1.89.0, @types/node@^24.19.2, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@~7.0.2, vite@^8.3.5, @vitejs/plugin-react@^6.1.2 (+16 more)

### Community 70 - "org.springframework.web.bind.annotation.GetMapping"
Cohesion: 0.29
Nodes (3): AdminAuthController, Code, Login

### Community 71 - "InvitationRevisionEntity"
Cohesion: 0.14
Nodes (17): readEditorTextOverflow(), bindLoveaEditorEvents(), handleClick(), handleDoubleClick(), handleBlur(), handleMouseOver(), handlePointerDown(), handlePointerMove() (+9 more)

### Community 72 - ".publishInvitation"
Cohesion: 0.24
Nodes (4): WeddingInvitationController, CreateInvitationRequest, InvitationResponse, SaveInvitationRequest

### Community 73 - "InvitationVersions"
Cohesion: 0.25
Nodes (3): AdminOwnerSecurityService, AdminRateLimiter, Window

### Community 74 - "WeddingTemplateEntity"
Cohesion: 0.13
Nodes (4): PublicPlatformController, PublicGuestResponse, OrderController, ProbeController

### Community 75 - "V22__admin_commerce_finance.sql"
Cohesion: 0.15
Nodes (3): InvitationRevisionEntity, InvitationRevisionRepository, InvitationRevisionStore

### Community 77 - "PublicInvitationEngagement.tsx"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 78 - "LoveaImage"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 79 - "legacyTemplatesPlugin.ts"
Cohesion: 0.10
Nodes (20): description, name, private, scripts, build, build:admin, build:be, build:web (+12 more)

### Community 81 - "InvitationViewPage.tsx"
Cohesion: 0.15
Nodes (6): GuestController, BulkLinksRequest, GuestImportResult, GuestPage, GuestResponse, GuestSentRequest

### Community 82 - "AdminCrypto"
Cohesion: 0.13
Nodes (19): dependencies, lucide-react@^1.67.0, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, @tailwindcss/vite@^4.3.4, react, name (+11 more)

### Community 83 - ".run"
Cohesion: 0.18
Nodes (11): AboutBrandSections(), audience, SectionHeading(), values, ABOUT_MEDIA, AboutCinematicHero(), AboutEditorShowcase(), editorColors (+3 more)

### Community 84 - "compilerOptions"
Cohesion: 0.11
Nodes (16): approved, assets, originals, publicDir, qr, restored, root, assert (+8 more)

### Community 85 - "compilerOptions"
Cohesion: 0.25
Nodes (3): Account, Mfa, AdminAuthServiceTest

### Community 86 - "scripts"
Cohesion: 0.14
Nodes (6): AuthController, LoginRequest, RegisterRequest, GuestImportPreview, MediaController, MediaAssetResponse

### Community 88 - "verify-c42-seven-repairs.cjs"
Cohesion: 0.17
Nodes (15): guest_responses_public_wishes_idx, idx_guests_invitation_created, guest_responses, guests, idx_guest_responses_invitation_id, idx_guests_invitation_id, idx_wedding_invitations_slug, idx_wedding_invitations_user_id (+7 more)

### Community 89 - "SavedTemplateController"
Cohesion: 0.26
Nodes (3): CreateGuestRequest, GuestImportRequest, GuestOperationsTest

### Community 92 - "TemplateCollectionPage"
Cohesion: 0.21
Nodes (12): adminRequest(), PackageDetails, Metrics, PackageMetrics(), PlansListPage(), SupportTicketQueue(), Ticket, AdminStoreProvider() (+4 more)

### Community 93 - "qrCode.ts"
Cohesion: 0.15
Nodes (17): dependencies, exceljs@^4.4.0, html-to-image@^1.11.13, @mediapipe/tasks-vision@1.3.0, @nghiavuive/lunar_date_vi@2.0.1, react@^19.3.1, tailwindcss@^4.3.4, react (+9 more)

### Community 94 - "PlatformMaintenanceInterceptor.java"
Cohesion: 0.16
Nodes (12): installWeddingCoverV5(), finish(), fit(), isReducedMotion(), makeImage(), material(), open(), anim() (+4 more)

### Community 95 - "EditorGuestsPanel.tsx"
Cohesion: 0.15
Nodes (16): ALIGNMENT_POSITIONS, buildMatrix(), drawFinder(), setFunc(), CAPACITY_L, EC_CODEWORDS_L, encodeBytesToCodewords(), getTotalDataCodewords() (+8 more)

### Community 97 - "installWeddingCoverV5"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 98 - "editorHistory.ts"
Cohesion: 0.23
Nodes (17): change(), fail(), initialize(), cancel(), canPlay(), mediaStarted(), mute(), open() (+9 more)

### Community 99 - "compilerOptions"
Cohesion: 0.17
Nodes (16): countByKey(), parseColorParam(), parseEventSubParam(), parseOpeningParam(), parseOpeningTypeParam(), parseSubStyleParam(), TemplateCollectionPage(), handleResetFilters() (+8 more)

### Community 100 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 102 - "AdminSecurityChainTest"
Cohesion: 0.12
Nodes (9): fs, fs, html, fs, content, fs, fs, html (+1 more)

### Community 104 - "ref_fs"
Cohesion: 0.22
Nodes (12): users, admin_auth_sessions, admin_auth_sessions_user_active, admin_mfa_credentials, admin_recovery_codes, admin_recovery_codes_user, admin_security_audit, admin_security_audit_time (+4 more)

### Community 105 - "users"
Cohesion: 0.13
Nodes (14): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, TZ, container_name, environment, image, ports (+6 more)

### Community 106 - "postgres"
Cohesion: 0.19
Nodes (10): AdminShell(), ADMIN_NAVIGATION, AdminNavigationItem, AdminSearchResult, AdminShellFrame(), AdminShellFrameProps, AdminShellToast, Box (+2 more)

### Community 107 - "applyTemplateLayoutCorrections"
Cohesion: 0.31
Nodes (13): applyTemplateLayoutCorrections(), applyDepthOrder(), calendarWeekdays(), clean(), countdownFrame(), footerScrim(), lockStaticVisible(), luxuryGiftCard() (+5 more)

### Community 108 - "loveaSaveSupport.ts"
Cohesion: 0.14
Nodes (14): app, archive, candidates, cleaned, inside(), manifestFile, modified, protectedUrls (+6 more)

### Community 109 - "prune-replaced-template-images.mjs"
Cohesion: 0.23
Nodes (13): CHAR_WIDTH_WEIGHTS, estimateTextWidth(), FONT_FAMILY_FACTORS, parseCineLoveDOM(), parseStyleString(), simulateTextWrap(), applyEngineAndFixes(), BASE_DIR (+5 more)

### Community 110 - "run-postpatch-benchmark.js"
Cohesion: 0.24
Nodes (3): AdminOwnerDatabaseTest, Client, AdminAuthRepository

### Community 111 - "CreateInvitationRequest.java"
Cohesion: 0.19
Nodes (10): LiveInvitationStage(), clearOpenTimer(), replayOpening(), toggleAutoScroll(), triggerOpen(), createBlankTemplate(), TemplateEditorPage(), handleSave() (+2 more)

### Community 112 - "OAuthClientRegistry"
Cohesion: 0.14
Nodes (11): abort(), assert(), createLazyFile(), stream_ops, forceLoadFile(), getBinarySync(), getMouseWheelDelta(), getWasmBinary() (+3 more)

### Community 113 - "TemplateEditorPage"
Cohesion: 0.21
Nodes (8): applyC42Presentation(), editable(), node(), installArchivedInteractions(), extractCandidates(), hasConcreteLocality(), inferMapAddress(), scrubBrand()

### Community 114 - "abort"
Cohesion: 0.20
Nodes (11): ensureTemplateFonts(), loadFace(), requiredFamilies(), sessions, systemFamilies, TemplateFontSession, TemplateFontState, findTemplateFont() (+3 more)

### Community 115 - "guestCsv.ts"
Cohesion: 0.31
Nodes (11): createGuestCsv(), csvCell(), csvRecords(), finishCell(), finishRecord(), guestCsvTemplate(), headerKey(), MAX_GUEST_FILE_BYTES (+3 more)

### Community 117 - "admin-brand.test.mjs"
Cohesion: 0.24
Nodes (12): entitlement_grants, idx_entitlement_grants_user, idx_entitlement_grants_lifecycle, idx_support_tickets_user, immutable_package_adjustments, immutable_package_terms, package_adjustments, persistent_account_trial (+4 more)

### Community 118 - "ExceptionInfo"
Cohesion: 0.26
Nodes (8): copyPublicUrl(), ADMIN_STORAGE_KEY, ADMIN_THEME_KEY, DEFAULT_PUBLIC_ORIGIN, loadAdminBrandState(), loadAdminBrandTheme(), migrateAdminBrand(), publicInvitationUrl()

### Community 121 - "JwtAuthoritySecurityTest"
Cohesion: 0.27
Nodes (3): createCardPreviewCoordinator(), emit(), reset()

### Community 122 - "createCardPreviewCoordinator"
Cohesion: 0.38
Nodes (11): attributes(), brandedTitle(), brandLoveaPreviewHead(), brandText(), decode(), escape(), headRange(), nextTag() (+3 more)

### Community 126 - "ref_path"
Cohesion: 0.36
Nodes (11): installCollectionEntryCover(), clean(), finish(), fit(), hideLegacy(), open(), readNode(), start() (+3 more)

### Community 127 - "inspect-sample-overlap.js"
Cohesion: 0.18
Nodes (8): content, dupeIds, fs, p, path, files, fs, path

### Community 128 - "RsvpController"
Cohesion: 0.22
Nodes (9): catalog, CATALOG_PATH, fs, fullPath, html, parsed, path, TEST_DATASETS (+1 more)

### Community 131 - "run-baseline-benchmark.js"
Cohesion: 0.29
Nodes (4): RsvpController, GuestResponseDto, ModerateWishRequest, PublicWishDto

### Community 132 - "app"
Cohesion: 0.27
Nodes (9): applyDatasetToBoxes(), BASE_DIR, CATALOG_PATH, evaluateCineLoveTemplate(), fs, generateMarkdownSummary(), path, PUBLIC_DIR (+1 more)

### Community 133 - "jpa"
Cohesion: 0.22
Nodes (9): app, cors, jwt, timezone, upload, allowed-origins, expiration-ms, secret (+1 more)

### Community 134 - "createWasm"
Cohesion: 0.22
Nodes (9): ddl-auto, format_sql, jdbc, time_zone, hibernate, open-in-view, properties, hibernate (+1 more)

### Community 135 - "layout-assertions.js"
Cohesion: 0.25
Nodes (9): assignWasmExports(), createWasm(), receiveInstance(), receiveInstantiationResult(), findWasmBinary(), getMemoryBuffer(), getWasmImports(), locateFile() (+1 more)

### Community 136 - "cookie"
Cohesion: 0.47
Nodes (8): assertFamilyColumnsAlignment(), assertGroomBrideAmpersandSeparation(), assertNoHorizontalOverflow(), assertNoIndependentTextOverlap(), assertNoUnnaturalWordBreak(), computeIntersection(), isArtisticShadowOrLayer(), runAllAssertions()

### Community 139 - "installArchivedInteractions"
Cohesion: 0.25
Nodes (8): http-only, name, same-site, secure, servlet, session, cookie, timeout

### Community 142 - "PlanFeatureException"
Cohesion: 0.29
Nodes (7): assert, evidenceDir, fs, imageOverrides, main(), path, pause()

### Community 144 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (6): assert, check(), fs, out, path, report

### Community 145 - "scripts"
Cohesion: 0.29
Nodes (6): ignorePatterns, plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 146 - "test-cl-parser.js"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, start, test:e2e

### Community 148 - "verify-catalog-hover-scroll.cjs"
Cohesion: 0.33
Nodes (6): catalog, clTemplates, fs, parseCineLoveTemplate(), parseStyle(), path

### Community 149 - "verify-demo-input-opening.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, main(), out, path, pause()

### Community 150 - "verify-detail-cover-load.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, main(), out, path, pause()

### Community 151 - "verify-detail-preview.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, main(), out, path, pause()

### Community 152 - "verify-floating-preview-wishes.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, main(), out, path, pause()

### Community 153 - "verify-lovea-references.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, main(), out, path, pause()

### Community 154 - "verify-shared-preview-messages.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, main(), out, path, pause()

### Community 155 - "verify-template-collections.cjs"
Cohesion: 0.33
Nodes (6): assert, catalog, fs, main(), path, pause()

### Community 157 - "spring"
Cohesion: 0.33
Nodes (5): name, server, port, spring, application

### Community 158 - "oauth"
Cohesion: 0.33
Nodes (6): oauth, client-id, client-secret, callback-origin, frontend-url, google

### Community 159 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, preview, verify:production

### Community 160 - "makeEntry"
Cohesion: 0.33
Nodes (6): makeBufferEntry(), makeEntries(), makeEntry(), makeSamplerEntry(), makeStorageTextureEntry(), makeTextureEntry()

### Community 161 - "find-all-dupe-nodes.js"
Cohesion: 0.53
Nodes (5): clamp(), detectPhotoCrop(), FaceBox, fitFaces(), getDetector()

### Community 162 - "find-inline-pc.js"
Cohesion: 0.53
Nodes (6): startLoveaSlowAutoScroll(), cleanup(), getScrollRoot(), handleUserInteract(), startAnimation(), step()

### Community 163 - "inspect-template-structure.js"
Cohesion: 0.33
Nodes (5): dir, dupesFound, fs, path, templates

### Community 164 - "test-parse-lovea.js"
Cohesion: 0.33
Nodes (5): containerMatches, fs, html, matches, rootMatches

### Community 165 - "SepayWebhookController"
Cohesion: 0.33
Nodes (4): catalog, cineloveSample, fs, path

### Community 166 - "WeddingInvitationApplication.java"
Cohesion: 0.33
Nodes (4): fs, html, path, textBoxes

### Community 167 - "admin"
Cohesion: 0.40
Nodes (5): assert, fs, main(), path, pause()

### Community 168 - "datasource"
Cohesion: 0.40
Nodes (5): assert, fs, main(), path, pause()

### Community 171 - "makeBlendState"
Cohesion: 0.40
Nodes (5): allowed-origins, cookie-secure, mfa, admin, key

### Community 172 - "makeVertexAttributes"
Cohesion: 0.40
Nodes (5): driver-class-name, password, url, username, datasource

### Community 173 - "flyway"
Cohesion: 0.60
Nodes (3): admin_business_audit, admin_business_audit_immutable, idx_admin_business_audit_created

### Community 175 - "exceljs"
Cohesion: 0.40
Nodes (5): makeBlendComponent(), makeBlendState(), makeColorState(), makeColorStates(), makeFragmentState()

### Community 176 - "getFullscreenElement"
Cohesion: 0.40
Nodes (5): makeVertexAttribute(), makeVertexAttributes(), makeVertexBuffer(), makeVertexBuffers(), makeVertexState()

### Community 177 - "run"
Cohesion: 0.50
Nodes (4): baseline-on-migrate, enabled, locations, flyway

### Community 178 - "makeColorAttachments"
Cohesion: 0.50
Nodes (4): max-file-size, max-request-size, multipart, servlet

### Community 179 - "oauth_identities"
Cohesion: 0.50
Nodes (4): unzipper, uuid, overrides, exceljs

### Community 180 - "editor_media"
Cohesion: 0.50
Nodes (4): getFullscreenElement(), requestFullscreen(), fullscreenChange(), updateCanvasDimensions()

### Community 181 - "invitation_revisions"
Cohesion: 0.50
Nodes (4): initRuntime(), postRun(), preRun(), run()

### Community 182 - "V27__customer_login_rate_limit.sql"
Cohesion: 0.50
Nodes (4): makeColorAttachment(), makeColorAttachments(), makeDepthStencilAttachment(), makeRenderPassDescriptor()

### Community 189 - "BindingError"
Cohesion: 1.00
Nodes (3): syncfs(), doCallback(), done()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-2279`, `RFC-3629`, `vn.thiepcuoi:wedding-invitation-api`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1323 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **73 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `resolveCleanTemplateImageUrl()` connect `.resolveUser` to `WeddingInvitationRepository`, `ref_react`, `loveaSaveSupport.ts`, `formatters.ts`, `ref_node_path`, `compilerOptions`, `Override`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **What connects `RFC-2279`, `RFC-3629`, `vn.thiepcuoi:wedding-invitation-api` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `vision_wasm_internal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0091324200913242 - nodes in this community are weakly interconnected._
- **Why does `ApiResponse` connect `Header.tsx` to `run-baseline-benchmark.js`, `@playwright/test`, `AdminCoreDatabaseTest.java`, `verify.cjs`, `AdminAuthApp.tsx`, `.saveDraft`, `AdminAuthService`, `.validate`, `SupportPage.tsx`, `steps`, `org.springframework.web.bind.annotation.GetMapping`, `.publishInvitation`, `WeddingTemplateEntity`, `InvitationViewPage.tsx`, `scripts`, `AdminCommerceController`, `initialize`, `Config`, `loveaPreviewMetadata.ts`, `installCollectionEntryCover`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `loveaCanvasBridge.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04492670854749667 - nodes in this community are weakly interconnected._
- **Why does `@nghiavuive/lunar_date_vi` connect `qrCode.ts` to `OAuthAccountServiceTest.java`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Should `GuestEntity` be split into smaller, more focused modules?**
  _Cohesion score 0.04262626262626262 - nodes in this community are weakly interconnected._