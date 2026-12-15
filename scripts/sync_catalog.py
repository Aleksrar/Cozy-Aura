#!/usr/bin/env python3
"""
Снимок каталога Cozy Aura из Supabase для витрины.

Зачем: у части покупателей в России supabase.co не открывается без VPN. GitHub Actions
работает на серверах GitHub и до Supabase достаёт. Скрипт забирает товары, категории и
одобренные отзывы, скачивает картинки из Supabase Storage в репозиторий и сохраняет всё
в data/catalog.json. Сайт читает этот файл с GitHub Pages, а он открывается у всех.

Запускается из .github/workflows/sync-catalog.yml. Только стандартная библиотека Python.
"""
import hashlib
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE = os.environ["SUPABASE_URL"].rstrip("/")
KEY = os.environ["SUPABASE_ANON_KEY"]

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "catalog.json"
IMG_DIR = ROOT / "img" / "synced"
STORAGE_PREFIX = BASE + "/storage/v1/object/public/"
ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
UA = "cozy-aura-sync/1.0"


def api_headers():
    headers = {"apikey": KEY, "Accept": "application/json", "User-Agent": UA}
    if KEY.startswith("eyJ"):  # старые ключи anon — JWT, их передают и как Bearer
        headers["Authorization"] = "Bearer " + KEY
    return headers


def api(path, optional=False):
    req = urllib.request.Request(
        BASE + "/rest/v1/" + path,
        headers=api_headers(),
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.load(resp)
    except urllib.error.HTTPError as err:
        if optional and err.code in (400, 401, 403, 404):
            print(f"[!] {path.split('?')[0]}: HTTP {err.code}, пропускаем")
            return []
        raise


def localize(row, used):
    """Скачивает картинку из Supabase Storage и подменяет image_url на локальный путь."""
    url = row.get("image_url")
    if isinstance(url, str) and url.startswith("img/synced/"):
        used.add(Path(url).name)  # уже локальная копия: не удаляем при очистке
        return
    if not isinstance(url, str) or not url.startswith(STORAGE_PREFIX):
        return  # остальные локальные img/... и чужие ссылки не трогаем
    digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:12]
    ext = Path(urllib.parse.urlparse(url).path).suffix.lower()
    if ext not in ALLOWED_EXT:
        ext = ".jpg"
    dest = IMG_DIR / f"{digest}{ext}"
    if not dest.exists():
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                dest.write_bytes(resp.read())
        except Exception as err:  # noqa: BLE001
            print(f"[!] не удалось скачать {url}: {err}")
            return
    row["image_origin"] = url
    row["image_url"] = f"img/synced/{dest.name}"
    used.add(dest.name)


def main():
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)

    products = api("products?select=*&status=neq.hidden&order=sort_order.asc,id.asc")
    categories = api("categories?select=slug,label,image_url,sort_order&order=sort_order.asc,slug.asc", optional=True)
    reviews = api("reviews?select=id,author_name,text,created_at&is_approved=eq.true&order=created_at.desc", optional=True)

    old = {}
    if DATA_FILE.exists():
        try:
            old = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except ValueError:
            old = {}

    # защита: не затираем рабочий снимок пустым ответом (например, при сбое доступа)
    if not products and old.get("products") and not os.environ.get("FORCE_EMPTY"):
        print("[x] Supabase вернул пустой каталог, а в снимке товары есть. Снимок не меняю.")
        sys.exit(1)

    used = set()
    for row in products:
        localize(row, used)
    for row in categories:
        localize(row, used)

    snapshot = {"products": products, "categories": categories, "reviews": reviews}

    old_cmp = {k: v for k, v in old.items() if k != "generated_at"}
    if old_cmp == snapshot:
        print("Изменений нет.")
    else:
        snapshot["generated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        DATA_FILE.write_text(
            json.dumps(snapshot, ensure_ascii=False, indent=1, sort_keys=True) + "\n",
            encoding="utf-8",
        )
        print(f"Снимок обновлён: товаров {len(products)}, категорий {len(categories)}, отзывов {len(reviews)}.")

    # удаляем картинки, на которые больше нет ссылок
    for f in IMG_DIR.iterdir():
        if f.is_file() and f.name not in used:
            f.unlink()
            print(f"Удалён неиспользуемый файл {f.name}")


if __name__ == "__main__":
    main()
