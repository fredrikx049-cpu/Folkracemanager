# Nova Motion AI

Mobilanpassad webbapp som skapar korta MP4-videor via JSON2Video API.

## Funktioner
- Text till video
- Valfri offentlig produktbild via HTTPS-länk
- Format 9:16, 16:9 och 1:1
- 5, 10 eller 15 sekunder
- Svensk AI-röst
- Renderingsstatus och lokal historik
- API-nyckeln hålls säkert på servern

## Starta lokalt
1. Installera Node.js 20+.
2. Kör `npm install`.
3. Sätt miljövariabeln `JSON2VIDEO_API_KEY`.
4. Kör `npm start`.
5. Öppna `http://localhost:3000`.

## Publicera på Render från iPhone
1. Skapa ett nytt GitHub-repository och ladda upp alla filer i projektmappen.
2. I Render: New → Blueprint och välj repositoryt. `render.yaml` läser in konfigurationen.
3. Lägg till `JSON2VIDEO_API_KEY` som hemlig miljövariabel när Render frågar.
4. Publicera och öppna Render-adressen i Safari.

## Viktigt
JSON2Video skapar programmerade videor av text, bilder, ljud och scener. Detta är inte samma typ av generativ bild-till-video-modell som Pika eller Kling. Projektet är byggt så att en sådan motor kan läggas till senare.
