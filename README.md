# Task Manager

Det här är min inlämningsuppgift i ALM. Jag har byggt en enkel Task Manager i React
och JavaScript där man kan skapa uppgifter, markera dem som slutförda och ta bort
dem. Varje uppgift har en titel, en beskrivning och en status (Pågående eller
Slutförd). Uppgifterna sparas i localStorage, så de är kvar när man laddar om sidan.

Förutom själva appen har jag lagt till:
- enhetstester med Vitest
- E2E-tester med Playwright
- loggning till konsolen
- en monitoreringspanel som räknar skapade uppgifter och fel
- en knapp för att simulera en incident

## Filer

Logiken ligger i egna filer, så att den går att testa utan React:

- `src/App.jsx` – själva sidan (formulär, lista och monitoreringspanel)
- `src/taskService.js` – skapa, slutföra, ta bort och räkna uppgifter
- `src/storage.js` – sparar i localStorage, och här finns också incidentläget
- `src/logger.js` – loggningen
- `src/monitor.js` – räknarna för monitoreringen
- `tests/unit/` – Vitest-testerna
- `tests/e2e/` – Playwright-testerna

## Starta appen

```bash
cd task-manager
npm install
npx playwright install chromium
npm run dev
```

Appen körs på http://localhost:5173

## Köra testerna

Vitest:
```bash
npm test
```

Playwright:
```bash
npm run test:e2e
```

Playwright startar appen själv, så man behöver inte ha `npm run dev` igång.

## Testresultat

### Vitest

Alla 8 tester gick igenom. De fem första är de som krävdes i uppgiften. De tre
sista lade jag till för att testa sparningen, incidentläget och felräknaren.

```
 RUN  v5.1.2 C:/Users/jupzt/Desktop/Uppgift-ALM/task-manager

 ✓ tests/unit/taskService.test.js > taskService > skapar en uppgift med korrekt information 3ms
 ✓ tests/unit/taskService.test.js > taskService > kan inte skapa en uppgift utan titel 1ms
 ✓ tests/unit/taskService.test.js > taskService > kan ändra status till Slutförd 0ms
 ✓ tests/unit/taskService.test.js > taskService > kan ta bort en uppgift 1ms
 ✓ tests/unit/taskService.test.js > taskService > räknar antalet slutförda uppgifter korrekt 0ms
 ✓ tests/unit/taskService.test.js > storage och monitorering > sparar och läser uppgifter från localStorage 1ms
 ✓ tests/unit/taskService.test.js > storage och monitorering > kastar fel när incidentläget är aktivt 0ms
 ✓ tests/unit/taskService.test.js > storage och monitorering > räknar fel i monitoreringen 1ms

 Test Files  1 passed (1)
      Tests  8 passed (8)
```

### Playwright

Alla 4 tester gick igenom. Test 1–3 är flödena från uppgiften (skapa, slutföra och
ta bort en uppgift). Test 4 lade jag till för incidenten: det slår på felet,
försöker skapa en uppgift, kollar att felet syns i loggen och i monitoreringen, och
återställer sedan appen.

```
Running 4 tests using 1 worker

  ✓  1 [chromium] › tests\e2e\tasks.spec.js:15:1 › Test 1 – skapa uppgift (1.7s)
  ✓  2 [chromium] › tests\e2e\tasks.spec.js:24:1 › Test 2 – slutför uppgift (998ms)
  ✓  3 [chromium] › tests\e2e\tasks.spec.js:32:1 › Test 3 – ta bort uppgift (1.0s)
  ✓  4 [chromium] › tests\e2e\tasks.spec.js:40:1 › Test 4 – incident: sparning misslyckas och fel registreras (909ms)

  4 passed (9.5s)
```

### Skärmbilder

Vitest:

![Vitest](screenshots/vitest.png)

Playwright:

![Playwright](screenshots/playwright.png)

Playwrights HTML-rapport:

![Playwright-rapport](screenshots/playwright-report.png)

## Loggning

Jag loggar när en uppgift skapas, slutförs eller tas bort, när ett fel uppstår och
när incidenten startas eller stängs av. Loggarna visas i webbläsarens konsol (F12)
och i en liten loggruta längst ner i appen. Varje rad har nivå och tid, till exempel:

```
[INFO] 10:30:15 - Task created: "Learn Vitest"
[INFO] 10:32:10 - Task deleted: "Learn Vitest"
[ERROR] 10:35:20 - Failed to save task: "Går inte att spara" (Simulated storage failure)
```

## Monitorering

Längst ner i appen finns en monitoreringspanel som visar hur många uppgifter som har
skapats och hur många fel som har inträffat. Den visar också om appen är i normalt
läge eller i incidentläge. Siffrorna sparas i localStorage och kan nollställas med
en knapp.

## Incidenten

### Vad jag gjorde

Jag lade in en knapp, "Simulera incident", som gör att det inte går att spara. När
den är på kastar `saveTasks()` ett fel i stället för att spara i localStorage. Sedan
försökte jag skapa uppgiften "går inte att spara".

### Vad som hände och hur jag upptäckte det

Uppgiften sparades inte och kom aldrig upp i listan. Jag såg att något var fel på tre
ställen:

- Ett rött felmeddelande visades under formuläret.
- En `[ERROR]`-rad dök upp i konsolen och i loggrutan.
- "Antal fel" i monitoreringen ökade med ett, och läget ändrades till INCIDENT.

![Incidenten](screenshots/incident.png)

Test 4 i Playwright kollar samma saker, så om något liknande händer igen märks det
direkt när testerna körs.

### Hur man skulle kunna lösa det

Här visste jag ju vad felet berodde på, eftersom jag skapade det själv. Om det hade
hänt på riktigt skulle jag:

- se till att det användaren har skrivit inte försvinner när sparningen misslyckas (det fungerar redan nu, eftersom formuläret bara töms om sparningen lyckas)
- låta appen försöka spara igen, eller spara uppgiften senare
- kolla om localStorage är fullt, vilket är en vanlig orsak till att sparning misslyckas
- skicka loggarna till en tjänst som Sentry, så att man ser felen även hos andra användare och inte bara i sin egen konsol

### Återställa appen

Man klickar på "Avsluta incident (återställ)", eller laddar om sidan. Efter det går
det att spara som vanligt igen. Det kollas också i slutet av Test 4.
