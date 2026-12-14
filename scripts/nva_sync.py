#!/usr/bin/env python3
"""Update the site's generated data from Håvard Hamarsland's NVA record.

Runs in GitHub Actions before every build (and nightly). It writes two files:

  data/nva-media.yaml  podcasts, interviews, op-eds and other media contributions
  data/nva-new.yaml    peer-reviewed work from FROM_YEAR on that is not yet in
                       data/publications.yaml (matched on DOI, then title)

The hand-edited files (data/publications.yaml, data/media.yaml) are never
changed. If NVA can't be reached or answers with something unexpected, the
generated files are left exactly as they were, so the site keeps the last
good data.

Uses only the Python standard library.

  python scripts/nva_sync.py                 fetch from NVA
  python scripts/nva_sync.py --fixture F     read a saved NVA response instead
"""

import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

PERSON_ID = "642312"                      # Cristin/NVA person id
API = "https://api.nva.unit.no/search/resources"
FROM_YEAR = 2026                          # older papers missing from the curated list are not shown as new
PAGE = 100
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

ACADEMIC = {
    "AcademicArticle", "AcademicReview", "AcademicLiteratureReview",
    "AcademicChapter", "AcademicMonograph", "AcademicCommentary",
}
MEDIA = {
    "MediaPodcast": "Podcast",
    "MediaParticipationInRadioTv": "Radio/TV",
    "MediaInterview": "Interview",
    "MediaFeatureArticle": "Article",
    "MediaReaderOpinion": "Op-ed",
    "MediaBlogPost": "Blog",
    "PopularScienceArticle": "Article",
}
LANG = {"nob": "NO", "nno": "NO", "nor": "NO", "eng": "EN", "swe": "SV", "dan": "DA"}


# ---------- fetching ----------

def fetch_all():
    hits, seen, start = [], set(), 0
    while True:
        query = urllib.parse.urlencode({"contributor": PERSON_ID, "results": PAGE, "from": start})
        req = urllib.request.Request(
            f"{API}?{query}",
            headers={"Accept": "application/json", "User-Agent": "havardhamarsland.no site build"},
        )
        with urllib.request.urlopen(req, timeout=60) as r:
            page = json.load(r)
        batch = page.get("hits")
        if not isinstance(batch, list):
            raise ValueError("NVA response has no 'hits' list")
        fresh = [h for h in batch if h.get("identifier") not in seen]
        for h in fresh:
            seen.add(h.get("identifier"))
        hits.extend(fresh)
        total = int(page.get("totalHits", len(hits)))
        start += len(batch)
        if not fresh or len(hits) >= total or start >= 3000:
            return hits, total


# ---------- helpers ----------

def get(d, *path, default=None):
    for key in path:
        if isinstance(d, dict):
            d = d.get(key)
        elif isinstance(d, list) and isinstance(key, int) and len(d) > key:
            d = d[key]
        else:
            return default
    return default if d is None else d


def clean(s):
    return re.sub(r"\s+", " ", str(s or "")).strip()


def norm_title(s):
    s = unicodedata.normalize("NFKD", clean(s).lower())
    return re.sub(r"[^a-z0-9]+", "", s)


def norm_doi(s):
    s = clean(s).lower()
    return re.sub(r"^(https?://)?(dx\.)?doi\.org/", "", s)


def norm_url(s):
    s = clean(s).lower()
    s = re.sub(r"^https?://(www\.)?", "", s)
    return s.rstrip("/")


def my_role(entity):
    for c in get(entity, "contributors", default=[]):
        if str(get(c, "identity", "id", default="")).rstrip("/").endswith("/" + PERSON_ID):
            return get(c, "role", "type", default="")
    return None


def pub_date(entity):
    d = get(entity, "publicationDate", default={})
    y = str(d.get("year") or "").strip()
    if not y.isdigit():
        return "", None
    m = str(d.get("month") or "1").strip()
    dd = str(d.get("day") or "1").strip()
    m = int(m) if m.isdigit() and 1 <= int(m) <= 12 else 1
    dd = int(dd) if dd.isdigit() and 1 <= int(dd) <= 31 else 1
    return f"{int(y):04d}-{m:02d}-{dd:02d}", int(y)


def language(entity):
    code = str(entity.get("language") or "").rstrip("/").rsplit("/", 1)[-1]
    return LANG.get(code, "")


def spreaker_page(url):
    """Turn Spreaker download or slug links into the public episode page."""
    m = re.search(r"spreaker\.com/(?:v2/episodes/(\d+)|episode/(?:[^/?#]*--)?(\d+))", url)
    if m:
        return f"https://www.spreaker.com/episode/{m.group(1) or m.group(2)}"
    return url


def link(hit, entity):
    url = clean(get(entity, "reference", "doi"))
    if url:
        return spreaker_page(url)
    for ident in hit.get("additionalIdentifiers") or []:
        if ident.get("type") == "HandleIdentifier" and ident.get("value"):
            return ident["value"]
    return f"https://nva.sikt.no/registration/{hit.get('identifier')}"


def short_name(full):
    parts = clean(full).split(" ")
    if len(parts) < 2:
        return clean(full)
    initials = "".join(p[0].upper() for given in parts[:-1] for p in given.split("-") if p)
    return f"{parts[-1]} {initials}"


def author_list(entity):
    people = sorted(
        (c for c in get(entity, "contributors", default=[]) if get(c, "role", "type") == "Creator"),
        key=lambda c: c.get("sequence") or 9999,
    )
    names = [short_name(get(c, "identity", "name", default="")) for c in people]
    me = next((i for i, c in enumerate(people)
               if str(get(c, "identity", "id", default="")).rstrip("/").endswith("/" + PERSON_ID)), None)
    if len(names) <= 3 or me is None:
        return names if len(names) <= 3 else [names[0], "…", names[-1]]
    out = [names[0]]
    if me > 1:
        out.append("…")
    if 0 < me < len(names) - 1:
        out.append(names[me])
    if me < len(names) - 2:
        out.append("…")
    out.append(names[-1])
    if me == 0:
        out = [names[0], "…", names[-1]]
    return out


