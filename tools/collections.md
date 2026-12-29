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
- Keep the original JPGs and the transparent seal Postcards/Alpine.png private. Back up both when moving computers. Always use the sync script to produce public images. It applies orientation, strips metadata, limits the long edge to 2100 pixels and stamps the upper right before encoding WebP. Only the stamped WebP enters static/atlas. Hugo generates the 840-pixel thumbnail from it at build time. Do not commit thumbnails.
- The private .fieldnotes-photos.json tracks source sizes, timestamps and hashes, public image hashes and the seal recipe. Replacing Alpine.png triggers a rebuild from the originals. Bump the recipe version when changing the rendering code. Caption edits alone leave the images untouched. Use `--verify` after moving computers or replacing files with preserved timestamps. Use `--baseline` only after verifying the originals to regenerate unindexed photos.

## Coffee

- Use Coffee/MetaData.xlsx with Stores and Beans. Keep the existing longtitude header. Store IDs start with R, bean IDs with B. Use at least three digits. IDs alone are placeholders. Populated records and their drink_notes or personal_notes are intended for publication. Keep private notes elsewhere.
- Resolve store links to the correct branch and verify name, country, city and public coordinates. Leave ratings blank when unavailable. Translate Chinese into casual English in the original cells. Do not add translation tabs.
- A store can have zero or many bags. Link each bag to its store_id. Check blank bean fields against the official source only. NA means checked and unavailable. Do not research NA again. The owner's default for missing processing methods is Washed. Purchase does not imply a visit.
- Coffee shares the Natural Earth country outlines with Postcards. New cities need only public store coordinates and a consistent city name. For a new country, verify its polygon ownership in static/atlas/world.js and register its outline in window.regions. Check the country view and the grouped pins. Keep flag and process colors in static/coffee/catalog.js and review new flavor terms in tasting.js.
