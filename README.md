# havardhamarsland.no

Personal research website of Håvard Hamarsland, built with [Quarto](https://quarto.org) and published to GitHub Pages by `.github/workflows/publish.yml` on every push to `main`.

## Changing text

Every page is a plain text file. Edit it on github.com (open the file, tap the pencil, then **Commit changes**) and the site republishes itself in about two minutes.

| What | File |
| --- | --- |
| Home | `index.qmd` |
| Research | `research.qmd` |
| Publications (data) | `data/publications.yaml` |
| About and bios | `about.qmd` |
| Writing and media | `data/media.yaml` |
| Links (email, ORCID, NVA, Scholar, INN, GitHub) | `_variables.yml` |
| Footer | `_quarto.yml` |

To add a paper, copy an entry in `data/publications.yaml` and change it. `theme` is `variation`, `training`, `person` or `other`; `research` and `home` are the paper's position on the Research page and in Selected work on Home (99 = not shown).

## Building locally

```
quarto preview
```

Text is © Håvard Hamarsland, CC BY 4.0. Photos are © University of Inland Norway and not covered by that licence.
