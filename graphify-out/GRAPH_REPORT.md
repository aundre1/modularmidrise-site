# Graph Report - site  (2026-12-08)

## Corpus Check
- 17 files · ~31,669 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 80 nodes · 82 edges · 15 communities (5 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `76afc7be`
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
3. `clean()` - 2 edges
4. `validate()` - 2 edges
5. `footerNav` - 2 edges
6. `nav` - 2 edges
7. `@fontsource-variable/geist` - 2 edges
8. `pg` - 2 edges
9. `three` - 2 edges
10. `typescript` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (15 total, 9 thin omitted)

### Community 0 - "site.ts"
Cohesion: 0.13
Nodes (16): connectionsList, contact, footerNav, gates, graveyard, kit, Maturity, nav (+8 more)

### Community 1 - "index.mjs"
Cohesion: 0.12
Nodes (11): app, clean(), DIST, hits, LIMITS, PORT, ROOT, sent (+3 more)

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
- **47 isolated node(s):** `ROOT`, `DIST`, `PORT`, `TYPES`, `TYPE_ALIASES` (+42 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 53 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`, `@astrojs/check`, `@astrojs/sitemap`, `compression`, `express`, `@fontsource/ibm-plex-mono`, `@fontsource-variable/geist`, `pg`, `three`, `typescript`?**
  _High betweenness centrality (0.214) - this node is a cross-community bridge._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `ROOT`, `DIST`, `PORT` to the rest of the system?**
  _47 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `site.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13450292397660818 - nodes in this community are weakly interconnected._
- **Should `index.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._