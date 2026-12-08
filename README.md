# VyaparVoice — voice-based inventory for kirana stores

VyaparVoice lets a small shopkeeper manage stock by speaking in his own language:
say **"5 Parle-G aaye"** or **"do Maggi bike"** and the stock updates after a quick confirmation.

This repository is the **clickable prototype** (Phase 0) built for our EDP semester project.
It runs with demo data for a sample shop and needs no server.

## Run it

- Open `index.html` in a browser, or
- Host it on GitHub Pages: *Settings → Pages → Deploy from branch → main / root*.

On an **https** site (like GitHub Pages) in **Chrome**, the mic uses the browser's
speech recognition (Web Speech API, `hi-IN` / `en-IN`). Where the microphone is not
available, tapping the mic plays a sample command; commands can also be typed.

Add `#app-full` to the URL to open the app full screen on a phone.

![VyaparVoice website](screenshots/website.png)

<p><img src="screenshots/app-home.png" width="180"> <img src="screenshots/app-confirm.png" width="180"> <img src="screenshots/app-alerts.png" width="180"> <img src="screenshots/app-report.png" width="180"></p>

## What the prototype shows

| Screen | What it does |
| --- | --- |
| Home | Mic, live transcript, confirmation card with 4-second auto-save and undo, today's KPIs, recent entries |
| Stock | Search, filters (all / low / out / dead), days of stock left per item, manual ±1 |
| Alerts | Reorder list with suggested quantity, WhatsApp message to the supplier, money blocked in dead stock |
| Report | Week's sales, estimated profit, stock value, daily sales chart, best sellers |
| Bill | Tap-to-add billing that reduces stock on save |

English / Hindi UI toggle in the header.

## Project structure

```
index.html        landing page + embedded app
css/style.css     all styles (light and dark)
js/data.js        demo products and UI text (EN / HI)
js/parser.js      voice command parser (numbers, actions, fuzzy item match)
js/app.js         screens, voice flow, stock rules
```

## Stock rules

- Days of stock left = current stock ÷ average daily sales (last 14 days)
- Reorder alert when days left ≤ supplier lead time (3 days) + 1
- Suggested order = average daily sales × 7 − current stock
- Dead stock = no sale for 30+ days; money blocked = quantity × purchase price

## Production plan

The production version moves to **Next.js + React (PWA)**, **IndexedDB** for offline storage,
**Next.js API routes (Node.js)** and **PostgreSQL (Supabase)**, with **Bhashini** speech
recognition for Indian languages. See the technical deck for the architecture and ER diagram.

## Team

Naveen (Team Lead) · Sameer (Technical Lead) · Muskan (Product & UX) ·
Janvee (Market Research) · Priyanshu (Business & Finance)
