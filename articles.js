const DEFAULT_ARTICLES = [
  {
    id: 1,
    category: "Norrköping",
    title: "Nya mötesplatser planeras längs strömmen",
    lead: "Kommunen presenterar ett förslag med fler sittplatser, grönska och bättre gångvägar.",
    author: "Redaktionen",
    date: "1 augusti 2026",
    image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1400&q=80",
    body: [
      "Ett nytt förslag ska göra området längs strömmen mer tillgängligt för både boende och besökare.",
      "Planen innehåller fler sittplatser, förbättrad belysning och mindre ytor för tillfälliga evenemang. Förslaget ska nu skickas på remiss.",
      "Artikeln är exempeltext i denna demo. Byt ut den mot eget, verifierat material före publicering."
    ]
  },
  {
    id: 2,
    category: "Sport",
    title: "Lokala ungdomslaget vann efter dramatisk avslutning",
    lead: "Avgörandet kom under matchens sista minuter inför en entusiastisk hemmapublik.",
    author: "Sportredaktionen",
    date: "1 augusti 2026",
    image: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Hemmalaget låg under i paus men vände matchen efter ett starkt kollektivt arbete.",
      "Tränaren lyfte särskilt fram lagets tålamod och försvarsspel.",
      "Detta är en fiktiv demoartikel."
    ]
  },
  {
    id: 3,
    category: "Linköping",
    title: "Fler avgångar föreslås i morgontrafiken",
    lead: "Ett nytt trafikförslag ska minska trängseln för pendlare under vardagar.",
    author: "Nyhetsdesken",
    date: "31 juli 2026",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Förslaget innebär tätare turer på utvalda linjer under morgonens mest belastade timmar.",
      "Beslut väntas efter att synpunkter från resenärer och berörda kommuner har samlats in.",
      "Detta är exempeltext för webbplatsens layout."
    ]
  },
  {
    id: 4,
    category: "Näringsliv",
    title: "Lokal verkstad satsar på fler lärlingsplatser",
    lead: "Företaget vill locka unga till industrin och planerar en ny utbildningssatsning.",
    author: "Näringsliv",
    date: "31 juli 2026",
    image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Satsningen ska ge deltagarna praktisk erfarenhet i kombination med handledning och teoretiska moment.",
      "Företaget hoppas kunna ta emot den första gruppen under hösten.",
      "Alla namn och händelser i denna demo är påhittade."
    ]
  },
  {
    id: 5,
    category: "Kultur",
    title: "Sommarens kulturfestival fyller centrum med musik",
    lead: "Lokala artister, matstånd och familjeaktiviteter samlas under en helg.",
    author: "Kulturredaktionen",
    date: "30 juli 2026",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Festivalområdet öppnar på förmiddagen och programmet fortsätter till sena kvällen.",
      "Arrangören uppmanar besökare att använda kollektivtrafik.",
      "Detta är endast en demonstrationsartikel."
    ]
  },
  {
    id: 6,
    category: "Norrköping",
    title: "Ny gång- och cykelväg knyter ihop stadsdelar",
    lead: "Arbetet är planerat att starta efter sommaren och ska öka trafiksäkerheten.",
    author: "Redaktionen",
    date: "30 juli 2026",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Den planerade sträckan får belysning och tydligare passager vid större vägar.",
      "Boende kommer att få information om tillfälliga omledningar innan byggstart.",
      "Artikeln är fiktiv och används för demonstration."
    ]
  },
  {
    id: 7,
    category: "Sport",
    title: "Klubben öppnar prova-på-träning för hela familjen",
    lead: "Evenemanget ska göra det enklare för barn och vuxna att testa nya idrotter.",
    author: "Sportredaktionen",
    date: "29 juli 2026",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Deltagarna kan prova flera aktiviteter under handledning av föreningens ledare.",
      "Utrustning finns att låna på plats.",
      "Detta är en exempelartikel."
    ]
  },
  {
    id: 8,
    category: "Linköping",
    title: "Biblioteket förlänger öppettiderna under hösten",
    lead: "De nya tiderna ska ge studenter och barnfamiljer bättre tillgång till lokalerna.",
    author: "Nyhetsdesken",
    date: "29 juli 2026",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
    body: [
      "Förändringen gäller både vardagar och vissa helger.",
      "Biblioteket planerar också fler kvällsaktiviteter och föreläsningar.",
      "Texten är framtagen som exempel för denna demo."
    ]
  }
];

function getArticles() {
  const automatic = Array.isArray(window.AI_NEWS) ? window.AI_NEWS : [];
  try {
    const saved = localStorage.getItem("on_articles");
    return saved ? JSON.parse(saved) : [...automatic, ...DEFAULT_ARTICLES];
  } catch {
    return [...automatic, ...DEFAULT_ARTICLES];
  }
}
