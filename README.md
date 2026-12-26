# Meowdoku 🐱

Et logik-puslespil med katte-tema. Placer kattene på brættet uden at bryde reglerne!

## Regler

1. **Én kat i hver farveregion** – brættet er opdelt i farvede områder, og hvert område skal have præcis én kat.
2. **Én kat i hver række og kolonne** – to katte må aldrig dele række eller kolonne.
3. **Katte må ikke røre hinanden** – heller ikke diagonalt.

Hvert puslespil har præcis én løsning.

## Sådan spiller du

Åbn `index.html` i din browser – det er det hele. Ingen installation eller build-step.

- **Klik** på en celle for at sætte/fjerne et X (cellen er umulig for en kat)
- **Dobbelt-klik** på en celle for at placere/fjerne en kat
- **Træk** hen over celler for at sætte flere X på én gang
- **Fortryd** tager ét skridt tilbage, **Hint** viser en katte-placering (3 pr. spil), **Nulstil** rydder brættet

Vælg sværhedsgrad: Let (5×5), Medium (6×6) eller Svær (7×7). Løs puslespillet for at låse op for en katte-fact!

## Kom i gang / hosting

Du kan hoste det på GitHub Pages – se workflow-filen i `.github/workflows/pages.yml`.

## Teknologi

- Vanilla HTML/CSS/JavaScript
- Ingen afhængigheder
- Puslespils-generator med garanti for unik løsning (backtracking + regions-vækst)
