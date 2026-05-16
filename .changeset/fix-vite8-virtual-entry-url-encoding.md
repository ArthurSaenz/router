---
'@tanstack/start-plugin-core': patch
---

fix(start): normalize Vite 8 bare `/@id/virtual:*` URLs in injected head scripts to the `__x00__` form

When running on Vite 8 inside a pnpm monorepo with `enableGlobalVirtualStore: true`, the SSR HTML's auto-injected `import("/@id/virtual:tanstack-start-client-entry")` 404s because Vite 8 only resolves the encoded `__x00__virtual:*` URL via its `/@id/` middleware. Hydration fails and the routed `<Outlet />` renders empty (header + footer only). This rewrites bare `/@id/virtual:*` URLs to `/@id/__x00__virtual:*` at the script-extraction boundary, restoring hydration without changing the resolver contract.

Regression of the fix in #7178; see the upstream issue for full diagnosis and a repro.
