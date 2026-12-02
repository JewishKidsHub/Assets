# My Cloud

Your files, saved online. A folder of plain files, no build step.

- **Files** are saved in a GitHub repo of yours (in a `cloud/` folder)
- **Data** (names, folders, stars, bin) lives in the chores Realtime Database (`chores-1a540`) under `myCloud`. The chores data is not touched
- **No sign-in.** The app opens with the upload code. It's remembered on that device until you press **Lock**
- **Limit:** 10 GB in total, 50 MB per file. Change `quotaGB` and `maxFileMB` in `config.js`

## Set it up (once)

1. **GitHub repo.** Make a new **public** repo (for example `my-cloud-files`). Put its owner and name in `config.js` (`github`).
2. **Upload code.** On GitHub go to Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Pick **only that repo** and set **Contents: Read and write**. Copy the token.
3. **Save the code.** Firebase Console → `chores-1a540` → Realtime Database → Data. Add a node `cloudSecrets` with a child `uploadCode` whose value is the token.
4. **Rules.** Realtime Database → Rules. Add the three nodes from `database.rules.json` next to your existing rules (don't replace the whole file), then Publish.
5. **Put the app online.** Put this folder in any GitHub repo (or Netlify, like the chores app). The app is just these files.

Open it, enter the token as the code, and upload. To change the code later, make a new token and update `cloudSecrets/uploadCode`. The new one works straight away and old devices are locked out.

## Good to know

- **Privacy.** Without sign-in, anyone who has a file's exact link can open it, and file names are readable in the database. Links can't be guessed, but treat this as unlisted, not secret. Don't put anything sensitive here.
- **Size.** GitHub recommends keeping a repo under about 5 GB, so the 10 GB limit is past what GitHub is comfortable with. If the repo gets too big, start a second one.
- **The 10 GB limit** is checked by the app when uploading, not enforced by the server.
- HTML, SVG and script files are saved with a plain extension so they can't run as web pages. They keep their real name when downloaded.
- Keep another copy of anything important.
- Photos and videos get previews. PDFs, audio and video open in the viewer. Other files show an icon.

## Test locally

`npx serve .` then open the printed address (opening the file directly won't work).
