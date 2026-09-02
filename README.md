# Pipewise

A minimal, iPhone-landscape-first flashcard and multiple-choice learning tool.

## Current lessons

- **Watts per metre** — pipe heat loss, worked examples, insulation impact, boiler efficiency, and the difference between W/m, W/mK, and W/m²K.
- **Gearbox lubrication** — grease components, PAG chemistry, RENOLIT/OPUS comparison, temperature and EP tests, compatibility, and incorrect-oil top-ups.

## Add another topic

Lessons are intentionally kept as plain data in `app/lesson-data.ts`. Send the source material, and new flashcards and test questions can be added without changing the interface.

## Local development

```bash
npm install
npm run dev
```

The site is deployed automatically to GitHub Pages whenever `main` is updated.
