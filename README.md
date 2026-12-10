# Sun House

A small 3D architecture puzzle for iPhone. A house split into four room tiles floats on an island. The sun is fixed on the south side. Turn and swap the rooms so the windows catch the sun, the doors connect and the roof closes.

The game is a web page (`www/`), wrapped as a native iOS app with [Capacitor](https://capacitorjs.com). The same code runs in a browser, as a home-screen web app, and as an App Store app.

## Project layout

| Path | What it is |
| --- | --- |
| `art/sun-house.blend` | **Your models**: the island, the sun and the house in four tiles |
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

### Model everything where it belongs

Build the house assembled on the island, exactly as the finished puzzle should look. The game uses your positions as they are: the island, the sun (its distance and height), trees, everything. Only the tiles move: the game shuffles them at the start, and the player turns and swaps them back.

- **Units:** 1 Blender unit is 1 metre. The island top is at Z = 0.
- **Directions:** +Y is north, +X is east, −Y is south.
- **Tile squares:** the four tile centres are at X = ±0.5, Y = ±0.5.
- **Tile origin:** put each tile's origin at the centre of its floor. That is the point it turns around.
- **Apply scale** (Ctrl+A > Scale) before exporting, so windows sit where you see them.

### Naming

Names say only *what* something is. Directions are never typed in: the game works them out from where things sit.

| Name | What the game does with it |
| --- | --- |
| `Tile Kitchen`, `Tile Bedroom`, ... | A tile: anything whose name starts with `Tile`. Parent all of the tile's parts to it (walls, roof, windows); they move with it. The text after "Tile" is the room name shown in the scoring list |
| `Window` (copies become `Window.001`, ...) | A window in a wall. Parent it to its tile. It faces the side of the tile it sits on |
| `Roof window` | A window in the roof. Parent it to its tile. It faces the side of the roof it sits on |
| `Sun` | The sun. The light shines from where you put it |
| anything else | Geometry only; not scored |

The export check (`npm run models`) lists each tile with its windows and warns about windows that are not parented to a tile.

Hidden objects are not exported, so you can keep reference objects in the file.

### Scoring

The rules sit at the top of the script in `www/index.html`:

```js
const POINTS = {
  'Window': {N:1, E:2, S:4, W:2},
};
const INSIDE_WALL = 0; // a window that faces the wall of another room
const ROOF_FULL = 2;   // roof points when two walls above the eaves cover each other completely
```

**Windows:** every window is checked for the direction it faces right now. A window on a wall shared with another room scores `INSIDE_WALL`. To score a new kind of thing (for example `Door`), add a line to `POINTS` and use the same name in Blender.

**Roof:** each tile's roof leaves a wall above the eaves on each side: a full rectangle on the high side, triangles on the sloped sides, nothing on the low side. The game measures this from your model (no naming needed), so any roof shape works. Where two tiles touch, the points are `ROOF_FULL` times the share of the full rectangle that both walls cover, rounded to halves:

| Where two tiles touch | Points |
| --- | --- |
| Full wall against full wall | 2 |
| Full wall against a triangle | 1 |
| Two triangles, high on the same end | 1 |
| Two triangles, high on opposite ends | 0.5 |
| Anything against an open side | 0 |

A 2x2 house has 4 places where tiles touch. Roof walls on the outside of the house score nothing.

The best possible score is worked out automatically from your model. Every round starts with the tiles in random places and turns (always below half the best score, so no round starts with a star).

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
