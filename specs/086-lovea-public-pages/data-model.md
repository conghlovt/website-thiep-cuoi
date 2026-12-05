# Data model

Catalog filters: q/style/color/effect/sort/page in URL, computed from canonical wedding templates; page size12. Invalid selections normalize to available values. Favorites optional not included; no fake heart counter.

Auth form: fullName (register max150), email, password (register6–50), agreement, revealPassword, pending, error. Form values stay in memory; only existing authService writes token. Header loads current user and updates after explicit session event. No new entity persistence.

Support q/category presentation state searches title/summary/steps. Guide selection passes existing ID.
