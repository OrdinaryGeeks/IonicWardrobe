# Wardrobe (Ionic React + Capacitor)

Photograph your clothes, sort them into categories, dress a mannequin, and plan outfits on a calendar.

## Tabs
- **Closet**: take a photo (camera FAB) or choose one from the library, then pick a category (hats, tops, outerwear, dresses, bottoms, shoes, accessories). Tap an item to rename it, recategorize it or delete it.
- **Mirror**: choose a category, then tap clothes to put them on the mannequin. A dress replaces a top and bottom. Shuffle builds a random outfit, and **Save** stores the outfit.
- **Outfits**: a calendar where days with scheduled outfits are highlighted. Pick a day, tap **Schedule** and choose a saved outfit. Lists upcoming outfits and all saved outfits (swipe to delete).

Data is stored on the device in IndexedDB.

## Run in the browser
```bash
npm install
npm run dev
```
In the browser, the camera uses `@ionic/pwa-elements` (webcam or file picker).

## Run on a device
```bash
npm run build
npx cap add android   # and/or: npx cap add ios
npx cap sync
npx cap open android  # or: npx cap open ios
```
**Camera permissions**
- iOS: add `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription` to `ios/App/App/Info.plist`.
- Android: `@capacitor/camera` adds the permissions it needs. If you choose from the gallery on older Android versions, add `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE` to `AndroidManifest.xml`.
