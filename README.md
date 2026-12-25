# CRAZY BLOCKS – 4 PLAYER BATTLE

Prosta gra imprezowa multiplayer (2–4 osoby), działająca w przeglądarce na telefonach i komputerach.

## Uruchomienie lokalne
Wymagany Node.js 18 lub nowszy.

```bash
npm install
npm start
```
Otwórz http://localhost:3000

## Publikacja online
Aby znajomi mogli łączyć się z różnych sieci, projekt musi działać na publicznym hostingu obsługującym WebSocket (np. Render, Railway lub własny VPS).
1. Wypakuj ZIP i umieść projekt w repozytorium GitHub.
2. Utwórz usługę Web Service z repozytorium.
3. Build command: `npm install`
4. Start command: `npm start`
5. Otwórz publiczny adres HTTPS. Jeden gracz tworzy pokój i wysyła kod pozostałym.

## Sterowanie
PC: strzałki – ruch, góra – obrót, spacja – zrzut.
Telefon: przyciski pod planszą.
Moce: atak, tarcza, chaos.

## Ważne
To gotowy prototyp gry z pokojami i komunikacją WebSocket. Nie jest jeszcze wdrożony pod publicznym adresem – do gry między różnymi telefonami potrzebny jest hosting. Stan planszy jest przetwarzany po stronie przeglądarki; przed większym publicznym turniejem warto dodać walidację ruchów po stronie serwera, ochronę przed nadużyciami i pełne testy synchronizacji.
