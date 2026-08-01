# Östergötland Nyheter

En gratis, mobilanpassad lokal nyhetstidning inspirerad av klassisk svensk dagspress, men med egen design och eget namn.

## Funktioner

- Startsida med huvudnyheter
- Kategorier
- Artikelsökning
- Full artikelvisning
- Nyhetsbrevsdemo
- Enkel lokal redaktionssida
- PWA-stöd
- Fungerar på iPhone
- Kan publiceras gratis på GitHub Pages

## Publicera gratis på GitHub Pages från iPhone

1. Skapa ett nytt GitHub-repository, exempelvis `ostergotland-nyheter`.
2. Ladda upp alla filer och mappen `assets`.
3. Öppna repository-inställningarna.
4. Välj **Pages**.
5. Under **Build and deployment**, välj **Deploy from a branch**.
6. Välj grenen `main` och mappen `/root`.
7. Spara och vänta någon minut.

Webbadressen blir ungefär:

```text
https://dittnamn.github.io/ostergotland-nyheter/
```

## Ändra artiklar

Öppna `admin.html` på den publicerade webbplatsen. Ändringar sparas lokalt på enheten.

För att ändra artiklar för alla besökare redigerar du `articles.js` på GitHub. En senare version kan kopplas till Supabase eller Firebase med inloggning.

## Viktigt före riktig publicering

- Byt ut alla demoartiklar mot egna, faktakontrollerade texter.
- Använd endast bilder som du har rätt att publicera.
- Skapa integritetspolicy och ansvarig utgivare om verksamheten kräver det.
- Kopiera inte NT:s logotyp, artiklar eller exakta grafiska identitet.
- Kontrollera svenska regler för utgivningsbevis, personuppgifter, annonser och cookies.
