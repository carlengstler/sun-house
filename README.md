# Sun House

A small 3D architecture puzzle for iPhone. A house split into four room tiles floats on an island. The sun is fixed on the south side. Turn and swap the rooms so the windows catch the sun, the doors connect and the roof closes.

The game is a web page (`www/`), wrapped as a native iOS app with [Capacitor](https://capacitorjs.com). The same code runs in a browser, as a home-screen web app, and as an App Store app.

## Project layout

| Path | What it is |
| --- | --- |
| `art/sun-house.blend` | **Your models**: the island, the sun and the four room tiles |
| `www/models/sun-house.glb` | The models exported from Blender; the game loads this file |
| `www/index.html` | The game: camera, controls, scoring, UI |
| `www/vendor/` | Three.js r149 and its glTF loader, bundled so the app works offline |
| `www/fonts/` | Archivo font (SIL Open Font License) |
| `ios/` | The Xcode project Capacitor generated. You don't need to edit it |
| `capacitor.config.json` | App name, bundle id (`appId`) and iOS options |
| `codemagic.yaml` | Cloud build: builds the iOS app on a rented Mac and sends it to TestFlight |
| `.github/workflows/pages.yml` | Publishes `www/` to GitHub Pages (free web version) |
| `tools/export-models.js` | Exports the .blend to the .glb (`npm run models`) |
| `tools/make-icons.js` | Draws the app icon and splash screens (`npm run icons`) |
| `tools/serve.js` | Local test server (`npm run serve`) |

## Everyday work (on Windows)

```powershell
npm install
npm run serve
```

Open `http://localhost:5173` on the PC. To try it on your iPhone, open the "phone" address the server prints in Safari (the phone must be on the same Wi-Fi).

After you change anything in `www/`, run `npm run sync` to copy it into the iOS project before the next app build. The cloud build also runs this step itself.

## Making the models in Blender

Everything you see on the board comes from `art/sun-house.blend`. The game only adds the light, the camera and the controls.

**The workflow:** edit and save the .blend, run `npm run models`, refresh the game. Push to publish.

`npm run models` runs Blender in the background with the right export settings and checks the file. You can also export by hand: File > Export > glTF 2.0, format **glTF Binary (.glb)**, tick **Include > Custom Properties** and **+Y Up**, save over `www/models/sun-house.glb`.

### What the game looks for

| Object | How the game uses it |
| --- | --- |
| **4 room tiles** | Any object with a custom property `sides`. These are the pieces you turn and swap |
| **`Sun`** | An object with exactly this name. It is placed in the sky as is, and **its position sets the sunlight direction**. Keep it on the south side (−Y) |
| **Everything else** | Island, compass letters, trees, rocks... Floats with the board, exactly where you put it |

Hidden objects are not exported, so you can keep reference objects in the file.

### Rules for the room tiles

- **Units:** 1 Blender unit is 1 metre; one tile is about 1 × 1. The island top is at Z = 0 and tiles stand on it.
- **Directions:** +Y is north, +X is east, the sun is in the south (−Y).
- **Origin:** each tile's origin is the centre of its floor. Where the tile sits in Blender does not matter (the game moves it onto the board), so the starter file lines them up beside the island. Apply rotation and scale (Ctrl+A) before exporting.
- **Model each tile as the north-west quarter of the house:** outside walls face north and west, and the roof peak sits on the south-east corner. The game turns the tiles into the other corners.
- Each tile can be one object or a parent with child objects; custom properties go on the top object.

### Custom properties on a tile (Object properties > Custom Properties)

| Property | Example | Meaning |
| --- | --- | --- |
| `sides` | `w---` | What each wall has, in the order **north, east, south, west**: `w` window, `g` glass front, `d` door, `-` plain wall. This is what the scoring reads, so update it when you move a window |
| `room` | `Kitchen` | The room's name, shown in the scoring list |
| `pv` | `0` | Optional: solar panels on the north (`0`) or west (`3`) roof slope |

The best possible score is worked out automatically from the `sides` of your four tiles, so changing a tile's windows changes the puzzle.

### Scoring

The scoring rules (`WINPTS`, `SUNPTS` and `evaluate()`) are near the top of the script in `www/index.html`. The starting shuffle uses `seed` in `LEVELS`.

## Option A: free web app on the home screen

1. Push this folder to a GitHub repository.
2. In the repository: Settings > Pages > Source: **GitHub Actions**.
3. Each push to `main` publishes the game. The address appears under Settings > Pages.
4. On the iPhone, open that address in Safari, tap Share > **Add to Home Screen**. It opens full screen with its own icon.

No haptics in this version. Everything else works.

## Option B: real App Store app, built without a Mac

Codemagic rents a Mac in the cloud, builds the app and uploads it to TestFlight. Its free tier covers about 500 build minutes a month; one build takes roughly 5 to 10 minutes.

**Once:**

1. Join the [Apple Developer Program](https://developer.apple.com/programs/) (99 USD a year).
2. Choose your bundle id, for example `com.yourname.sunhouse`. It has to be unique across the whole App Store. Put it in `capacitor.config.json` (`appId`) and `codemagic.yaml` (`bundle_identifier`), then run `npm run sync`.
3. In [App Store Connect](https://appstoreconnect.apple.com): My Apps > **+** > New App, using that bundle id (register it under Certificates, Identifiers & Profiles > Identifiers if it isn't offered). Copy the app's numeric **Apple ID** (App Information) into `APP_STORE_APPLE_ID` in `codemagic.yaml`.
4. In App Store Connect: Users and Access > Integrations > App Store Connect API > generate a key with the **App Manager** role. Download the `.p8` file (only possible once) and note the Issuer ID and Key ID.
5. Push this folder to a GitHub repository.
6. Sign in to [Codemagic](https://codemagic.io) with GitHub and add the repository.
7. In Codemagic: Team settings > Integrations > Developer Portal > add the API key and name it exactly **Sun House ASC**.
8. In Codemagic: Team settings > Code signing identities: generate an **Apple Distribution** certificate, then fetch the **App Store** provisioning profile for your bundle id. Codemagic creates both through the API key.

**Each release:** push to `main`, or press Start new build in Codemagic. When it's done, the build shows up in the **TestFlight** app on your iPhone (install TestFlight from the App Store and accept the invite as a tester). From App Store Connect you can later submit the same build for App Store review.

## Credits

Three.js (MIT). Archivo by Omnibus-Type (SIL Open Font License 1.1).
