# Spring Slumber Mini-Program

WeChat mini-program built with Taro.js 4, React 18, and NutUI.

## Tech Stack

- **Framework:** Taro.js 4.2 (React)
- **UI:** NutUI React Taro 3.x
- **Styling:** Tailwind CSS 3 + SCSS (via `weapp-tailwindcss`)
- **Platform:** WeChat Mini-Program
- **Build:** Vite-based Taro runner
- **TypeScript:** Strict mode, `@/*` → `src/*`

## Commands

```bash
npm install            # Install deps (runs weapp-tw patch postinstall)
npm run dev            # Dev build with watch
npm run build          # Production build
npm run typecheck      # TypeScript check
npm run clean          # Clean dist/
```

After build, the mini-program output is in `dist/weapp/`. Open with WeChat DevTools.

## Architecture

```
├── config/
│   ├── dev.ts          # Taro dev config
│   └── prod.ts         # Taro prod config (with optimizeMainPackage)
└── src/
    ├── app.config.ts   # App-level config
    ├── pages/
    │   └── index/      # Home page
    ├── components/
    │   └── StatusPill   # Status indicator component
    ├── services/
    │   └── overview.ts  # API service (Taro.request)
    └── types/
        └── taro.d.ts    # Type declarations
```

## Coding Conventions

- **Components:** Functional components only, React 18 patterns
- **Styling:** Tailwind utility classes first, SCSS for component-specific styles
- **API calls:** Use `Taro.request()` directly, wrap in service functions in `src/services/`
- **Pages:** One page per directory in `src/pages/`, each with `.config.ts`, `.tsx`, and `.scss`
- **Types:** Custom types in `src/types/`, Taro type augmentation in `src/types/taro.d.ts`
- **Config:** Page settings in `*.config.ts`, app-wide in `src/app.config.ts`
- **Tailwind:** Config in `tailwind.config.ts`, uses `weapp-tailwindcss` for mini-program compatibility
- **Imports:** Use `@/` alias for `src/` directory

## Platform Constraints

- WeChat Mini-Program environment — no DOM APIs, no `window`/`document`
- CSS units are rpx-based (responsive pixel)
- Use `Taro` APIs for all platform operations (navigation, storage, requests, etc.)
- Mini-program root output: `dist/weapp/`
- Each page MUST have a `.config.ts` file defining the page metadata

## API Service Pattern

```typescript
import Taro from '@tarojs/taro';

export async function fetchData(): Promise<DataType> {
  const res = await Taro.request<DataType>({
    url: 'https://api.example.com/data',
    method: 'GET',
  });
  return res.data;
}
```
