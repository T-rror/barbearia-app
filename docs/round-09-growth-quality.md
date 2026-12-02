# Rodada 9 — Growth and visual quality

Base qualified: 91a2fb6, 10 unit tests, 69 browser UI tests, 12 visual scenarios, 3 real API jobs passed. See GitHub Actions runs 46784189366 and 46784189266.

- Local demo goals are explicitly saved by brand ID, validated on reading, resettable, and not linked to production identities.
- Plan allocation uses blocks of up to seven remaining workdays, not calendar weeks. Capacity is a limit, not a forecast.
- Node V8 coverage report measures growth-demo.cjs only; not full Playwright code coverage.
- Three demo brand layouts differentiate typography, radius, and composition.
- Audit captures axe violations and navigation/resource baselines at 390/1440px for legacy home, three brands, editor, dashboard. Reports are measurement-only, not accessibility certification or Core Web Vitals. Visual screenshots require human review. No production data, backend changes, merges or LLM.
- Vercel personal import blocked by missing GitHub login connection. Existing owner's preview remains separate.
