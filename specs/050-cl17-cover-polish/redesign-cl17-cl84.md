# CL17 / CL84 — redesigned entry covers

User request: remake both covers with distinct, refined identities.

- CL17: burgundy paper, fine gold double frame, centered double-happiness medallion; live names/date/guest; retains flat sliding opening and no pointer tilt.
- CL84: layered ivory paper, vermilion double-happiness inside an arch, live title/names/date/invitation/guest/button instead of text embedded in the old PNG.
- New code-native assets: `public/images/covers/v5/CL17/redesign.svg` and `CL84/redesign.svg`.
- Source names and dates preserved; no skip button introduced.
- Desktop/mobile captures: `.impeccable/review/cl17-new/`, `.impeccable/review/cl84-new/`.
- TypeScript check passed. Shared Chromium diagnostic used for long names, keyboard opening, replay and reduced motion.
- Physical devices and Safari not checked.

## Luxury stationery refinement

- CL17 now uses an ivory invitation insert inside the burgundy frame; dynamic copy and rectangular button use matching wine-red ink. The button has additional lower inset.
- CL84 adds a vermilion footer with fine champagne rules and an ivory opening button.
- Refined renders: `.impeccable/review/cl17-luxury-final/` and `.impeccable/review/cl84-luxury-final/`; TypeScript check passed.

## Replacement after rejection

The user rejected the ornamental designs. They are superseded by `portraitEntryProfiles.json`, merged over the earlier profile registry. Both covers now use verified photos from their own invitation content and live names/date. CL17 uses gold/ivory on burgundy with the source red-studio portrait; CL84 uses a clean white studio portrait with vermilion type. Earlier medallions, arch and footer assets are no longer loaded by these covers.

Rendered evidence: `.impeccable/review/cl17-portrait/`, `.impeccable/review/cl84-portrait/`. TypeScript check passes. CL17 retains its flat opening.

## Online stationery implementation

The later generated stationery preview is implemented as actual online covers. Text-free generated backgrounds are stored as CL17/online-background.png and CL84/online-background.png. Names, dates, guest names and buttons remain live HTML layers; no names are baked into the artwork. Current profile overrides live in portraitEntryProfiles.json (historical filename). CL17 uses ruby envelope art; CL84 uses embossed ivory paper and a silk bow. Both entry covers have no portrait photo, preserve source name/date mappings and provide a real open button. Evidence: `.impeccable/review/cl17-online/`, `.impeccable/review/cl84-online/`.

Material limitation: ribbon, seal and folded paper are in a flattened decorative asset; the current opening animates clipped cover panels rather than physically untying the ribbon or removing the wax seal.

## Style-matched revision (current)

User approved matching each invitation's established identity after reviewing Pikbest candidates. Current covers replace the generated envelope/bow artwork with code-native style-matched.svg assets: CL17 burgundy/gold double-happiness and restrained corner rules; CL84 white/red double-happiness with open whitespace and soft italic names. No Pikbest preview or watermark is used. Dynamic source name/date mappings are unchanged; CL17 remains flat.

Evidence: `.impeccable/review/cl17-style-matched-final/` and `.impeccable/review/cl84-style-matched/`. TypeScript check passes. Browser checks cover opening at 360/390/1440, long data, keyboard/replay and reduced motion. Tests are Chromium emulation, not physical devices.

## Single entry into invitation content

CL17 and CL84 now mark their document as a single-entry invitation. Archived fullscreen introductions, curtains, animated-image splashes and sliding-door overlays are suppressed, including after hydration or replay. Finishing the one replacement cover reveals the source canvas and unlocks its scroll containers. Content photos and ordinary source animations remain unchanged.
