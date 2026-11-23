# Validation
From Website:
1. Read README.md and THIEP_CUOI_ONL/docs/architecture.md.
2. Run `npm --prefix THIEP_CUOI_ONL/frontend run build` and `npm --prefix THIEP_CUOI_ONL/frontend run lint`.
3. In THIEP_CUOI_ONL/backend run `.\mvnw.cmd test`.
4. With FE dev server running, run `node THIEP_CUOI_ONL/tests/layout-qa/verify-cinelove-regressions.js` and `node THIEP_CUOI_ONL/tests/layout-qa/verify-c42-typography.js` sequentially.
5. Run `python scripts/verify-workspace.py` to check source archive hashes, all catalog demo paths, source backup absence and documented directory structure.
Expected: catalog277/277, canonical archive hashes match, build/tests pass. See validation.md for actual results and limitations.
