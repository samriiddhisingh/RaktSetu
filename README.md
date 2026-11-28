# RaktSetu (रक्तसेतु)

A voice-first web app prototype that helps families and rural clinics in India find blood or platelets in an emergency by **speaking in their own language**. Built for the Scaler × Wispr Flow "India Runs on Voice" hackathon (Healthcare track).

> **RaktSetu is a coordination tool, not a medical service.** Blood issuance, screening, and transfusion remain with licensed blood banks and doctors. Final donor eligibility screening happens at the blood bank.
>
> **All blood banks, stock levels, donors and camps in this demo are simulated.**

## The problem

- The government told the Rajya Sabha in August 2025 that India's annual blood requirement is 14.6 million units and that about that many were collected, but local availability is uneven (IndiaSpend, March 2026).
- A study cited by IndiaSpend found only 0.68 units per 1,000 people available within a 60-minute radius across the states studied (0.17 in Bihar).
- A peer-reviewed review by rural surgical practitioners describes a rural-urban disparity in blood supply, with rural storage centres reportedly rarely operational.
- In 2016 government data, 81 districts had no blood bank.
- Paid donation is banned (Supreme Court, 1996), and families are often asked to find "replacement donors".
- IAMAI-Kantar *Internet in India 2024*: 488 million rural internet users (55% of the total); about 98% of internet users access Indic-language content.

## What the demo does

| Feature | Details |
|---|---|
| Voice request | Speak in Hindi, English, Tamil or Bengali, including Hinglish such as "mujhe do unit B-negative blood chahiye, Lucknow mein" |
| Parsing | Extracts blood group, units, whole blood or platelets, and city. Never guesses: missing fields must be chosen before searching |
| Read-back | Speaks the request back and waits for Yes or No before any search |
| Search | Exact group and component only, radius widens 50 → 100 → 200 km, "last updated" time on every result, warning if older than 24 hours |
| Donor matching | 90 days between whole-blood donations for men, 120 for women, age 18–65, within 30 km, self-declared data, masked contacts |
| Camps | Free checkups and donation drives, read aloud |
| Safety | Emergency words trigger a "call 112" banner; no medical advice; no blood substitution suggestions |
| Fallbacks | Typed input and a tap-to-fill form when voice fails or is unsupported |

## Files

| File | What it is |
|---|---|
| `index.html` | Markup for the main site: an animated landing page that, when clicked, opens the voice blood finder through a circular-wipe page transition |
| `styles.css` | Theme tokens (light and dark), 3D drop, glass cards, animations, finder UI |
| `app.js` | Voice input, multilingual parser, read-back, search, spoken replies and the page transition |
| `app.html` | The fuller first version of the finder, which also includes donor matching and free-camp alerts |

On GitHub Pages, the live site is `https://samriiddhisingh.github.io/RaktSetu/` and the fuller app is at `.../app.html`.

## Run with Docker (one command)

```bash
docker compose up --build
```

Then open http://localhost:3000 in Chrome or Edge. The microphone works on `localhost`. Stop it with `Ctrl+C`, then `docker compose down`.

Without Compose:

```bash
docker build -t raktsetu .
docker run --rm -p 3000:80 raktsetu
```

`docs/DEMO_SCRIPT.md` holds the script for the demo video.

## Run it without Docker

No build step and no dependencies.

```bash
git clone https://github.com/samriiddhisingh/RaktSetu.git
cd RaktSetu
python3 -m http.server 8000
# open http://localhost:8000 in Chrome or Edge
```

Opening `index.html` directly may block the microphone. Use `localhost` or HTTPS.

**Browser support:** voice recognition works in Chrome and Edge. Typing always works. Tamil and Bengali speech output depends on the voices installed on the device.

## Deploy free with GitHub Pages

1. Push this repo to GitHub.
2. Repo **Settings → Pages → Build and deployment → Deploy from a branch**.
3. Pick branch `main`, folder `/ (root)`, and save.
4. Your app is live at `https://samriiddhisingh.github.io/RaktSetu/` (HTTPS, so the microphone works).

## How it works

- Single file, `index.html`: HTML, CSS and JavaScript with no external requests.
- Speech in: Web Speech API (`SpeechRecognition`), language set per chip (`hi-IN`, `en-IN`, `ta-IN`, `bn-IN`).
- Speech out: `speechSynthesis`.
- Intent extraction: a rule-based parser that normalises spoken signs ("negative", "नेगेटिव", "நெகட்டிவ்"), letter names (बी, ஓ), number words (ek, do, teen, ...), platelets and city aliases.
- Data: simulated blood banks, stock, donors and camps defined at the top of the script.

## Scope limits (deliberately not built)

No sale of blood, organs or donor services, no payments, no delivery or cold-chain logistics, no at-home tests, no organ listings, no medical advice. Blood banks operate under licence in India, so issuing blood stays with them.

## Known limits

- Tamil and Bengali strings need review by a native speaker.
- The parser is rule-based; noisy or unusual speech may need the tap form.
- No backend, login, or real stock feed yet.

## Roadmap

- Staff voice stock updates ("add five units O positive") with read-back
- Rural clinic referral search (NICU, dialysis, apheresis)
- Real speech-to-text and LLM intent extraction for noisier audio
- Backend with verified blood-bank accounts and an official data integration
- More languages
- Coordination of transfers between licensed blood banks

## Sources

IndiaSpend, "Govt Claims It Is Blood-Sufficient. But Is It?" (March 2026); IAMAI-Kantar, *Internet in India 2024*; peer-reviewed review of India's blood banking system by rural surgical practitioners; Lok Sabha reply on blood bank regulation; MoHFW/NBTC donor selection guidelines.

## Licence

MIT, see `LICENSE`.
