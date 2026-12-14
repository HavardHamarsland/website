# havardhamarsland.no

Personal research website of Håvard Hamarsland, built with [Quarto](https://quarto.org) and published to GitHub Pages by `.github/workflows/publish.yml`. It rebuilds on every change to `main`, every night, and when you press **Run workflow** under the Actions tab.

## Changing text

Every page is a plain text file. Edit it on github.com (open the file, tap the pencil, then **Commit changes**) and the site republishes itself in about two minutes.

| What | File |
| --- | --- |
| Home | `index.qmd` |
| Research | `research.qmd` |
| Publications (curated, with takeaways) | `data/publications.yaml` |
| About and bios | `about.qmd` |
| Op-eds and other media added by hand | `data/media.yaml` |
| Links (email, ORCID, NVA, Scholar, INN, GitHub) | `_variables.yml` |
| Footer | `_quarto.yml` |

## What updates itself from NVA

Before every build, `scripts/nva_sync.py` reads the NVA record (person 642312) and rewrites two files. Don't edit them by hand; your changes would be overwritten.

- `data/nva-media.yaml`: podcasts, interviews, op-eds and other media contributions registered in NVA. They appear on the About page. Anything already in `data/media.yaml` (same link or title) is skipped, so a hand entry always wins.
- `data/nva-new.yaml`: peer-reviewed papers from 2026 on that are in NVA but not yet in `data/publications.yaml`. They appear under **Recent** at the top of the Publications page. To sort one, copy it into `data/publications.yaml`, give it a `theme` and a one-sentence `takeaway`, and it disappears from Recent at the next build.

If NVA is down, the build keeps the previous data. The footer's "Last updated" date is the date of the latest change to the repository.

GitHub pauses nightly runs in a repository with no activity for 60 days and sends an email first. Any edit, or **Run workflow**, starts them again.

## Adding a paper by hand

Copy an entry in `data/publications.yaml` and change it. `theme` is `variation`, `training`, `person` or `other`; `research` and `home` are the paper's position on the Research page and in Selected work on Home (99 = not shown).

## Building locally

```
quarto preview
```

Text is © Håvard Hamarsland, CC BY 4.0. Photos are © University of Inland Norway and not covered by that licence.
