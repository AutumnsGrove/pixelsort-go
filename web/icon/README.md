# App icon source

The icon is Pixelsort's own output (decision W5 in `docs/dev/decisions.md`): a photograph, sorted by the engine.

- `forest-square.jpg`: the centre 665×665 square of an aerial photo of an autumn forest. **Taken by Autumn
  Brown**, who owns it; it ships under this repository's licence.
- `recipe.json`: the sort, a threshold sort at 45° along the conifer strip. Fields it leaves out take the
  engine's defaults.
- `master.svg`: the sort at 512 px inside an opaque square, as the house generator wants it.
- `make.sh`: rebuilds `master.svg` and the icon set in `web/static/`. Run it on a Mac with a homelab checkout
  beside this repository, then commit what it writes.
