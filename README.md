# Kundan Kumar · Full-Stack Developer

[Visit my portfolio](https://kundan-kumar-portfolio.onrender.com/) to try four interactive examples from my software projects.

- **[HostelSwap](https://github.com/kkundantech/Hostel-Room-Exchange-Multi-Party-Swap-Platform-MERN-Stack-College-UMS-)** shows how a group of two to five students can exchange rooms.
- **[InternMatch](https://github.com/kkundantech/InternMatch)** compares résumé skills with a sample internship.
- **[PrepNexus](https://github.com/kkundantech/DSANexus)** steps through binary search with a target of your choice.
- **[CodeDrop](https://github.com/kkundantech/CODEDROP)** demonstrates how a Redis cache handles repeat requests and expiration.

The examples run in the browser with sample data. The site includes a [one-page résumé](dist/Kundan-Kumar-Resume.pdf) and links to my GitHub and LinkedIn profiles. The [certificate gallery](https://kundan-kumar-portfolio.onrender.com/#certificates) lets visitors filter by issuer and open each original certificate in a larger view.

## Run locally

The site uses plain HTML, CSS and JavaScript. The editable source, fonts and images are in `dist/`. All browser dependencies are bundled locally. No package installation is needed to run the site.

```sh
node check.mjs
python -m http.server 8000 --directory dist
```

Open [localhost on port 8000](http://localhost:8000). On Windows, use `py` if Python is installed through the Windows launcher.

## Deployment

The [Render Blueprint](render.yaml) defines one static site. Render runs `node check.mjs` and publishes only `dist/` after the checks pass. The site tracks the `main` branch. No database, environment variables or API keys are required.

## Animation and credits

The skills globe loads on approach and uses [Three.js](https://threejs.org/) 0.180.0 with CSS3DRenderer and [Simple Icons](https://simpleicons.org/) 15.14.0. Drag or use the arrow keys to turn it. The pause button stops automatic rotation. The site respects reduced motion preferences.

The button and word effects adapt [Magic UI Shimmer Button](https://magicui.design/docs/components/shimmer-button) and [Text Reveal](https://magicui.design/docs/components/text-reveal) from the [21st.dev](https://21st.dev/) component collection for plain JavaScript and CSS. Card tilt uses pointer position. The [vendor licenses](dist/assets/vendor) and [font licenses](dist/assets/fonts) are included with the site.
