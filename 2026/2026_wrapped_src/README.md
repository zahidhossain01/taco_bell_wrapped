# Taco Bell Wrapped 2026

Vite + React + TypeScript dashboard built from `public/orders.json`
(a copy of `../2026_orders_normalized.json`).

```
npm install
npm run dev      # dev server with hot reload
npm run build    # type-check + production build into dist/
```

To refresh the data, run `normalize.py` in the parent folder and copy the new
`2026_orders_normalized.json` over `public/orders.json`.

Layout:
- `src/types.ts`   data types (match `schema/normalized.schema.json`)
- `src/stats.ts`   pure functions: orders -> stats (no UI)
- `src/sections/`  one component per dashboard card
- `src/components/` shared pieces (Card, Stat, RankList, Heatmap, CountUp)
