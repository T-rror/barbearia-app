# Historical demonstration-lab tests

The `/demo` and `/painel/demo` routes now intentionally redirect to the real home and authenticated admin. These historical specs are preserved outside the active `specs` directory, because their interactive demo UI is no longer routed by the product. The active replacement `specs/retired-routes.spec.cjs` verifies the redirects and authentication boundary. Actual tenant branding, catalog, booking, mobile layout, and isolation are covered by the real API integration and visual journey suites; the original demo engine unit tests remain active.