def journal_name(entity):
    ctx = get(entity, "reference", "publicationContext", default={})
    name = clean(ctx.get("name") or get(ctx, "series", "name") or get(ctx, "publisher", "name"))
    if name and name[1:] == name[1:].lower():           # NVA's channel register is often lower case
        small = {"of", "and", "the", "in", "for", "on", "a", "an", "to", "&"}
        words = name.split(" ")
        name = " ".join(w if (i and w.lower() in small) else w[:1].upper() + w[1:] for i, w in enumerate(words))
    return name


# ---------- curated data (read with simple patterns so no YAML library is needed) ----------

def curated_publications():
    text = (DATA / "publications.yaml").read_text(encoding="utf-8")
    dois = {norm_doi(m) for m in re.findall(r'^\s*doi:\s*"([^"]+)"', text, re.M)}
    titles = {norm_title(m) for m in re.findall(r'^\s*-\s*title:\s*"([^"]+)"', text, re.M)}
    return dois, titles


def curated_media():
    path = DATA / "media.yaml"
    text = path.read_text(encoding="utf-8") if path.exists() else ""
    urls = {norm_url(m) for m in re.findall(r'^\s*url:\s*"([^"]+)"', text, re.M)}
    titles = {norm_title(m) for m in re.findall(r'^\s*title:\s*"([^"]+)"', text, re.M)}
    return urls, titles


# ---------- building ----------

def build(hits):
    pub_dois, pub_titles = curated_publications()
    media_urls, media_titles = curated_media()
    media, new = [], []
    for hit in hits:
        entity = hit.get("entityDescription") or {}
        kind = get(entity, "reference", "publicationInstance", "type", default="")
        role = my_role(entity)
        title = clean(entity.get("mainTitle"))
        when, year = pub_date(entity)
        if not title or not year or role is None:
            continue

        if kind in MEDIA:
            url = link(hit, entity)
            if norm_url(url) in media_urls or norm_title(title) in media_titles:
                continue                                   # already in the hand-written list
            title = re.sub(r"\s+\|\s+[^|]{1,30}$", "", title)   # drop a trailing " | DN" style site suffix
            ctx = get(entity, "reference", "publicationContext", default={})
            outlet = clean(get(ctx, "partOf", 0, "seriesName") or ctx.get("disseminationChannel") or ctx.get("name"))
            media.append({
                "when": when, "outlet": outlet, "title": title, "url": url,
                "kind": MEDIA[kind], "language": language(entity), "nva": hit.get("identifier", ""),
            })

        elif kind in ACADEMIC and role == "Creator" and year >= FROM_YEAR:
            doi = clean(get(entity, "reference", "doi"))
            if (doi and norm_doi(doi) in pub_dois) or norm_title(title) in pub_titles:
                continue                                   # already curated
            new.append({
                "title": title, "journal": journal_name(entity), "year": year,
                "authorlist": author_list(entity), "takeaway": "",
                "theme": "new", "themelabel": "Recent",
                "doi": doi or link(hit, entity), "oa": "", "pubmed": "",
                "when": when, "nva": hit.get("identifier", ""),
            })

    media.sort(key=lambda x: (x["when"], x["title"]), reverse=True)
    new.sort(key=lambda x: (x["when"], x["title"]), reverse=True)
    return media, new


def to_yaml(items, header):
    q = lambda v: json.dumps(v, ensure_ascii=False)      # JSON strings are valid YAML scalars
    lines = [header.rstrip(), ""]
    if not items:
        return "\n".join(lines + ["[]", ""])
    for item in items:
        first = True
        for key, value in item.items():
            if isinstance(value, list):
                value = "[" + ", ".join(q(v) for v in value) + "]"
            elif isinstance(value, int):
                value = str(value)
            else:
                value = q(value)
            lines.append(("- " if first else "  ") + f"{key}: {value}")
            first = False
        lines.append("")
    return "\n".join(lines)


def write_if_changed(path, text):
    old = path.read_text(encoding="utf-8") if path.exists() else None
    if old != text:
        path.write_text(text, encoding="utf-8")
        return True
    return False


def main(argv):
    try:
        if len(argv) == 3 and argv[1] == "--fixture":
            page = json.loads(Path(argv[2]).read_text(encoding="utf-8"))
            hits, total = page["hits"], page.get("totalHits", len(page["hits"]))
        else:
            hits, total = fetch_all()
        if total and len(hits) < 0.9 * total:
            raise ValueError(f"only got {len(hits)} of {total} NVA results")
        media, new = build(hits)
    except Exception as exc:                               # keep the last good data
        print(f"::warning::NVA update skipped, keeping previous data: {exc}")
        return 0

    header = "# Generated from NVA by scripts/nva_sync.py. Do not edit: changes are overwritten.\n"
    changed = write_if_changed(DATA / "nva-media.yaml", to_yaml(media, header + "# Media contributions (podcasts, interviews, op-eds) not already in media.yaml."))
    changed |= write_if_changed(DATA / "nva-new.yaml", to_yaml(new, header + f"# Peer-reviewed work from {FROM_YEAR} on that is not yet in publications.yaml.\n# To sort a paper, copy it into publications.yaml and add a theme and a takeaway."))
    print(f"NVA: {len(hits)} results; {len(media)} media items; {len(new)} new papers; {'changed' if changed else 'no change'}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
