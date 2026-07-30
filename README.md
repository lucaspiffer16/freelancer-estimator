# Freelance Estimator

Offline-first tool for freelancers to estimate effort, risk, and pricing for projects.

Built with [Expo](https://expo.dev) (v57), React Native, TypeScript, and SQLite.

## Features

- **Dashboard** — General statistics, recent projects, average ticket
- **Project Registration** — Name, client, category per project
- **Estimate Engine** — Automatic hours calculation, risk assessment, pricing
- **Risk Analysis** — Based on scope clarity, technology familiarity, deadline pressure, and client relationship
- **History** — List, view, edit, delete, duplicate past estimates
- **Settings** — Configurable hourly rate, percentages, multipliers, buffers
- **Offline-first** — All data stored locally with SQLite
- **i18n** — Internationalization support

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo 57 + Expo Router |
| Language | TypeScript ~6.0 |
| UI | React Native, `@expo/ui`, `phosphor-react-native` |
| Persistence | SQLite (`expo-sqlite`) |
| State / Data | TanStack React Query, TanStack React Form |
| Validation | Zod |
| i18n | i18next, react-i18next |
| Testing | Jest, `@testing-library/react-native` |
| Linting | ESLint (expo-config) |
| Platforms | Android, iOS, Web |

## Getting Started

```bash
npm install
npx expo start
```

Open the app in Expo Go, an Android emulator, or iOS simulator.

## Scripts

| Command | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm run android` | Start on Android |
| `npm run ios` | Start on iOS |
| `npm run web` | Start on Web |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

## Project Structure

```
freelancer-estimator/
├── app/          # Expo Router screens
├── src/
│   ├── components/   # Reusable UI components
│   ├── constants/    # Theme tokens, spacing
│   ├── db/           # SQLite schema and queries
│   ├── engine/       # Estimate calculation engine
│   ├── hooks/        # Custom React hooks
│   ├── i18n/         # Internationalization
│   ├── theme/        # Theme configuration
│   ├── types/        # TypeScript types
│   └── test/         # Test utilities
└── docs/
    ├── adr/          # Architecture Decision Records
    └── agents/       # Agent documentation
```

## Documentation

- [PRD](../../PRD.md) — Product Requirements Document
- [SDD](../../SDD.md) — Software Design Document
- [CONTEXT.md](../../CONTEXT.md) — Domain glossary and conventions

## License

See [LICENSE](LICENSE).
