# Research decisions

AST reachability is evidence, not automatic deletion permission. Tooling-referenced JSON and Java framework-discovered components are explicit retention roots. No orphan modules were found in admin. CSS orphan files are unimported, not selectors guessed by a purge tool.

Selected source removals are obsolete homepage components/hooks/styles, an unrouted old PricingPage and two uncalled frontend API adapters. Existing backend media/order APIs remain live and intact. Archived design descriptions remain historical; append a current removal note rather than rewrite prior decisions.

Retain all public assets because template HTML/config/CSS/catalog and iframe runtime use dynamic URLs. Retain original ZIPs, DB, uploads, credentials, Spec Kit evidence, tooling checkout and uncertain scratch/restore files. Clean only generated QA browser profiles and bytecode whose source is retained.

Use installed parser and bundler for analysis, no new audit dependency. Multi-agent helpers are unavailable due the workspace credit error already reported by agent status; independent audits/checks run in parallel tool processes in this thread.
