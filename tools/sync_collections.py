"""Preview public collection changes. Writes only with --apply. No network or Git."""
import argparse
import hashlib
import json
import re
from datetime import date, datetime
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

import openpyxl
from PIL import Image, ImageOps

SITE = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def replace(path, data):
    tmp = path.with_suffix(path.suffix + ".tmp")
    with tmp.open("xb") as stream:
        stream.write(data)
    tmp.replace(path)


def rows(book, sheet, fields):
    it = iter(sheet.values)
    header = list(next(it))
    fields = fields.split()
    if any(header.count(k) != 1 for k in fields):
        raise ValueError(f"{book}/{sheet.title}: check headers {fields}")
    for values in it:
        row = {k: values[header.index(k)] for k in fields}
        if any(v is not None for v in row.values()):
            yield row


def identifier(value, prefix, seen):
    if not re.fullmatch(prefix + r"[0-9]{3,}", str(value)) or value in seen:
        raise ValueError(f"Missing, invalid or duplicate {prefix} ID: {value}")
    seen.add(value)
    return value


def coords(row, lon):
    a, b = row["latitude"], row[lon]
    if not (-90 <= float(a) <= 90 and -180 <= float(b) <= 180):
        raise ValueError("Invalid public coordinates")
    return float(a), float(b)


def text(value):
    return "" if value in (None, "NA") else str(value).strip()


def coffee(book):
    stores, seen = {}, set()
    for r in rows("Coffee", book["Stores"], "store_id name google_map country city ratings drink_notes latitude longtitude"):
        if not any(v is not None for k, v in r.items() if k != "store_id"):
            continue
        i = identifier(r["store_id"], "R", seen)
        if not all(r[k] for k in ("name", "city", "country", "google_map")):
            raise ValueError(f"{i}: resolve the store name, country, city and Maps link first")
        if urlsplit(r["google_map"]).scheme != "https":
            raise ValueError(f"{i}: expected an HTTPS link")
        lat, lon = coords(r, "longtitude")
        if r["ratings"] is not None and not 0 <= float(r["ratings"]) <= 5:
            raise ValueError(f"{i}: invalid rating")
        stores[i] = dict(id=i, name=r["name"], city=r["city"], country=r["country"],
                         lat=lat, lon=lon, rating=r["ratings"], url=r["google_map"],
                         comment=r["drink_notes"], beans=[])
    for r in rows("Coffee", book["Beans"], "bean_id store_id origin_country region roast process personal_notes"):
        if not any(v is not None for k, v in r.items() if k != "bean_id"):
            continue
        i = identifier(r["bean_id"], "B", seen)
        if r["store_id"] not in stores:
            raise ValueError(f"{i}: unknown store")
        origin = text(r["origin_country"])
        origin = {"Ethopia": "Ethiopia", "Columnbia": "Colombia"}.get(origin, origin)
        roast = text(r["roast"])
        process = text(r["process"])
        stores[r["store_id"]]["beans"].append(dict(
            id=i, origin=origin, region=text(r["region"]), roast=roast[:1].upper()+roast[1:],
            process="Washed" if process.lower() in ("", "unknown") else process,
            notes=text(r["personal_notes"]).replace("brwon", "brown")))
    if re.search("[一-鿿]", json.dumps(list(stores.values()), ensure_ascii=False)):
        raise ValueError("Translate new Coffee text in the original cells before syncing")
    return list(stores.values())


