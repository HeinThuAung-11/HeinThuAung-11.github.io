# Digital Matter

Portfolio of Hein Thu Aung. One set of particles plays every part: the black hole, the city, the project screens, the technical constellation, the timeline and the ending.

    pnpm dev      # http://localhost:3000, design system at /system
    pnpm lint && pnpm typecheck && pnpm build

## Publishing

Every push to `master` builds the site and publishes it to https://heinthuaung-11.github.io/ (`.github/workflows/deploy.yml`). The build is a static export, so nothing runs on a server. After adding or changing a picture in `public/images`, run `pnpm images` to make its smaller copies.

## Shared links

The title and summary come from `data/personal.ts` and `data/projects.ts`. The pictures are in `public/images/share`, 1200 by 630; give a changed picture a new name, because apps remember the old one. If the site moves to another address, change `site` in `data/personal.ts`.

## Editing the content

Everything written on the site lives in `data/`.

- `projects.ts`: add a project and it gets a page at `/projects/<slug>`. `featured: true` gives it a full showcase; otherwise it hangs below at a smaller size. Leave `githubUrl` null for private repositories and the button stays away.
- `technologies.ts`: the constellation, its links and descriptions.
- `experience.ts`: the timeline, newest first.
- `personal.ts`: name, links, email and CV.

## How the scenes work

Each section calls `useScene(ref, name)` to claim the particles. `MatterWorld.ts` turns the claim into a form (`FORM` in `simulate.ts`) and every grain travels to its new place. In the hero that change follows the scroll; after it, it takes 1.25 seconds. For project screens the grains line up with the mockup's box on the page and copy the colours of the screenshot, then the real image fades in.

About 518,000 particles on desktop (102,000 on phones), simulated and lit on the GPU.

- `three/shaders/blackhole.ts`: the hole itself, and its three poses: resting, open, falling.
- `three/scenes/forms.ts`: which grain goes where, in the hole and in the city.
- `three/scenes/graphs.ts`: nodes and links of the engineering map and the constellation.
- `three/shaders/simulate.ts`: springs, wind, cursor, shockwave, and where each grain belongs in every form.
- `three/shaders/render.ts`: colour, shadows, grain size, glare. Change the look here.
- `three/scenes/MatterWorld.ts`: GPU resources, quality tiers, adaptive resolution, and the scroll sequence (search for "Beats").
- `lib/matter.ts`: signals passed from GSAP and the pointer to the renderer, outside React state.
- `components/sections/Hero.tsx`: filled type sits behind the canvas; outlined type and the interface sit in front. On scroll the letters fall into the hole.

Quality is `high`, `medium` or `low`, chosen in `hooks/useWebGL.ts`. Reduced motion, missing WebGL 2 or a lost context shows stills of the real render (`public/images/horizon-*`, `city-*`, `end-*`) and plain layouts of the same content. After changing the shaders, recapture the stills and give them new names, because browsers cache pictures by name.

## Contact details

`data/personal.ts`: `cv` points at a public Reactive Resume page. Swap it for a PDF in `public/` if you prefer a direct download. If `email` or `cv` is null, the contact section marks it "soon".
