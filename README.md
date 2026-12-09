# ✈ Lernflug

**A study timer disguised as a trip around the world:** pick an aircraft and a destination, and the real flight time becomes your study time. While you study, your plane flies live across a 3D globe. And if you're lucky, the dice send you on a **Moon mission with the Saturn V**, which uses the actual Apollo 11 timeline.

**▶ Open the app: https://narim9n.github.io/Learning-app/**

**Follow on TikTok: [@lernflug](https://www.tiktok.com/@lernflug)**

![Lernflug](docs/screenshot.png)

> Available in **English and German**: the app picks your device language, and you can switch with the 🌐 button at the bottom of the panel (or open it with `?lang=en` / `?lang=de`).

## Features

**Study flights**
- **Destination:** roll a random destination, pick one from the list or tap a country on the globe. There are about 140 real airports worldwide.
- **Aircraft:** eight real types with their real cruise speed and range, from the Cessna 172 via the A320, 787 and A380 to the Concorde. The Concorde gets you there faster, which means less study time.
- **Fuel stops:** if a destination is out of range, the route is planned automatically with stopovers.
- **Takeoff and landing:** a 3D airport scene with your aircraft rolling, rotating, lifting off and touching down, filmed like a planespotter.
- **Kudos and ranks:** you earn 1 kudo for every 10 minutes of study. Ranks go from passenger to flight legend.

**Moon mission 🚀 (rare surprise)**
- **How to get it:** every roll of the random-destination dice has a **1 in 200** chance of landing on the Moon. A mission you've started stays saved, and you can pick it up again with "Resume Moon mission".
- **Rocket:** the Saturn V, built to its real dimensions, lifts off from the real launch pad LC-39A at Kennedy Space Center.
- **Real timeline:** the five phases follow Apollo 11, with **102 h 45 min** in total from liftoff to the landing of the lunar module "Eagle".
- **In stages:** the mission clock only runs while you study. You can pause at any time, and your progress is saved.
- **Animations:** launch sequence, a 3D flight from Earth to the Moon with stage separations, and the Moon landing.

![Moon mission](docs/moon-mission.png)

**Space in real time 🌌**
- **Sky:** the background shows the real night sky, with constellations and the Milky Way.
- **Sun, Moon and planets** are where they actually are right now. The Moon also shows its current phase.

**Views**
- **🌍 Globe:** NASA satellite imagery of the Earth. You can spin and zoom it (mouse wheel, pinch or the +/− buttons). During a flight it works like the moving map on a seatback screen: it zooms in on your plane, shows nearby airports and your flight data.
- **🎥 Chase camera:** while a flight or the Moon mission is running, a small button above the globe switches to a 3D camera following the plane or the rocket, with clouds, contrails and flight instruments (altitude, ground speed, heading, distance left).
- The app runs on **iPhone, iPad and desktop**. On iPad and desktop, the globe is on the left and the controls are on the right.

## Install on iPhone or iPad

1. Open the app in **Safari**.
2. Tap **Share**, then **"Add to Home Screen"**.
3. Lernflug then opens full screen like a native app, with its own icon.

## Desktop app (Windows)

Grab **`Lernflug-Windows.exe`** from the [latest release](https://github.com/narim9n/Learning-app/releases/latest) and double-click it. You don't need to install anything, and it works **offline**: all maps, textures and libraries are included.

- It is built with [Neutralinojs](https://neutralino.js.org/) and runs in the Edge WebView2 that ships with Windows 10 and 11.
- The app isn't code-signed, so Windows SmartScreen may warn you. Click **More info → Run anyway**.
- **New releases:** push a tag such as `v1.1.0`, and GitHub Actions builds the app and attaches it to a release (see `.github/workflows/release.yml`). To build by hand, run `node desktop/prepare.mjs`, then in `desktop/` run `npx @neutralinojs/neu update --latest` and `npx @neutralinojs/neu build --release`.

## Files

| File | Contents |
|---|---|
| `index.html` | The app: globe, flights, controls, 3D views |
| `himmel.js` | Sky calculations: stars, Sun, Moon, planets |
| `mond.js` | Moon mission: phases, mission clock, launch and landing scenes |
| `flugzeuge3d.js` | Detailed 3D aircraft models built from each type's real dimensions |
| `flughafen3d.js` | 3D takeoff and landing scene: runway, lights, terminal, spotter camera |
| `icon.png` | Home screen icon |
| `models/` | Optional real 3D aircraft models (see `models/README.txt`) |
| `desktop/` | Desktop build: offline bundling script and Neutralino config |

Your progress (study time, kudos, mission state) is stored only in your device's browser.

## Data sources

- **Country borders:** [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas)
- **Earth imagery:** NASA Blue Marble, with relief and water maps from [three-globe](https://github.com/vasturiano/three-globe)
- **Moon texture:** from the [three.js](https://threejs.org/) examples
- **Planet orbits:** approximate orbital elements from NASA JPL
- **Moon position:** simplified formula after Jean Meeus
- **Mission timeline:** NASA's Apollo 11 mission report
- **Libraries:** [three.js](https://threejs.org/), [d3](https://d3js.org/), [topojson-client](https://github.com/topojson/topojson-client)

Aircraft and rocket dimensions and cruise speeds are rounded. The 3D view of the Moon mission is not to scale, so that the Earth and the Moon fit on screen together.