def photo_bytes(path, seal):
    with Image.open(path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail((2100, 2100), Image.Resampling.LANCZOS)
        image.info.clear()
        w, h = image.size
        size = max(1, round(min(max(w, h) * 261 / 2100, min(w, h) * 0.4)))
        mark = seal.resize((size, size), Image.Resampling.LANCZOS)
        image.paste(mark, (w - round(.0205 * w) - size, round(.0214 * h)), mark)
        out = BytesIO()
        image.save(out, "WEBP", quality=90)
        return out.getvalue()


def postcards(book, folder, previous, cache, args):
    data = (folder / "Alpine.png").read_bytes()
    recipe = "alpine-v1:" + hashlib.sha256(data).hexdigest()
    seal = Image.open(BytesIO(data)).convert("RGBA")
    if seal.getchannel("A").getextrema()[1] == 0:
        raise ValueError("Empty Alpine seal")
    seen, cards, updates, state = set(), [], {}, {}
    for r in rows("Postcards", book.active, "photo_id date country city location published latitude longitude location_zh"):
        if r["published"] is not None and not isinstance(r["published"], bool):
            raise ValueError("Postcards published must be an Excel TRUE or FALSE")
        if r["published"] is not True:
            continue
        i = identifier(r["photo_id"], "P", seen)
        src, dest = folder / (i+".jpg"), SITE / "static/atlas" / (i+".webp")
        stat = src.stat()
        stamp = [stat.st_size, stat.st_mtime_ns]
        old = cache.get(i, {})
        sha = old.get("sha") if not args.verify and old.get("stamp") == stamp else None
        sha = sha or digest(src)
        public = digest(dest) if dest.exists() else None
        if public and not old and i in previous and not args.baseline:
            raise ValueError(f"{i}: missing photo index. Verify originals before --baseline")
        if (not public or i not in previous or old.get("recipe") != recipe
                or sha != old["sha"] or public != old["public"]):
            print("Image:", i)
            updates[dest] = None  # Include planned images in the dry-run count.
            if args.apply:
                updates[dest] = photo_bytes(src, seal)
                if digest(src) != sha:
                    raise ValueError(f"{i}: source changed during processing")
                public = hashlib.sha256(updates[dest]).hexdigest()
        state[i] = dict(stamp=stamp, sha=sha, public=public, recipe=recipe)
        d = r["date"]
        if d:
            d = (d if isinstance(d, date) else datetime.strptime(str(d), "%Y%m%d")).strftime("%Y%m%d")
        lat, lon = coords(r, "longitude") if r["latitude"] is not None or r["longitude"] is not None else (None,None)
        cards.append(dict(id=i, date=d or "", country=text(r["country"]), city=text(r["city"]),
                          place=text(r["location"] or r["city"] or r["country"]), lat=lat,
                          lon=lon, zh=text(r["location_zh"])))
    return sorted(cards, key=lambda x:x["date"], reverse=True), updates, state


def sync(args):
    root = args.folder.resolve()
    index = root / ".fieldnotes-photos.json"
    if root.is_relative_to(SITE):
        raise ValueError("Keep the private collection outside the website")
    cache = read(index) if index.exists() else {}
    changes, removed, originals = {}, [], {}
    for name, key in (("Postcards", "cards"), ("Coffee", "coffee")):
        source = root / name / "MetaData.xlsx"
        originals[source] = digest(source)
        path = SITE / "data" / (key+".json")
        before = read(path)
        old = {x["id"]: x for x in before}
        book = openpyxl.load_workbook(source, read_only=True, data_only=True)
        try:
            if key == "coffee":
                items = coffee(book)
            else:
                items, images, state = postcards(book, source.parent, old, cache, args)
                changes.update(images)
        finally:
            book.close()
        if not items:
            raise ValueError(f"{name}: refusing empty collection")
        current = {x["id"]: x for x in items}
        for i in sorted(set(old) | set(current)):
            if old.get(i) != current.get(i):
                print(name, i, "added" if i not in old else "removed" if i not in current else "edited")
            if i not in current:
                removed.append(i)
        if key == "coffee":
            prior = {b["id"]: b for s in before for b in s["beans"]}
            after = {b["id"]: b for s in items for b in s["beans"]}
            for i in sorted(set(prior) | set(after)):
                if prior.get(i) != after.get(i):
                    print("Beans", i, "added" if i not in prior else "removed" if i not in after else "edited")
            removed.extend(sorted(set(prior) - set(after)))
        if old != current:
            changes[path] = (json.dumps(items, ensure_ascii=False, indent=2)+"\n").encode()
    if removed:
        print("Review removals:", ", ".join(removed))
        if not args.allow_remove:
            raise ValueError("Use --allow-remove only after reviewing IDs")
    print("Public files to write:", len(changes))
    if not args.apply:
        return
    if any(digest(p) != sha for p,sha in originals.items()):
        raise ValueError("Workbook changed during sync. Preview again.")
    for path, data in changes.items():
        replace(path, data)
    for i in removed:
        if i.startswith("P") and re.fullmatch(r"P[0-9]+", i):
            (SITE / "static/atlas" / (i+".webp")).unlink(missing_ok=True)
    if state != cache:
        replace(index, json.dumps(state, sort_keys=True).encode())


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path, help="Private parent of Coffee and Postcards")
    cli.add_argument("--apply", action="store_true", help="Write approved changes locally")
    cli.add_argument("--verify", action="store_true", help="Rehash originals even when size and timestamp match")
    cli.add_argument("--baseline", action="store_true", help="Rebuild unindexed public photos from verified originals")
    cli.add_argument("--allow-remove", action="store_true", help="Allow removal of reviewed IDs")
    sync(cli.parse_args())
