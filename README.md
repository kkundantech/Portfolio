# Kundan Kumar · Full-Stack Developer

My personal portfolio features three interactive examples from my software projects.

- **[HostelSwap](https://github.com/kkundantech/Hostel-Room-Exchange-Multi-Party-Swap-Platform-MERN-Stack-College-UMS-)** shows how a group of two to five students can exchange rooms.
- **[InternMatch](https://github.com/kkundantech/InternMatch)** compares résumé skills with a sample internship.
- **[CodeDrop](https://github.com/kkundantech/CODEDROP)** demonstrates how a Redis cache handles repeat requests and expiration.

The examples run in the browser with sample data. The site includes a [one-page résumé](dist/Kundan-Kumar-Resume.pdf) and links to my GitHub and LinkedIn profiles.

## Run locally

The site uses plain HTML, CSS and JavaScript. The editable source, fonts and images are in `dist/`. There are no npm dependencies.

```sh
node check.mjs
python -m http.server 8000 --directory dist
```

Open [localhost on port 8000](http://localhost:8000). On Windows, use `py` if Python is installed through the Windows launcher.

## Deploy on Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/kkundantech/Portfolio)

The [Render Blueprint](render.yaml) defines one static site. Render runs `node check.mjs` and publishes only `dist/` after the checks pass. The site tracks the `main` branch. No database, environment variables or API keys are required.

Font licenses are included in [dist/assets/fonts](dist/assets/fonts).
