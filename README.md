# AIS-kart (bw-ais-pwa)

En liten PWA for å søke opp fartøy og se siste AIS-posisjon, detaljer og spor for siste
24 timer på kart. Kartet kan også vise alle fartøy i utsnittet som har sendt AIS siste time.

**Åpne appen:** <https://runesor.github.io/bw-ais-pwa/>

Laget for testbruk. Ikke godkjent for navigasjon.

## Slik virker det

```
PWA (GitHub Pages)  ──GET──▶  Salesforce Site «AIS API» (åpen, uten innlogging)
                                  │  Apex REST: AisApi
                                  ▼
                              BarentsWatch AIS (token + live/historic)
```

Appen snakker bare med et åpent REST-API i Salesforce (prosjektet `bw-ais`). Salesforce
holder på BarentsWatch-hemmeligheten og henter data derfra, så ingen hemmeligheter ligger
i appen.

| Endepunkt | Brukes til |
|---|---|
| `/ais/v1/search?q=` | Søk på navn eller MMSI (9 siffer) |
| `/ais/v1/vessels/<mmsi>` | Siste posisjon for valgt fartøy |
| `/ais/v1/vessels/<mmsi>/track` | Spor siste 24 timer |
| `/ais/v1/area?south=&west=&north=&east=` | Fartøy i kartutsnittet |

Grunn-URL-en står i `API` øverst i skriptet i `index.html`.

## Bruk

- Søk på **navn** (delstreng, maks 30 treff, tar noen sekunder) eller **MMSI** (raskt).
- Velg fartøy → oransje pil i kursretning. Slå på «Spor siste 24 t» og/eller «Oppdater hvert minutt».
- **☰** → «Vis fartøy i utsnittet»: krever innzooming (nivå 8), maks 500 fartøy, farget
  etter skipstype. Pil = i fart, prikk = ligger stille. Trykk på et fartøy for å velge det.
- Bakgrunnskart: OpenStreetMap, Kartverket sjøkart og topo, med sjømerker fra OpenSeaMap.
- Lenke til et fartøy: `https://runesor.github.io/bw-ais-pwa/#257111020` (MMSI etter `#`).
- Innstillinger og kartutsnitt huskes i nettleseren (localStorage).
- Oppdateringene pauses når appen ikke vises.

## Kjør lokalt

```bash
python3 -m http.server 8000
```

Åpne <http://localhost:8000/>. API-et tillater kall fra `http://localhost:8000` og
`https://runesor.github.io` (CORS, se `ALLOWED_ORIGINS` i `AisApi.cls` i `bw-ais`).
Andre porter eller domener blir avvist av nettleseren.

Service workeren registreres bare over HTTPS, så lokalt blir ingenting cachet.

## Publisering

GitHub Pages publiserer `main` fra rotmappen. **Øk `CACHE` i `sw.js` ved hver endring**
(`bwais-v1` → `bwais-v2` …), ellers kan iOS fortsette å vise den gamle versjonen. Lukk og
åpne appen på nytt (noen ganger to ganger) for å få ny versjon.

## Filer

| Fil | Hva |
|---|---|
| `index.html` | Hele appen: HTML, CSS og JS, ingen byggesteg |
| `sw.js` | Service worker: app-skall og Leaflet caches, API og kartfliser går alltid mot nettet |
| `manifest.webmanifest`, `icons/` | PWA-manifest og ikoner |

## Kilder og lisens

- AIS-data: Kystverket via BarentsWatch, Norsk lisens for offentlige data (NLOD).
- Kart: © OpenStreetMap-bidragsytere, © Kartverket, © OpenSeaMap.
- Leaflet 1.9.4 (BSD-2-Clause) fra cdnjs med SRI.
- Koden i dette repoet: MIT, se `LICENSE`.
