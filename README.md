# Investment Committee: the site

A personal project: eight AI agents research US stocks, one of them checks the others, and I make the decisions. This repo is the one-page site for it.

**Address:** https://research.siddharthshah.me

The page shows how the committee works. It carries no stock picks, results or account details, and nothing on it is investment advice. The office is an illustration, not a live feed.

## What's on the page

- **The office.** A memo moves from the analysts to risk, to the portfolio manager, to the reviewer (who fails it once) and to me. The page is day, dusk or night by the visitor's own clock, and my chair is empty when it's late where I am.
- **Who's on it.** The eight seats and the question each one answers.
- **House rules.** What the agents can't do.

## Layout

- `docs/` is the published site. GitHub Pages serves only this folder.
- `docs/assets/home.js` runs the office. My time zone and desk hours are the first line of code in it (`ZONE`, `AWAKE`).
- `docs/assets/people.js` draws the people, pixel by pixel.
- `docs/assets/office/` holds the rendered building: a layer behind the people and a layer in front, for each time of day.
- `tools/office/` renders that building (`render.py`) and the link preview (`og.js`). Neither ships.

## Run it locally

```bash
python3 -m http.server 8000 --directory docs
```

## Before you push

```bash
python3 tools/stamp.py
```

Every asset URL carries `?v=` and a content hash, because Pages caches files for ten minutes. This updates the hashes. If you redraw the office, change `V` in `home.js` too.

## Built with

- Static HTML, CSS and plain JavaScript. No framework, no build step, no trackers, no third-party requests.
- Original art, drawn in code.
- Self-hosted fonts under the SIL Open Font License 1.1: Jersey 10 and Public Sans.

The earlier High Leverage Research preview is in the git history, up to `4086188`.

Built by Siddharth Shah, [siddharthshah.me](https://siddharthshah.me).
