# Round 12: performance and accessibility baseline

CI 46788124600 (4fd8c13): 18 unit, 81 UI, 14 visual/audit scenarios passed. Growth, commercial and brand engines all reported 100% lines/branches/functions in Node V8. Sixteen audited states at 390/1440px had zero axe violations. This is not full application code coverage or accessibility certification.

Home mobile resource transfers 3,249,566 bytes; desktop 3,259,019 bytes. Original hero-full.png 2,046,730 bytes and logo.png 923,452 bytes dominate the source assets. Demo initial Urban 102,283 bytes; after switching three brands 342,911 bytes. Different content; not a controlled UX speed comparison. Navigation time is local CI and not a field Core Web Vital.

Changes: home is server-rendered without unnecessary client boundary; use responsive Next Image for hero/logo and shared shell; preserve existing content/links. Mobile narrow layout refinements, regression tests at 320px. Audit now logs largest resource paths, waits for home image decode, fails on audited axe violations and home resource transfer above 1.5 MB. This threshold is a provisional CI budget, not a measured post-change result. Need confirm on new CI and accessible Vercel deployment. No merge or backend changes.
