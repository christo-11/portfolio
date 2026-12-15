# Christo Varghese Portfolio

A responsive Vite + React portfolio for an AI/ML and full-stack engineer.

## Setup

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run test
npm run check:links
npm run lint
npm run build
npm run preview
```

`prebuild` runs `check:links` automatically.

## Editing projects

Edit [src/data/projects.ts](src/data/projects.ts). Replace the repository names in each `githubUrl`. The build stops if a URL is missing, contains `<REPO_NAME>`, or is outside `https://github.com/christo-11/`.

To add screenshots, place files in `public/projects/<project-id>.jpg` or `<project-id>.webp` and set the matching project `image` value. For example:

```ts
image: "/projects/nexus.jpg"
```

If `image` is omitted, category-specific SVG visuals are generated.

## Adding project images

- Use a recommended image size of 1600 x 1000 pixels.
- Export WebP or JPG files under 300 KB.
- Name each file after the project's `id`, such as `nexus.webp` or `nexus.jpg`.
- Place files in `public/projects/`.
- Set the project `image` path and descriptive `imageAlt` text in `src/data/projects.ts`.

## Contact form setup

1. Create a free access key at [web3forms.com](https://web3forms.com/).
2. Copy `.env.example` to `.env.local` and set `VITE_WEB3FORMS_KEY` to your access key.
3. Restart the Vite development server so the environment variable is loaded.
4. In Vercel or Netlify, add `VITE_WEB3FORMS_KEY` in the project environment-variable settings and redeploy.
5. In the Web3Forms dashboard, restrict the key to your portfolio domain.

## Deploy

### Vercel

1. Import the repository in Vercel.
2. Framework preset: Vite.
3. Build command: `npm run build`.
4. Output directory: `dist`.

### GitHub Pages

Set the Vite base path in `vite.config.ts` to `/repository-name/`, then run `npm run build`. Publish `dist/` with GitHub Pages. For a custom domain or a Pages project hosted at the domain root, use `base: "/"`.
