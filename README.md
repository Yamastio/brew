# brew. by Nancynesia

Better coffee, one pour at a time.

[Open Brew](https://brew.nancynesia.com/) · [Try Classic V60](https://brew.nancynesia.com/?recipe=v60&dose=15&ratio=15&hotTemp=92)

Mobile-first coffee guide in Indonesian and English. Adjust dose, ratio, grind and water temperature, then follow the timer. Open **Overview / Ikhtisar** to see previous and upcoming pours while the clock runs.

| Brewer | Recipe | Time |
| --- | --- | --- |
| V60 | Classic V60 | 2:30 |
| V60 | [4:6 Method](https://brew.nancynesia.com/?recipe=kasuya&dose=20) | 2:00–3:30 |
| V60 | [Ultimate V60](https://brew.nancynesia.com/?recipe=ultimate&dose=30) | 3:30 |
| V60 | [Better 1 Cup V60](https://brew.nancynesia.com/?recipe=oneCup&dose=15) | 3:00 |
| V60 | [1-2-1](https://brew.nancynesia.com/?recipe=lance&dose=15) | 3:30 |
| V60 | [Japanese Iced Coffee](https://brew.nancynesia.com/?recipe=iced&dose=20) | 2:30 |
| Hario Switch | Hybrid Method | 2:00 |
| Hario Switch | New Hybrid Method | 3:30 |

These are adaptations with suggested timings. For Tetsu Kasuya’s 4:6, balance changes the first two pours (40% combined). Strength splits the remaining 60% into one, two or three pours. Ultimate and Better 1 Cup adapt James Hoffmann’s methods; 1-2-1 adapts Lance Hedrick’s long bloom. For iced coffee, put 40% of the water weight in the server as ice and tare before pouring. Scale targets count hot water only.

Save tasting notes, ratings and favorites, compare brews, or share recipe settings by URL. Sound and vibration have separate controls. Open Brew online once to cache the app for offline use.

## Journal privacy and migration

Journal entries stay in browser `localStorage`. Clearing site data removes them. Backups contain private notes in plain text. Keep them outside the repository.

Each domain has separate storage. To bring a Ritual journal to Brew:

1. In the original browser profile, open [old settings](https://ritual-brew.pages.dev/#settings) and select **Export journal (.json) / Ekspor jurnal (.json)**.
2. Open [Brew settings](https://brew.nancynesia.com/#settings), select **Import journal / Impor jurnal** and choose the saved file.
3. Check the journal. Import skips existing IDs and leaves the original journal intact. Later edits do not sync across domains.

## Run locally

Static HTML, CSS and JavaScript. No build step or backend required.

```sh
git clone https://github.com/Yamastio/brew.git
cd brew
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/. Service workers require localhost or HTTPS. When changing cached files, bump the revision in `sw.js` and keep versioned URLs in sync with `index.html`.

## Deploy

Production uses Cloudflare Pages Direct Upload. Git pushes do not deploy. With Wrangler authenticated, export committed assets into a clean directory. Replace `YOUR_PROJECT` with your Pages project name (`ritual-brew` for this site).

```sh
out=$(mktemp -d)
git archive HEAD -- . ':!README.md' ':!.gitignore' | tar -x -C "$out"
npx wrangler@4 pages deploy "$out" --project-name YOUR_PROJECT --branch main
```

## Credits

Hybrid recipes adapted from Tetsu Kasuya’s methods. Classic V60 reference: [Calculate.Coffee](https://calculate.coffee/v60/classic).

[MIT](LICENSE) © 2026 Nancynesia. Bundled fonts use the SIL Open Font License: [DM Sans](dm-sans-LICENSE.txt) and [Manrope](manrope-LICENSE.txt).
