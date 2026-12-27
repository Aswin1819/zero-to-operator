# Zero to Operator: Sales, Pitching & Startup Systems

An offline-capable course and handbook: 8 modules, 46 lessons, a searchable glossary, a pitch builder, a unit economics calculator and a 30-day sprint. It is built with Vite, React, TypeScript, Tailwind CSS, MDX and MiniSearch.

Live site: https://aswin1819.github.io/zero-to-operator/

## Run it

```powershell
npm install
npm run build
npm run preview
```

Open http://localhost:4173. After the first visit the whole course is cached, so it opens without internet. You can also install it from the browser's address bar. Use `npm run dev` (http://localhost:5173) while editing.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Typecheck, then build to `dist/` |
| `npm run check` | Checks sources, quizzes, links, the glossary and the case study template |
| `npm test` | Tests the unit economics formulas |

## Folder tree

```
plugins/course-content.ts      Reads the content folder: lesson list, reading time, search index
scripts/                       Content checker and calculator tests
src/
  content/
    modules.json               Module titles and summaries
    lessons/NN-module/NN-slug.mdx   One file per lesson
    sources.json               Every source, cited by id
    glossary.json  reading.json  sprint.json
  diagrams/                    Flowchart engine, flowchart data, charts
  widgets/                     Calculators, sprint, pitch builder
  components/                  Search dialog, lesson parts (tabs, quiz, sources)
  pages/                       Course index, lesson player, appendix, print view
  lib/                         Course data, saved progress, search, formulas
```

## Add or edit a lesson

Create `src/content/lessons/03-pitching/06-my-lesson.mdx`. The number sets the order and the rest becomes the URL. Reading time, search and the syllabus update themselves.

```mdx
---
title: My lesson
summary: One sentence.
tags: [Sales]            # Sales, Pitching, Outreach, Finance, Careers, Case Studies
drill: 20                # minutes of practice
scripts:                 # optional, adds the Scripts & Templates tab
  - title: Opener
    channel: Phone
    body: |
      Hi [name]...
quiz:                    # adds the Quick Check tab
  - q: Question?
    options: ["A", "B"]
    answer: 0            # counts from zero
    why: Because...
---

A claim with a source. <Cite id="gong" t="P" />
```

Evidence tags: `P` primary, `S` secondary, `A` anecdotal, `U` unverified. Add the source to `sources.json` first, then run `npm run check`.

Components you can use in a lesson: `Callout`, `Compare` and `Side`, `Facts`, `Chain`, `Funnel`, `Loop`, `Unverified`, and the named diagrams and widgets listed in `src/components/LessonParts.tsx`.

## Publishing

Every push to `main` runs the checks, builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`).

## Data and privacy

Progress, sprint days, quiz answers and pitch text stay in this browser's localStorage, under `zto:v1`. Nothing is sent anywhere.

## Accuracy

Facts were checked on 27 December 2026. Company results, court cases, and tax and telecom rules change, so recheck them before relying on them. Legal and tax notes are general information, not advice.
