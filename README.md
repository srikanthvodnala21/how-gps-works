# How GPS Works

How a phone works out where it is from satellites 20,000 km away: orbits, timing, trilateration, errors, Einstein and maps, animated and interactive.

Seven chapters from the constellation overhead to the blue dot on your map. Watch satellites cross a live sky plot, find a signal buried in noise by correlation, drag a receiver and solve for position and clock error yourself, see why bunched satellites hurt accuracy, why relativity matters, and how navigation apps route you around traffic.

**Live site:** https://srikanthvodnala21.github.io/how-gps-works/

![Home page](docs/screenshots/home.png)

## What is inside

- **7 animated chapters**, each built around one large interactive scene.
- **42 narrated steps**: press *Auto-play* and each step re-poses the animation to show exactly what the text describes, or step through at your own pace.
- **Hands-on controls** in every scene (sliders, toggles, clickable diagrams) to experiment freely.
- A **deep dive** and **key points** for every chapter, plus **21 quiz questions** with explanations.
- **Progress tracking** saved in your browser (no account, no tracking), **dark and light themes**, keyboard-friendly controls, reduced-motion support and a responsive layout for phones and tablets.

## Chapters

| # | Chapter | What you will see |
|---|---|---|
| 1 | **The Satellites Overhead** | One-way broadcasts, medium Earth orbit, the 6-plane constellation, ground tracks, the sky plot and the three segments. |
| 2 | **Signals and Time** | What is broadcast, light-speed travel time, atomic clocks, pseudo-random codes, correlation and digging the signal out of noise. |
| 3 | **Trilateration: Turning Ranges into a Position** | Circles from one, two and three satellites, spheres in 3-D, the receiver clock problem and solving for position and time together. |
| 4 | **Why GPS Is Off by a Few Metres** | The error budget, ionosphere, multipath, satellite geometry (DOP), the wandering fix and urban canyons. |
| 5 | **Einstein in Your Pocket** | Special and general relativity, the net 38 µs/day, what would happen uncorrected, and how GPS compensates. |
| 6 | **Faster and More Precise** | Cold starts, assisted GPS, differential corrections, centimetre RTK, multi-constellation GNSS and sensor fusion. |
| 7 | **From a Position to Navigation** | Coordinates, map projections, map matching, route search with Dijkstra and A*, live traffic, and GPS as the world’s clock. |

## Screenshots

| | |
|---|---|
| ![Chapter scene](docs/screenshots/chapter-a.png) | ![Chapter scene, light theme](docs/screenshots/chapter-b.png) |

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build into dist/
npm run preview    # serve the production build
```

## How it is built

- **React + TypeScript + Vite**, styled with **Tailwind CSS**, page transitions with **Motion**.
- Every scene is hand-drawn on an HTML **canvas** with a small animation kit (`src/kit`): a DPR-aware `Canvas` that pauses when off screen, a step clock that replays a scene when the narration step changes, and an animated sequence-diagram renderer.
- Course content lives in `src/course/index.ts` (chapters, narration, deep dives, quizzes); scenes live in `src/course/scenes/` and load on demand.
- Hash-based routing, so the static build works on GitHub Pages without any server configuration.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds and publishes `dist/` to GitHub Pages.

## Contributing

Ideas, corrections and new scenes are welcome. Fork the repository, create a branch, run `npm run build` to make sure everything type-checks, and open a pull request with a screenshot of any visual change.

## Note

Educational illustrations: orbits, error sizes and counts are simplified and approximate. Not affiliated with any GNSS operator.

## License

[MIT](LICENSE)
