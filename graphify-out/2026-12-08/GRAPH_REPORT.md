# Graph Report - site  (2026-12-08)

## Corpus Check
- 16 files · ~5,853 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 79 nodes · 81 edges · 15 communities (5 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a5d80ed`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- site.ts
- index.mjs
- package.json
- scripts
- dependencies
- @astrojs/check
- @astrojs/sitemap
- compression
- express
- @fontsource/ibm-plex-mono
- @fontsource-variable/geist
- pg
- three
- typescript

## God Nodes (most connected - your core abstractions)
1. `scripts` - 8 edges
2. `contact` - 3 edges
3. `@astrojs/check` - 2 edges
4. `@astrojs/sitemap` - 2 edges
5. `@fontsource-variable/geist` - 2 edges
6. `@fontsource/ibm-plex-mono` - 2 edges
7. `astro` - 2 edges
8. `compression` - 2 edges
9. `express` - 2 edges
10. `nodemailer` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (15 total, 9 thin omitted)

### Community 0 - "site.ts"
Cohesion: 0.13
Nodes (16): connectionsList, contact, footerNav, gates, graveyard, kit, Maturity, nav (+8 more)

### Community 1 - "index.mjs"
Cohesion: 0.13
Nodes (10): app, clean(), DIST, hits, LIMITS, PORT, ROOT, TYPE_ALIASES (+2 more)

### Community 2 - "package.json"
Cohesion: 0.17
Nodes (11): devDependencies, sharp, @types/three, engines, node, name, private, type (+3 more)

### Community 3 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, audit:claims, build, check, dev, images, preview, start

### Community 4 - "dependencies"
Cohesion: 0.40
Nodes (5): astro, nodemailer, dependencies, astro, nodemailer

## Knowledge Gaps
- **46 isolated node(s):** `name`, `private`, `type`, `version`, `dev` (+41 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 52 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`, `@astrojs/check`, `@astrojs/sitemap`, `compression`, `express`, `@fontsource/ibm-plex-mono`, `@fontsource-variable/geist`, `pg`, `three`, `typescript`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `name`, `private`, `type` to the rest of the system?**
  _46 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `site.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13450292397660818 - nodes in this community are weakly interconnected._
- **Should `index.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._