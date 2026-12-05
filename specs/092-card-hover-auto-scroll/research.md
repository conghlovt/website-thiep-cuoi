# Research decisions
1. Reuse the original template document rather than fake long screenshots: includes calendar/album/text and real layout.
2. One shared owner, not one timer per template: caps iframe RAM/network/RAF load independently of catalog size.
3. Touch first tap starts preview and information is explicit: prevents accidental navigation while browsing.
4. Reduced motion uses static real content plus manual page stepping.
5. Sandbox/readonly changes stay inside a disposable frame; canonical cover and animations are untouched.
6. No essential unknowns remain; verify actual source roots, coverage and geometry through the browser.
