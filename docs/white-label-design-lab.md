# White-label design lab

First integrated design prototype at /demo, independent from production routes.

- Client app: three tenant presets, branded home, services, three-step simulated booking, reservations, club and profile.
- Visual editor: in-memory name/slogan, accent, button text, cover, reset, contrast feedback, mobile/desktop preview.
- SaaS workspace: Today, agenda, clients, growth and finance, all illustrative.
- Onboarding: three-step brand setup and preview.
- Existing production routes, API/auth contracts and backend are unchanged. No real payment, publication, reservation, customer data or PWA installation.
- Images reuse existing repository assets. Final photography/licensing and visual QA remain pending.
- Research: https://getsquire.com/features/branded-mobile-app ; https://www.barberly.com/ ; https://getsquire.com/features/wait-list ; https://support.booksy.com/hc/en-us/articles/16463469277714-How-does-the-waitlist-work ; https://ajuda.trinks.com/clube-de-assinaturass ; https://www.w3.org/TR/wcag/
- Validation required: npm ci, npm run check, browser screenshots at 360/390/768/1440, keyboard/contrast, theme switching, booking steps, no real network mutations. Then decide integration into real routes with regression tests. This is a draft prototype, not production-ready.
