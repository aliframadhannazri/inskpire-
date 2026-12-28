# Phone version for the QR code

The QR code opens a web copy of the app hosted as a Claude artifact. That host blocks the
database, so this copy uses the built-in shop and Issue 1 data (lib/offline.ts).

To rebuild it after changing the app (Claude usually does this for you):

1. In app.json set `expo.experiments.baseUrl` to `/__BASE__`, run
   `npx expo export -p web --output-dir /tmp/webb`, then put app.json back.
2. `python3 scripts/hosted-web/prep.py /tmp/webb /tmp/appweb` (makes the copy work from any folder,
   with `__INKSPIRE_OFFLINE__` switched on).
3. `python3 scripts/hosted-web/rename.py /tmp/appweb` (the host won't take files starting with `_`).
4. Upload every file in /tmp/appweb to the "Inkspire app" artifact.
