# Independent source review ? 094

Scope: useWallInteraction, LoveaCollections, ShowcaseVisual/useCardPreview opt-in, railCSS, compact discovery and publicsystem. Readonly review; no runtime/browser claim. Graphify was queried first; existing graph omits new hook, source verified directly.

## Material finding
- Publicsystem transparent catalogheader rule specificity exceeds existingdata-scrolled fallback. Without nativeCSS scrolltimeline, backing stays transparent while lettering switches wine at firstscroll. Required: high-specificity scrolled ivory fallback plus @supports compositortransparent override. Parent notified.

## Runtime checks required
- Coarse/nativehorizontal rowpan to farend and acrossloop: animatedtransform moves -halfduplicatedtrack while nativescrollrange still spansfull layout; need ensure no blanktail. This is a geometry risk to test, not observed browserfailure.
- Purposeful400ms movement activates onlyitsrow; stationarypointer/crossingcards inactive; wheel/page scroll cancelslease withoutpausingrows; cooldown requiresfreshmovement. Verify actualfocus-visible behavior, pausebutton and reduced.
- Touch pointercancel followed by nativescroll keeps rowpaused duringhorizontal inertia, thenresumes; verticalgesture releasesrowimmediately, no accidental tap.
- Sidebar singleDOM controls: desktop224px, breakpoint1100 and detailsdefaultclosed below; verify native toggle, filterURL/back/reset and44pxtargets.

## Source conclusions
- Actual initialsection-wide :has hover/focus/preview removed. Animation name/duration/direction do not change on ordinaryReactrender. Perrow states are CSSplay-state selectors; scrollhandler updatesprevieweligibilityonly except nativehorizontalrowownership.
- Sharedpreview default hoverIntent=false preserves immediatecatalogpreview; onlyHome passestrue. Coordinator stillgrants oneglobalpreviewowner. Publicshell belongs onlypublicroute branch, excludingeditor/invitationroutes/admin; originalinvitationcomponents untouched.
- Parent retains browser/performance and finalvisualcoverage responsibility. No full-surface shipverdict from sourceinspection.
