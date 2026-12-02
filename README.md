# My Cloud

Your files, saved online. One folder of plain files, no build step.

- **Files** are saved to the `JewishKidsHub/Assets` repo (in a `cloud/` folder) and opened from `assets.jewishkidshub.com`
- **Data** (names, folders, stars, bin) lives in your Realtime Database under `myCloud`
- **No sign-in.** The app opens with the upload code (the same one in `adminSecrets/uploadCode`). It's remembered on that device until you press **Lock**
- **Limit:** 10 GB in total, 50 MB per file. Change `quotaGB` and `maxFileMB` in `config.js`

## Put it online

1. Put this whole folder in a GitHub repo and turn on **Settings → Pages → Deploy from a branch → main / (root)**.
2. Firebase Console → Realtime Database → **Rules**. Add the two nodes from `database.rules.json` next to your existing rules (don't replace the whole file), then **Publish**.
3. Open the site, enter the upload code, and upload.

If you make a new upload code, update `adminSecrets/uploadCode`. The new code works straight away and old devices are locked out.

## Good to know

- **Size.** GitHub recommends keeping a repo under about 5 GB, and a repo that is published as a website (Pages) can only publish 1 GB. If `assets.jewishkidshub.com` is published through Pages, the cloud files should go in their own repo instead. Change `github` and `cdn` in `config.js` to match.
- **Privacy.** Without sign-in, anyone who has a file's exact link can open it, and the file names are readable in the database. Links can't be guessed, but treat this as unlisted, not secret. Don't put anything sensitive here.
- **The 10 GB limit** is checked by the app when uploading, not enforced by the server.
- New files open straight away on the device that uploaded them, and on other devices after the file site republishes (about a minute).
- HTML, SVG and script files are saved with a plain extension so they can't run as pages. They keep their real name when downloaded.
- Keep another copy of anything important.
- Photos and videos get previews. Other files show an icon; PDFs, audio and video open in the viewer.

## Test locally

`npx serve .` then open the printed address (opening the file directly won't work).
