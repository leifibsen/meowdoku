# AGENTS.md

Retningslinjer for kodning på dette repo.

## Projekt

Meowdoku – et logik-puslespil med katte-tema. Statisk webapp bygget med HTML, CSS og JavaScript (ingen frameworks, ingen build-step).

Spillet følger de officielle Meowdoku-regler (se https://meowdoku.app/wiki/how-to-play-meowdoku):

1. Én kat i hver farveregion
2. Én kat i hver række og kolonne
3. Katte må ikke røre hinanden, heller ikke diagonalt

Kontrol: klik = X-markering, dobbelt-klik = katte-placering, træk = flere X. Knapper: Fortryd, Hint, Nulstil.

## Struktur

- `index.html` – hovedside
- `styles.css` – styles
- `game.js` – spilogik (puslespils-generator med unik løsnings-garanti, regel-tjek, UI)
- `.github/workflows/pages.yml` – GitHub Pages-deployment
- `README.md` – projektbeskrivelse

## Regler

- Vanilla JS, ES6+. Ingen afhængigheder.
- Statisk site – skal kunne åbnes direkte i browseren (file://) eller hostes på GitHub Pages.
- Følg eksisterende kode-stil i projektet.
- Tilføj tests kun hvis der er et etableret test-setup.
