# Uscados

Logga hushållssysslor och tjäna **Uscados** — en fantasivaluta för hemmet.

Uscados är inspirerad av [Badloggen](https://github.com/13pixlar/badloggen) men fokuserar på sysslor istället för utomhusbad. Varje syssla har ett fast värde i Uscados, och hushållets medlemmar loggar när de utfört en syssla för att samla poäng.

## Funktioner

- **Topplista** — se vem som tjänat flest Uscados
- **Personer** — lägg till hushållets medlemmar
- **Logga syssla** — välj person, syssla och tidpunkt
- **Sysslor (admin)** — skapa, redigera och ta bort sysslor med Uscados-värde
- **Historik** — alla loggade sysslor

Appen har 10 fördefinierade sysslor vid första start (diska, dammsuga, torka golv m.m.) som admin kan ändra under Sysslor.

All data lagras lokalt i webbläsaren (IndexedDB + SQLite via sql.js) — ingen server eller inloggning krävs.

## Kom igång

```bash
git clone https://github.com/13pixlar/uscados.git
cd uscados
npm install
cp node_modules/sql.js/dist/sql-wasm.wasm public/sql-wasm.wasm
npm run dev
```

Öppna [http://localhost:3000](http://localhost:3000).

## Tech stack

- Next.js 16 + React 19
- Tailwind CSS 4
- sql.js (klient-side SQLite)
- Svenskt gränssnitt

## Licens

MIT
