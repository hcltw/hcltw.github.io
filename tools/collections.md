# Collection updates

Use the existing workbooks. Keep the private folder outside this repository. Never copy the workbooks, source photos, private notes or photo index into Git. Leave Publications to its separate maintenance process.

## Routine

1. Preview with Python 3.11 or later, openpyxl and Pillow with WebP support. Replace PRIVATE_FOLDER with the directory containing Coffee and Postcards.

   ```sh
   python tools/sync_collections.py "PRIVATE_FOLDER"
   ```

2. Review the listed IDs. Fix missing data in the original cells. Do not invent a location or a visit. Run the same command with `--apply` to write the reviewed local changes. If an ID disappears, confirm that it really should be removed before adding `--allow-remove`. Removing a file from the current site does not remove past Git history.
3. Run `hugo --minify` with Hugo Extended 0.160.0. Check both collection pages and the Git diff. Stage only the intended public changes. The script never commits or publishes.

## Postcards

- Use Postcards/MetaData.xlsx, first tab. Keep the existing column names. Each published photo needs a unique photo_id such as P058 and a matching Postcards/P058.jpg. Never reuse an ID. Only Excel TRUE in published is public.
- Date is an Excel date or YYYYMMDD. Leave unknown details blank. Use only coordinates suitable for public display. Leave both coordinates empty for gallery-only photos. Use location_zh for the Chinese caption.
- Keep the original JPG private. Only the resized WebP enters static/atlas. The generator applies orientation, strips metadata and limits the long edge to 2100 pixels. Hugo generates the 840-pixel thumbnail at build time. Do not commit thumbnails.
- The private .fieldnotes-photos.json tracks source sizes, timestamps and hashes plus public image hashes. Metadata compares directly with the checked-in JSON by ID. No dirty flag is needed. Use `--verify` after moving computers or replacing files with preserved timestamps. Use `--baseline` only to initialize a missing index after independently confirming existing public files match the originals. It trusts existing pairs.

## Coffee

- Use Coffee/MetaData.xlsx with Stores and Beans. Keep the existing longtitude header. Store IDs start with R, bean IDs with B. Use at least three digits. IDs alone are placeholders. Populated records and their drink_notes or personal_notes are intended for publication. Keep private notes elsewhere.
- Resolve store links to the correct branch and verify name, country, city and public coordinates. Leave ratings blank when unavailable. Translate Chinese into casual English in the original cells. Do not add translation tabs.
- A store can have zero or many bags. Link each bag to its store_id. Check blank bean fields against the official source only. NA means checked and unavailable. Do not research NA again. The owner's default for missing processing methods is Washed. Purchase does not imply a visit.
- New cities can use the regional map. To add local streets, register bounds, source, optional zoom and image in static/coffee/catalog.js. Check that pins lie inside the image. Keep the image attribution accurate. The same catalog holds flag-inspired colors and process colors. Custom drawings belong in processArt in tasting.js.
