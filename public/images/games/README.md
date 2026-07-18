# Game assets (downloaded from RAWG)

Running `npm run enrich` in `server/` populates this folder. For every game it
creates a per-slug directory of optimized **WebP** assets downloaded from RAWG:

```
public/images/games/<slug>/
  cover.webp         ← RAWG background_image (card + detail cover)
  hero.webp          ← RAWG background_image_additional (detail backdrop)
  screenshot-1.webp  ← RAWG screenshots (gallery)
  screenshot-2.webp
  screenshot-3.webp
  screenshot-4.webp
```

`<slug>` is the value in the game's URL `/game/<slug>` and the API `slug` field.
Example: **God of War** → `public/images/games/god-of-war/cover.webp`.

## Manual override

To override a RAWG asset with your own press-kit art, drop a file with the same
name into the game's folder — e.g. replace `god-of-war/cover.webp` with a
higher-res version. The site loads whatever is at that path.

If a game has no `cover.webp` (RAWG couldn't match it), the site renders an
original styled title card — never a broken or stock placeholder image.

## Finding a game's slug

```bash
curl -s "http://localhost:4000/api/games?limit=48" | grep -o '"slug":"[^"]*"'
```
