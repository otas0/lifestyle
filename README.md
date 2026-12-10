# Experimental Project About Lifestyle

Web app: answer a short questionnaire and get diet, training, and recovery recommendations.

English-first, mobile-first. Local storage + shareable plan link. No account.

## Run locally

```bash
npm install --registry=https://registry.npmmirror.com
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Static build

```bash
npm run build
```

Output is in `out/`.

## Mainland accessibility

- No Google Fonts / blocked font CDNs — system font stack only
- No external APIs — recommendations are generated in the browser
- Static export — no dependency on overseas serverless platforms
- All assets bundled

## Stack

- Next.js (App Router) + React
- Tailwind CSS
- Framer Motion
