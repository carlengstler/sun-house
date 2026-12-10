# Sun House

A small 3D architecture puzzle for iPhone. A house split into four room tiles floats on an island. The sun is fixed on the south side. Turn and swap the rooms so the windows catch the sun, the doors connect and the roof closes.

The game is a web page (`www/`), wrapped as a native iOS app with [Capacitor](https://capacitorjs.com). The same code runs in a browser, as a home-screen web app, and as an App Store app.

## Project layout

| Path | What it is |
| --- | --- |
| `www/index.html` | The whole game: 3D scene, levels, scoring, UI |
| `www/vendor/three.min.js` | Three.js r149, bundled so the app works offline |
| `www/fonts/` | Archivo font (SIL Open Font License) |
| `ios/` | The Xcode project Capacitor generated. You don't need to edit it |
| `capacitor.config.json` | App name, bundle id (`appId`) and iOS options |
| `codemagic.yaml` | Cloud build: builds the iOS app on a rented Mac and sends it to TestFlight |
| `.github/workflows/pages.yml` | Publishes `www/` to GitHub Pages (free web version) |
| `tools/make-icons.js` | Draws the app icon and splash screens (`npm run icons`) |
| `tools/serve.js` | Local test server (`npm run serve`) |

## Everyday work (on Windows)

```powershell
npm install
npm run serve
```

Open `http://localhost:5173` on the PC. To try it on your iPhone, open the "phone" address the server prints in Safari (the phone must be on the same Wi-Fi).

After you change anything in `www/`, run `npm run sync` to copy it into the iOS project before the next app build. The cloud build also runs this step itself.

### Changing levels and scoring

Near the top of the script in `www/index.html`:

- `LEVELS`: each level has a name, an intro text, a seed for the starting shuffle, and four tiles.
- A tile's `s` lists its four sides in the order north, east, south, west, before any turning: `w` window, `g` glass front, `d` door, `-` wall. The roof's peak sits at the tile's south-east corner, so north and west are the outside walls when the roof is closed.
- `pv: 0` or `pv: 3` puts solar panels on the north or west roof slope.
- `WINPTS`, `SUNPTS` and the `evaluate()` function hold the scoring rules. The best possible score of each level is worked out automatically.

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
