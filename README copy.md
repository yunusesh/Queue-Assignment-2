# M/M/1 Roller Coaster Queue Simulator (GitHub Pages)

A static, browser-only M/M/1 queue simulation. No Java server, build step, external libraries, or dependencies required.

## Run locally

Open `index.html` directly in a browser, or serve the folder with a local static server. (No backend API is used.)

## Publish with GitHub Pages

1. Create a GitHub repository and upload `index.html`, `style.css`, and `app.js` to its root. Alternatively, place these files in a `docs/` directory and select that directory as the publishing source.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch (typically `main`) and the folder (`/(root)` or `/docs`), then save.
5. After deployment, visit the URL shown in the Pages settings. For a project site, it usually looks like `https://USERNAME.github.io/REPOSITORY/`.

All assets use relative paths, so the site works under a repository subpath as well as a root domain.

## Model

- Poisson arrivals: exponential inter-arrival times with rate λ.
- Exponential service durations with rate μ.
- One server, FIFO waiting queue.
- Statistics: waiting guests, arrivals, served, observed average queue wait, simulation time, and server utilization.
- Simulation speed is adjustable.

The simulation's average wait is the observed waiting time among guests served so far (not including guests currently waiting or being served). Utilization is measured as accumulated busy time divided by elapsed simulation time. A stable M/M/1 system requires λ < μ.
