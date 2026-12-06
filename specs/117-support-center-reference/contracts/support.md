# Support navigation contract

- `/ho-tro?q=<query>&topic=<known-id>`: encoded query/topic, unknown values ignored. Submit/quick chips commit and scroll/focus results. Clear retains only unrelated params. Back/forward restores committed filters and input.
- `/huong-dan?article=guide-N`: existing guide route and IDs; supports refresh/history, previous location.state still accepted. Invalid IDs safely select an available guide.
- Process actions use `/mau-thiep`, real editor-template entry, real demo preview and existing guide/create flow. No publication/network mutation is performed by reading support.
- FAQ5 uses verified policy wording; packages routes to `/bang-gia`; privacy to `/phap-ly?tab=privacy`; register to `/dang-ky` with existing auth.
