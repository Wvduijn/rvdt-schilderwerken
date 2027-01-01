# RT Schilderwerken

The website of **RT Schilderwerken**, the painting and decorating business of René van der Tuijn in Katwijk aan Zee, the Netherlands.

It's a single page in Dutch that tells visitors who René is, what he does and how he works, and lets them request a quote (*offerte*) without leaving the page.

## What's on the page

- **Hero**: a short film of a painting job that plays as you scroll
- **Diensten** (services): interior and exterior painting, renovlies, wood rot repair, plaster finishes, wallpaper and glazing
- **Werk**: a gallery of finished jobs, with before and after photos
- **Werkwijze**: how a job runs, from the first call to the final walk-through and aftercare
- **Over René**: background and experience
- **Werkgebied**: the area he works in around Katwijk
- **Reviews and FAQ**
- **Offerte form**: sends the request to René by e-mail, with up to 5 photos attached, and a confirmation to the customer. Photos are not stored

The page also works on phones, with a call bar that stays at the bottom of the screen.

## Built with

| | |
| --- | --- |
| Framework | [Nuxt 4](https://nuxt.com) (Vue 3, TypeScript). The page is prerendered to static HTML; the quote form runs as a small server route. |
| Styling | [Tailwind CSS v4](https://tailwindcss.com), with the Switzer typeface via `@nuxt/fonts` |
| Animation | [GSAP](https://gsap.com) (ScrollTrigger, Flip, SplitText, DrawSVG) for the scroll animations, and [Lenis](https://lenis.dev) for smooth scrolling |
| Images | `@nuxt/image`, serving AVIF and WebP |
| Forms | [Zod](https://zod.dev) checks the form data in both the browser and the server |
| E-mail | [Resend](https://resend.com) sends the quote e-mails |
| Code quality | [Biome](https://biomejs.dev) for linting and formatting, `vue-tsc` for type checking |
| Media tooling | `sharp` and `ffmpeg` scripts that turn source images and films into web-ready files |

## Running it locally

You need Node.js (22.22.3+, 24.15+ or 26+) and [pnpm](https://pnpm.io) 10. The exact versions are in `package.json`.

```bash
pnpm install
pnpm dev          # start a dev server at http://localhost:3000
pnpm build        # build for production
pnpm preview      # serve the production build locally
```

Other useful commands:

```bash
pnpm check        # lint and format check (Biome)
pnpm check:fix    # fix what Biome can fix
pnpm typecheck    # TypeScript check
pnpm test         # unit tests (Vitest)
```

### Environment variables

The quote form needs the `NUXT_MAIL_*` variables to send e-mail. Without them the rest of the site still works.

| Variable | What it is |
| --- | --- |
| `NUXT_MAIL_API_KEY` | Resend API key |
| `NUXT_MAIL_FROM` | Sender address for the e-mails |
| `NUXT_MAIL_TO` | Address that receives quote requests |
| `NUXT_PUBLIC_INDEXABLE` | Set to `true` only on the live site. If it's not set, the site tells search engines not to index it, which keeps test URLs out of search results. It takes effect at build time. |

## Project structure

```
app/
  components/sections/   One component per section of the page
  content/               All text and business details (services, FAQ, reviews, contact info)
  composables/           Shared logic, such as the scroll animations
  pages/index.vue        The page itself
server/
  api/offerte.post.ts    Handles the quote form
  utils/                 E-mail sending and e-mail templates
shared/                  Form schema used by both the page and the server
public/                  Images, film frames, icons
scripts/                 Tools for preparing images, films, the logo and icons
```

Most text changes only need an edit in `app/content/`.

## Images and films

The scroll films are played as a sequence of still frames, so they can follow the scroll position exactly. The scripts in `scripts/` prepare these files:

```bash
node scripts/process-images.mjs                       # source images → public/img (resized, colour-graded)
node scripts/extract-frames.mjs <video> <outDir> ...  # film → scroll frames in public/frames
node scripts/build-logo.mjs                           # logo SVG → Vue component paths
node scripts/make-icons.mjs                           # favicon, apple-touch-icon and social image
node scripts/make-email-logo.mjs                      # logo for the e-mails
```

The source media is not in this repository; only the processed files in `public/` are.

## Status

The site is in development. Some content, such as contact details, reviews and some photos, is still placeholder and will be replaced before launch.
