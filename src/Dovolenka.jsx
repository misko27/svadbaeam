import { useEffect, useState } from "react";
import "./Dovolenka.css";

// Svadobná cesta, dve verzie z tých istých dát:
//   /#dovolenka – verejná, na poslanie rodine a kamošom (bez dokladov, úloh, čísel lístkov, pasov…)
//   /#dvl       – plná verzia len pre nás (<Dovolenka full />)
// Čo je len pre nás: DOCS, TODO, LINKS, poznámky letov (`note`, `note2`),
//   `privTags` a `privText` pri dňoch, telefón/adresa/info pri hoteloch.
// Pozor: obe verzie sú v tom istom JS na webe – #dvl je skrytá, nie zaheslovaná.
// Všetko sa upravuje v dátach nižšie – stránka sa prekreslí sama.

const TRIP_START = "2026-11-27";
const TRIP_END = "2026-12-13";

// Doklady (letenky, vstupenky, ubytovanie…).
// `file`: PDF v priečinku public/dovolenka/ (napr. "air-france.pdf") – ten je
//   v .gitignore, takže sa NEdostane do verejného repa ani na web, funguje len lokálne.
// `url`: odkaz napr. na Google Drive (zdieľanie "len my dvaja") – funguje všade.
//   DRIVE_FOLDER = celý priečinok "peru"; lepší je link priamo na súbor.
// Bez `file` aj `url` sa zobrazí ako "doplniť".
const DRIVE_FOLDER = "https://drive.google.com/drive/folders/1_V2MJ83ogQaJXQ1D1M1udpVJjadcEJWq";

const DOCS = [
  { cat: "Lety", title: "Air France · Michal", note: "Elektronická_letenka.pdf", file: "", url: DRIVE_FOLDER },
  { cat: "Lety", title: "Air France · Eva", note: "Elektronická_letenka (1).pdf", file: "", url: DRIVE_FOLDER },
  { cat: "Lety", title: "LATAM · Lima → Cusco", note: "28.11., 21:10 · LA2200 (prebookované z LA2130 kvôli meškaniu Air France) · letené", file: "", url: "https://www.latamairlines.com/uy/en/my-trips" },
  { cat: "Lety", title: "LATAM · Arequipa → Lima", note: "10.12., 11:25 · LA2124 · boarding pass po online check-ine", file: "", url: "https://www.latamairlines.com/uy/en/my-trips" },
  { cat: "Machu Picchu", title: "1-A Montaña · 7:00 · oboch", note: "Boletos_3106805 (1).pdf", file: "", url: DRIVE_FOLDER },
  { cat: "Machu Picchu", title: "3-B dolná citadela · 12:00 · oboch", note: "Boletos_3106812 (1).pdf", file: "", url: DRIVE_FOLDER },
  { cat: "Vlaky", title: "PeruRail · oba vlaky · oboch", note: "PeruRail_WEB3242904_aktualne.pdf · Vistadome 30.11. + Expedition 1.12. · Eva už ako Paska s novým pasom", file: "", url: DRIVE_FOLDER },
  { cat: "Machu Picchu", title: "Bus Consettur", note: "hore k Machu Picchu", file: "", url: "" },
  { cat: "Presuny", title: "Inka Express · Cusco → Puno", note: "potvrdené · Pi 4.12., zraz 5:40, odchod 6:10 · Av. Alameda Pachacútec 499-B · #916497 · lístok v e-maile", file: "", url: "" },
  { cat: "Presuny", title: "Pachakutik Tours · Puno → Colca → Arequipa", note: "6.–7.12. · hotel Pozo del Cielo · ✅ zaplatených 100 USD (Izipay, potvrdenie v e-maile) · doplatok 100 USD v hotovosti v dolároch pri vyzdvihnutí · Sol Plaza 6:00–6:15 · koniec Calle Zela, Arequipa ~17:00 · WhatsApp +51 940 886 674", file: "", url: "" },
  { cat: "Ubytovanie", title: "Paríž · hotel od Air France", note: "27.–28.11. · namiesto Limy (meškanie AF), Lima A y J Familia zrušená zadarmo", file: "", url: "" },
  { cat: "Ubytovanie", title: "Ollantaytambo · Picaflor Tambo Guest House", note: "28.–30.11. · Booking.com, bez možnosti vrátenia peňazí", file: "", url: "" },
  { cat: "Ubytovanie", title: "Aguas Calientes · Hotel Horizonte", note: "Booking.com_ Potvrdenie.pdf · 30.11.–1.12.", file: "", url: DRIVE_FOLDER },
  { cat: "Ubytovanie", title: "Cusco · Cusco Bed and Breakfast", note: "1.–4.12. · Booking.com · Calle Unión 140", file: "", url: "" },
  { cat: "Ubytovanie", title: "Arequipa · Los Andes Bed & Breakfast", note: "7.–10.12. · Booking.com · Calle La Merced 123", file: "", url: "" },
  { cat: "Ubytovanie", title: "Puno · Sol Plaza Hotel", note: "4.–6.12. · Booking.com · Queen Room, ~81 € spolu", file: "", url: "" },
  { cat: "Ubytovanie", title: "Chivay · Pozo del Cielo", note: "6.–7.12. · v cene výletu Pachakutik", file: "", url: "" },
  { cat: "Ubytovanie", title: "Lima Miraflores / Barranco", note: "10.–11.12.", file: "", url: "" },
  { cat: "Ostatné", title: "Cestovné poistenie · asistenčná karta", note: "uzavreté 15.11. · číslo na asistenčnú službu pri úraze/chorobe", file: "", url: DRIVE_FOLDER },
  { cat: "Doklady totožnosti", title: "Sobášny list", note: "k Eviným lístkom na MP a vlaky (sú na meno Kubačková)", file: "", url: DRIVE_FOLDER },
  { cat: "Doklady totožnosti", title: "Pas · Eva (nový)", note: "sken, pre prípad straty", file: "", url: DRIVE_FOLDER },
  { cat: "Doklady totožnosti", title: "Pas · Michal", note: "sken, pre prípad straty", file: "", url: DRIVE_FOLDER },
  { cat: "Doklady totožnosti", title: "Občiansky · Michal", note: "sken", file: "", url: DRIVE_FOLDER },
];

// `map` = čo sa hľadá v Google Maps (preklik pri každej zastávke, na oboch verziách stránky)
// `from`/`to` = noc príchodu a deň odchodu; podľa nich sa zvýrazní, kde práve sme.
const STOPS = [
  { place: "Paríž", sub: "meškanie Air France", map: "Aéroport Paris-Charles de Gaulle", nights: 1, dates: "27.–28.11.", from: "2026-11-27", to: "2026-11-28", notPeru: true, hotel: { name: "Hotel pri letisku od Air France", info: "Prestup na Limu sme nestihli, AF nás prebookoval na ďalší deň." } },
  { place: "Posvätné údolie", sub: "Ollantaytambo", map: "Ollantaytambo, Peru", nights: 2, dates: "28.–30.11.", from: "2026-11-28", to: "2026-11-30", hotel: { name: "Picaflor Tambo Guest House", info: "Príchod v noci ~0:30 (let LA2200) · Booking.com" } },
  {
    place: "Aguas Calientes", sub: "Machu Picchu", map: "Machu Picchu, Peru", nights: 1, dates: "30.11.–1.12.", from: "2026-11-30", to: "2026-12-01",
    hotel: {
      name: "Hotel Horizonte",
      address: "Av. Hermanos Ayar 503-H",
      phone: "+51 902 903 588",
      maps: "https://www.google.com/maps/search/?api=1&query=-13.15442,-72.52687",
      info: "Príchod od 12:00 · raňajky v cene (5:00–7:40) · 1.12. check-out 5:30, batohy u nich do 15:30 · Booking.com",
    },
  },
  { place: "Cusco", map: "Plaza de Armas, Cusco, Peru", nights: 3, dates: "1.–4.12.", from: "2026-12-01", to: "2026-12-04", hotel: { name: "Cusco Bed and Breakfast", address: "Calle Unión 140", maps: "https://www.google.com/maps/search/?api=1&query=Cusco+Bed+and+Breakfast+Calle+Union+140+Cusco", info: "Príchod od 11:00, odchod do 9:00 · Booking.com" } },
  { place: "Puno", sub: "Titicaca", map: "Puno, Peru", nights: 2, dates: "4.–6.12.", from: "2026-12-04", to: "2026-12-06", hotel: { name: "Sol Plaza Hotel", info: "Queen Room · ~81 € za 2 noci · Booking.com" } },
  { place: "Colca", sub: "Chivay", map: "Cañón del Colca, Peru", nights: 1, dates: "6.–7.12.", from: "2026-12-06", to: "2026-12-07", hotel: { name: "Pozo del Cielo", info: "V cene výletu Pachakutik Tours (Puno → Colca → Arequipa)" } },
  { place: "Arequipa", map: "Plaza de Armas, Arequipa, Peru", nights: 3, dates: "7.–10.12.", from: "2026-12-07", to: "2026-12-10", hotel: { name: "Los Andes Bed & Breakfast", address: "Calle La Merced 123", maps: "https://www.google.com/maps/search/?api=1&query=Los+Andes+Bed+and+Breakfast+Calle+La+Merced+123+Arequipa", info: "Príchod 12:00–23:30, odchod do 11:00 · Booking.com" } },
  { place: "Lima", sub: "Miraflores / Barranco", map: "Barranco, Lima, Peru", nights: 1, dates: "10.–11.12.", from: "2026-12-10", to: "2026-12-11" },
  { place: "Viedeň", sub: "u rodiny", map: "Wien, Österreich", nights: 1, dates: "12.–13.12.", from: "2026-12-12", to: "2026-12-13", notPeru: true },
];

const FLIGHTS = [
  {
    status: "done", from: "VIE", to: "LIM", fromCity: "Viedeň", toCity: "Lima",
    date: "Pi 27.11. → So 28.11.", time: "→ 16:55 (+1)", carrier: "Air France", via: "AF1239 meškal (10:45), prestup nestihnutý · noc v Paríži · AF0500 So 28.11. CDG 10:10 → LIM 16:55",
    note: "Nárok EU261 600 €/os. – účtenky schovať, uplatniť po návrate.",
  },
  {
    status: "done", from: "LIM", to: "CUZ", fromCity: "Lima", toCity: "Cusco",
    date: "So 28.11.", time: "21:10 → 22:30", carrier: "LATAM", via: "LA2200 · priamy (pôvodne LA2130 8:05)",
    note: "Prebookované kvôli meškaniu Air France, doplatok ~48 €/os.",
  },
  {
    status: "done", from: "AQP", to: "LIM", fromCity: "Arequipa", toCity: "Lima",
    date: "Št 10.12.", time: "11:25 → 13:00", carrier: "LATAM", via: "LA2124 · priamy",
    note: "Tarifa Basic, každý 1× 23 kg do podpalubia, v kabíne len malá vec pod sedadlo. Sedadlá náhodne. Eva: číslo nového pasu pri check-ine.",
  },
  {
    status: "done", from: "LIM", to: "VIE", fromCity: "Lima", toCity: "Viedeň",
    date: "Pi 11.12.", time: "19:20 → 17:25 (+1)", carrier: "Air France", via: "AF0501 → CDG 13:45 · prestup 1:40 (2E → 2F) · AF1738 15:25",
    note: "Odbavenie končí 18:20. Prílet v sobotu 12.12. Na letisko s rezervou, doprava v Lime je pomalá.",
  },
];

const DAYS = [
  { date: "2026-11-27", label: "Pi 27.11.", place: "Viedeň → Lima", text: "Odlet z Viedne s meškaním, prestup v Paríži sme nestihli. Noc v Paríži v hoteli od Air France.", tags: ["✈ VIE → CDG"] },
  { date: "2026-11-28", label: "So 28.11.", place: "Lima → Posvätné údolie", text: "Let Paríž → Lima, večer hneď ďalej do Cusca a autom do Ollantaytamba, príchod okolo polnoci.", tags: ["✈ 10:10 CDG → 16:55 LIM", "✈ 21:10 LIM → 22:30 CUZ"] },
  { date: "2026-11-29", label: "Ne 29.11.", place: "Posvätné údolie", text: "Chinchero (kostol, tkáčske družstvá), Moray (kruhové terasy), soľné polia Maras." },
  { date: "2026-11-30", label: "Po 30.11.", place: "Aguas Calientes", text: "Dopoludnia pevnosť a mesto Ollantaytambo, potom vlakom do Aguas Calientes. Spíme v Hotel Horizonte.", privText: "Na stanici do 12:25. Veľké batohy berieme so sebou: limit 1 batoh do 8 kg, navyše doplatok Ollantaytambo ~5 USD (do 12 kg) / ~10 USD (do 23 kg) za kus, alebo úschova na stanici zadarmo. Na stanicu s rezervou.", tags: ["🚆 12:55 → 14:25 Vistadome"], privTags: ["vozeň A · 5, 6"] },
  { date: "2026-12-01", label: "Ut 1.12.", place: "Machu Picchu → Cusco", text: "Bus Consettur hore (vyraziť ~6:00). Machu Picchu Mountain, potom dolná citadela. Večer vlakom priamo do Cusca (San Pedro).", tags: ["⛰ 1-A 7:00", "3-B 12:00", "🚆 16:43 → 21:23"], privTags: ["vozeň F · 39, 40"], highlight: true },
  { date: "2026-12-02", label: "St 2.12.", place: "Cusco", text: "Pokojný deň v meste: trh San Pedro, Plaza de Armas, San Blas, Museo Inka a Museo Machu Picchu (Casa Concha)." },
  { date: "2026-12-03", label: "Št 3.12.", place: "Rainbow Mountain", text: "Celodenný výlet na Dúhovú horu Vinicunca (~5 000 m), odchod skoro ráno, večer späť v Cusku.", tags: ["⛰ Vinicunca"] },
  { date: "2026-12-04", label: "Pi 4.12.", place: "Cusco → Puno", text: "Turistický bus Inka Express (~10 h) so zastávkami: Andahuaylillas, Raqchi, La Raya, Pukara.", privText: "Zraz 5:40 na Av. Alameda Pachacútec 499-B (taxíkom z hotela).", tags: ["🚌 6:10 Inka Express"], privTags: ["#916497"] },
  { date: "2026-12-05", label: "So 5.12.", place: "Titicaca", text: "Loďou na Uros a Taquile, obed u miestnych, večer späť v Pune." },
  { date: "2026-12-06", label: "Ne 6.12.", place: "Puno → Colca", text: "Výlet Puno → Colca → Arequipa (Pachakutik Tours): Lagunillas, vikuňe v rezervácii Aguada Blanca, vyhliadka na sopky Patapampa (4 910 m). Poobede termály Chacapi v Chivay. Spíme v Pozo del Cielo.", privText: "Vyzdvihnutie pri Sol Plaza Hotel 6:00–6:15, doplatok 100 USD v hotovosti v dolároch. Ďalej hotovosť: vstup do Colcy 70 soles/os., termály 15 soles, obedy. V Chivay nie je bankomat.", tags: ["🚐 6:00 Puno"] },
  { date: "2026-12-07", label: "Po 7.12.", place: "Colca → Arequipa", text: "Ráno kondory na Cruz del Cóndor, vyhliadky a dedinky Yanque a Maca, obed v Chivay, potom do Arequipy (príchod ~17:00).", privText: "Vyzdvihnutie v hoteli 6:30–6:50. Výlet končí na Calle Zela, 2 min pešo od Los Andes B&B." },
  { date: "2026-12-08", label: "Ut 8.12.", place: "Arequipa", text: "Kláštor Santa Catalina, Plaza de Armas, Museo Santuarios Andinos, večer picantería. Sviatok, možné procesie." },
  { date: "2026-12-09", label: "St 9.12.", place: "Arequipa", text: "Oddychový deň: vyhliadka Yanahuara, trh San Camilo, Mundo Alpaca." },
  { date: "2026-12-10", label: "Št 10.12.", place: "Arequipa → Lima", text: "Let do Limy, poobede Barranco a západ slnka, večer slávnostná večera.", tags: ["✈ 11:25 AQP → 13:00 LIM"] },
  { date: "2026-12-11", label: "Pi 11.12.", place: "Lima → odlet", text: "Historické centrum a kláštor San Francisco alebo Museo Larco, obed ceviche. Na letisko s rezervou 1,5–2 h, večer odlet.", tags: ["✈ 19:20 LIM"] },
  { date: "2026-12-12", label: "So 12.12.", place: "Viedeň", text: "Prílet 17:25, noc vo Viedni u rodiny." },
  { date: "2026-12-13", label: "Ne 13.12.", place: "Domov", text: "" },
];

const TODO = [
  {
    group: "Lety",
    items: [
      { text: "Dlhé lety Viedeň ⇄ Lima", note: "Air France", done: true },
      { text: "Let Lima → Cusco, 28.11.", note: "LATAM LA2200 21:10 → 22:30 (prebookované z LA2130)", done: true },
      { text: "Let Arequipa → Lima, 10.12.", note: "LATAM LA2124 11:25 → 13:00", done: true },
    ],
  },
  {
    group: "Machu Picchu",
    items: [
      { text: "Vstupenky na Machu Picchu, 1.12.", note: "1-A Montaña 7:00 a 3-B 12:00, 2 osoby", done: true },
      { text: "Vlak Ollantaytambo → Aguas Calientes, 30.11.", note: "PeruRail Vistadome 73P, 12:55 → 14:25", done: true },
      { text: "Vlak Aguas Calientes → Cusco (San Pedro), 1.12.", note: "PeruRail Expedition 32, 16:43 → 21:23", done: true },
      { text: "Bus Consettur hore k Machu Picchu", note: "kúpené na mieste v Aguas Calientes", done: true },
      { text: "Veľká batožina z údolia do Cusca", note: "berieme do vlaku; doplatok za batoh do 23 kg: 30.11. ~10 USD, 1.12. ~25 USD za kus (dá sa aj vopred na perurail.com/es/equipaje)", done: true },
    ],
  },
  {
    group: "Keď príde Evin nový pas",
    items: [
      { text: "Air France: vložiť číslo nového pasu", note: "hotové 20.11., overiť pri check-ine 25.11.", done: true },
      { text: "LATAM Arequipa → Lima: nové číslo pasu", note: "pri online check-ine LA2124 od 8.12. 11:25 v Peru (let do Cusca už letený)" },
      { text: "Tuboleto: jeden e-mail za oboch", note: "čísla pasov opravené v systéme, meno ostáva Kubackova – Eva vysvetlí pri vstupe", done: true },
      { text: "Stiahnuť nové lístky Machu Picchu", note: "stiahnuté a skontrolované 23.11., nahraté na Drive", done: true },
      { text: "PeruRail: zmena mena a pasu pre Evu", note: "hotovo 22.11. – nové lístky na Eva Paska prišli e-mailom", done: true },
      { text: "Vytlačiť na Machu Picchu", note: "sobášny list, žiadosť o nový pas z polície (číslo starého pasu), korešpondencia s Tuboleto", done: true },
    ],
  },
  {
    group: "Ubytovanie",
    items: [
      { text: "Lima pri letisku (27.11.)", note: "zrušené zadarmo – noc v Paríži (meškanie Air France)", done: true },
      { text: "Posvätné údolie, 2 noci", note: "Ollantaytambo · Picaflor Tambo Guest House", done: true },
      { text: "Picaflor Tambo: správa (WhatsApp)", note: "transfer potvrdený, batohy berieme sami · ostáva odpísať výber výletu 29.11.", done: true },
      { text: "Aguas Calientes, 1 noc (30.11.)", note: "Hotel Horizonte, Booking.com", done: true },
      { text: "Hotel Horizonte: skorý odchod 1.12. a úschova batožiny", note: "potvrdené: check-out o 5:30, batohy u nich do 15:30", done: true },
      { text: "Cusco, 3 noci", note: "Cusco Bed and Breakfast, Calle Unión 140", done: true },
      { text: "Cusco B&B: správa cez Booking", note: "neskorý check-in 1.12. schválený", done: true },
      { text: "Cusco B&B: balíček na cestu 4.12.", note: "dohodneme sa osobne na mieste (zraz 5:40)", done: true },
      { text: "Puno, 2 noci", note: "Sol Plaza Hotel · obe noci v Pune, nie Amantaní", done: true },
      { text: "Chivay, 1 noc", note: "Pozo del Cielo, v cene výletu Pachakutik", done: true },
      { text: "Arequipa, 3 noci", note: "Los Andes Bed & Breakfast, Calle La Merced 123", done: true },
      { text: "Lima Miraflores / Barranco, 1 noc" },
      { text: "Viedeň, 1 noc (12.12.)", note: "spíme u rodiny", done: true },
    ],
  },
  {
    group: "Presuny a výlety",
    items: [
      { text: "Transfer Cusco letisko → Posvätné údolie (28.11.)", note: "Picaflor, 60 USD · presunuté na večerný let LA2200", done: true },
      { text: "Šofér na výlet Chinchero, Moray, Maras (29.11.)", note: "Picaflor, šofér 120 USD", done: true },
      { text: "Turistický bus Cusco → Puno (4.12.)", note: "Inka Express #916497 · zraz 5:40, odchod 6:10 · Av. Alameda Pachacútec 499-B", done: true },
      { text: "Výlet loďou Uros + Taquile (5.12.)", done: true },
      { text: "Bus / tour Puno → Colca → Arequipa (6.–7.12.)", note: "Pachakutik Tours, Pozo del Cielo · 100 USD zaplatené kartou, doplatok 100 USD v hotovosti pri vyzdvihnutí 6.12.", done: true },
      { text: "Rainbow Mountain (3.12.)", note: "Rainbow Mountain Travels, 49 USD/os.", done: true },
    ],
  },
  {
    group: "Nahrať na Drive",
    items: [
      { text: "E-letenky Air France (oboch)", done: true },
      { text: "Vstupenky Machu Picchu 1-A a 3-B", done: true },
      { text: "Lístky PeruRail (oba vlaky)", done: true },
      { text: "Nové lístky PeruRail (Eva Paska, 22.11.)", note: "PeruRail_WEB3242904_aktualne.pdf na Drive, starý zmazaný", done: true },
      { text: "Potvrdenie Hotel Horizonte", done: true },
      { text: "Kópia sobášneho listu", done: true },
      { text: "Scany pasov (Evin nový + Michalov) a Michalov občiansky", note: "pre prípad straty", done: true },
      { text: "Boarding pass LATAM Lima → Cusco", note: "letené, netreba", done: true },
      { text: "Let Arequipa → Lima", note: "boarding pass po check-ine" },
      { text: "Lístky na bus Consettur", note: "použité, netreba", done: true },
      { text: "Ostatné ubytovania, busy a výlety", note: "priebežne · poistenie už je na Drive" },
    ],
  },
  {
    group: "Ostatné",
    items: [
      { text: "Rezervácia večere v Lime (10.12.)", note: "nerezervujeme, vyberieme na mieste", done: true },
      { text: "Cestovné poistenie", note: "uzavreté 15.11.", done: true },
      { text: "Poistku nahrať na Drive", note: "asistenčná karta", done: true },
      { text: "Poistenie – rozsah a dátumy", note: "poistení sme obaja spolu, platnosť do 11.12. je v poriadku", done: true },
      { text: "Platnosť pasov", note: "v poriadku", done: true },
      { text: "Chceme skúsiť aj Huayna Picchu?", note: "nie, máme Montaña (1-A)", done: true },
    ],
  },
];

const CIRCUITS = [
  { name: "1 – Panoramic", what: "Horné terasy a vyhliadky bez vstupu do citadely; 1-A je túra na Machu Picchu Mountain.", us: "Máme 1-A o 7:00" },
  { name: "2 – Classic", what: "2-A klasický pohľad zhora + celá citadela; 2-B kratšia dolná trasa.", us: "Na 1.12. vypredané" },
  { name: "3 – Royalty", what: "Dolná časť citadely bez pohľadu zhora; 3-A je strmý výstup na Huayna Picchu.", us: "Máme 3-B o 12:00" },
];

// Počasie po zastávkach – orientačne (predpoveď k 23.11. + bežné hodnoty pre december).
// `from`/`to` ako pri STOPS – podľa nich sa zvýrazní karta, kde práve sme. `q` = čo hľadať pri „aktuálna predpoveď“.
const WEATHER = [
  { place: "Lima", sub: "pri letisku", dates: "27.–28.11.", from: "2026-11-27", to: "2026-11-28", alt: "pri mori", icon: "⛅", day: "~23 °C", night: "~18 °C", q: "Lima", sky: "Sucho, často zamračené, neprší.", tip: "Tričko a mikina na večer." },
  { place: "Posvätné údolie", sub: "Ollantaytambo", dates: "28.–30.11.", from: "2026-11-28", to: "2026-11-30", alt: "2 800 m", icon: "🌦", day: "~22 °C", night: "~8 °C", q: "Ollantaytambo", sky: "Začína obdobie dažďov: dopoludnia slnko, poobede prehánky.", tip: "Pláštenka v batohu, slnko je vo výške ostré." },
  { place: "Aguas Calientes", sub: "Machu Picchu", dates: "30.11.–1.12.", from: "2026-11-30", to: "2026-12-01", alt: "2 040 m (MP 2 430 m)", icon: "🌧", day: "~22 °C", night: "~13 °C", q: "Aguas Calientes", sky: "Teplo a vlhko, dážď takmer isto. Ráno býva nad ruinami hmla, ktorá sa často zdvihne.", tip: "Pončo, repelent s DEET (piesočné mušky), topánky na mokré kamenné schody." },
  { place: "Cusco", dates: "1.–4.12.", from: "2026-12-01", to: "2026-12-04", alt: "3 400 m", icon: "🌦", day: "~19 °C", night: "~6 °C", q: "Cusco", sky: "Prehánky striedané slnkom. Večery a noci chladné, izby často bez kúrenia.", tip: "Fleece alebo páperovka na večer." },
  { place: "Puno", sub: "Titicaca", dates: "4.–6.12.", from: "2026-12-04", to: "2026-12-06", alt: "3 830 m", icon: "⛅", day: "~17 °C", night: "~1 °C", q: "Puno", sky: "Cez deň ostré slnko, poobede občas búrka. Na jazere studený vietor.", tip: "Čiapka, bunda na loď, krém 50+ (UV až 11)." },
  { place: "Colca", sub: "Chivay", dates: "6.–7.12.", from: "2026-12-06", to: "2026-12-07", alt: "3 630 m (priesmyk 4 900 m)", icon: "🌤", day: "~20 °C", night: "~2 °C", q: "Chivay", sky: "Zväčša sucho. Na priesmyku Patapampa okolo nuly, môžu byť krúpy alebo sneh. Ráno na kondoroch zima.", tip: "Vrstvy, rukavice a plavky na termály La Calera." },
  { place: "Arequipa", dates: "7.–10.12.", from: "2026-12-07", to: "2026-12-10", alt: "2 330 m", icon: "☀️", day: "~24 °C", night: "~10 °C", q: "Arequipa", sky: "Takmer stále slnko a sucho.", tip: "Klobúk, okuliare, krém." },
  { place: "Lima", sub: "Miraflores / Barranco", dates: "10.–11.12.", from: "2026-12-10", to: "2026-12-12", alt: "pri mori", icon: "☀️", day: "~25 °C", night: "~19 °C", q: "Lima", sky: "Začína leto, poobede slnko, večer od mora chladnejšie.", tip: "Ľahké oblečenie, mikina k moru." },
  { place: "Viedeň", sub: "návrat", dates: "12.–13.12.", from: "2026-12-12", to: "2026-12-14", icon: "❄️", day: "~3 °C", night: "~−1 °C", q: "Wien", sky: "Doma je zima – pri odlete 27.11. aj po návrate.", tip: "Zimnú bundu mať po ruke v batohu na prílet." },
];

// Časové pásma: Peru (bez letného času, UTC−5) vs. Slovensko (v zime UTC+1).
const TZ_PERU = "America/Lima";
const TZ_HOME = "Europe/Bratislava";

// Španielčina. Výslovnosť po slovensky, VEĽKÉ písmená = prízvučná slabika.
const PHRASES = [
  {
    group: "Základ",
    icon: "👋",
    items: [
      ["Hola", "OLA", "ahoj"],
      ["Buenos días", "BUE-nos DI-as", "dobré ráno / dobrý deň (do obeda)"],
      ["Buenas tardes", "BUE-nas TAR-des", "dobrý deň (poobede)"],
      ["Buenas noches", "BUE-nas NO-čes", "dobrý večer / dobrú noc"],
      ["Chau / Adiós", "ČAU / a-DJOS", "ahoj, dovidenia"],
      ["Hasta luego", "AS-ta LUE-go", "dovidenia, uvidíme sa"],
      ["Por favor", "por fa-BOR", "prosím (pri žiadosti)"],
      ["Gracias", "GRA-sjas", "ďakujem"],
      ["Muchas gracias", "MU-čas GRA-sjas", "ďakujem veľmi pekne"],
      ["De nada", "de NA-da", "nie je začo"],
      ["Sí / No", "SI / NO", "áno / nie"],
      ["Disculpe", "dis-KUL-pe", "prepáčte (oslovenie)"],
      ["Perdón", "per-DON", "pardon, prepáčte"],
      ["Con permiso", "kon per-MI-so", "s dovolením (keď sa pretláčaš)"],
      ["Lo siento", "lo SJEN-to", "je mi to ľúto"],
      ["Mucho gusto", "MU-čo GUS-to", "teší ma"],
      ["¿Cómo está?", "KO-mo es-TA", "ako sa máte?"],
      ["Bien, gracias, ¿y usted?", "BJEN GRA-sjas i us-TED", "dobre, ďakujem, a vy?"],
      ["Me llamo Michal / Eva", "me JA-mo …", "volám sa…"],
      ["Somos de Eslovaquia", "SO-mos de es-lo-BA-kia", "sme zo Slovenska"],
      ["Estamos de luna de miel", "es-TA-mos de LU-na de MJEL", "sme na svadobnej ceste"],
      ["Somos recién casados", "SO-mos re-SJEN ka-SA-dos", "sme novomanželia"],
      ["Mi esposo / mi esposa", "mi es-PO-so / es-PO-sa", "môj manžel / moja manželka"],
      ["Está bien / Vale / Ya", "es-TA BJEN / JA", "dobre, OK (v Peru hlavne „ya“)"],
    ],
  },
  {
    group: "Keď nerozumieme",
    icon: "🤷",
    items: [
      ["No entiendo", "no en-TJEN-do", "nerozumiem"],
      ["No hablo bien español", "no A-blo BJEN es-pa-ŇOL", "nehovorím dobre po španielsky"],
      ["Hablo un poquito", "A-blo un po-KI-to", "hovorím trošku"],
      ["¿Habla inglés?", "A-bla in-GLES", "hovoríte po anglicky?"],
      ["Más despacio, por favor", "MAS des-PA-sjo por fa-BOR", "pomalšie, prosím"],
      ["¿Puede repetir?", "PUE-de re-pe-TIR", "môžete zopakovať?"],
      ["¿Puede escribirlo?", "PUE-de es-kri-BIR-lo", "môžete to napísať?"],
      ["¿Qué significa…?", "KE sig-ni-FI-ka", "čo znamená…?"],
      ["¿Cómo se dice…?", "KO-mo se DI-se", "ako sa povie…?"],
    ],
  },
  {
    group: "Otázky",
    icon: "❓",
    items: [
      ["¿Dónde está…?", "DON-de es-TA", "kde je…?"],
      ["¿Dónde está el baño?", "DON-de es-TA el BA-ňo", "kde je záchod?"],
      ["¿Cuánto cuesta?", "KUAN-to KUES-ta", "koľko to stojí?"],
      ["¿Qué es esto?", "KE es ES-to", "čo je to?"],
      ["¿A qué hora…?", "a KE O-ra", "o koľkej…?"],
      ["¿Hay…?", "AJ", "je tu / máte…?"],
      ["¿Tiene…?", "TJE-ne", "máte…?"],
      ["¿Se puede…?", "se PUE-de", "dá sa / môže sa…?"],
      ["¿Puedo tomar una foto?", "PUE-do to-MAR U-na FO-to", "môžem odfotiť?"],
      ["¿Cuándo? / ¿Cuál? / ¿Quién?", "KUAN-do / KUAL / KJEN", "kedy? / ktorý? / kto?"],
      ["¿Cómo? / ¿Por qué?", "KO-mo / por KE", "ako? / prečo?"],
      ["¿Está lejos / cerca?", "es-TA LE-chos / SER-ka", "je to ďaleko / blízko?"],
    ],
  },
  {
    group: "Reštaurácia",
    icon: "🍽",
    items: [
      ["Una mesa para dos, por favor", "U-na ME-sa PA-ra DOS", "stôl pre dvoch, prosím"],
      ["La carta, por favor", "la KAR-ta", "jedálny lístok, prosím"],
      ["¿Qué nos recomienda?", "KE nos re-ko-MJEN-da", "čo nám odporučíte?"],
      ["Quisiera…", "ki-SJE-ra", "chcel/a by som…"],
      ["Para mí…", "PA-ra MI", "pre mňa…"],
      ["Lo mismo, por favor", "lo MIS-mo", "to isté, prosím"],
      ["El menú del día", "el me-NU del DI-a", "denné menu (lacný obed)"],
      ["Sin picante / poco picante", "sin pi-KAN-te / PO-ko", "bez pálivého / málo pálivé"],
      ["Soy vegetariano / vegetariana", "SOJ be-che-ta-RJA-no", "som vegetarián/ka"],
      ["Agua sin gas / con gas", "A-gua sin GAS / kon GAS", "voda neperlivá / perlivá"],
      ["Sin hielo, por favor", "sin JE-lo", "bez ľadu, prosím"],
      ["Una cerveza bien helada", "U-na ser-BE-sa BJEN e-LA-da", "poriadne vychladené pivo"],
      ["Dos pisco sour", "DOS PIS-ko SAU-er", "dve pisco sour"],
      ["Una copa de vino tinto / blanco", "KO-pa de BI-no TIN-to / BLAN-ko", "pohár červeného / bieleho vína"],
      ["Un mate de coca", "un MA-te de KO-ka", "čaj z koky (proti výške)"],
      ["¡Está muy rico!", "es-TA MUJ RI-ko", "je to veľmi chutné!"],
      ["La cuenta, por favor", "la KUEN-ta", "účet, prosím"],
      ["¿Aceptan tarjeta?", "a-SEP-tan tar-CHE-ta", "berete kartu?"],
      ["¿Está incluida la propina?", "es-TA in-klu-I-da la pro-PI-na", "je v tom prepitné?"],
      ["¡Salud!", "sa-LUD", "na zdravie! (prípitok)"],
      ["¡Buen provecho!", "BUEN pro-BE-čo", "dobrú chuť!"],
      ["Desayuno / almuerzo / cena", "de-sa-JU-no / al-MUER-so / SE-na", "raňajky / obed / večera"],
    ],
  },
  {
    group: "Jedlo a pitie",
    icon: "🥘",
    items: [
      ["pollo", "PO-jo", "kura"],
      ["carne / res", "KAR-ne / RES", "mäso / hovädzie"],
      ["cerdo / chancho", "SER-do / ČAN-čo", "bravčové"],
      ["pescado", "pes-KA-do", "ryba"],
      ["mariscos", "ma-RIS-kos", "morské plody"],
      ["trucha", "TRU-ča", "pstruh (Titicaca)"],
      ["cuy", "KUJ", "morča (pečené, tradícia)"],
      ["alpaca", "al-PA-ka", "alpaka (mäso je chudé, dobré)"],
      ["arroz", "a-ROS", "ryža"],
      ["papa", "PA-pa", "zemiak (v Peru stovky druhov)"],
      ["choclo", "ČO-klo", "veľká andská kukurica"],
      ["palta", "PAL-ta", "avokádo (v Peru nie „aguacate“)"],
      ["huevo", "UE-bo", "vajce"],
      ["queso", "KE-so", "syr"],
      ["pan", "PAN", "chlieb"],
      ["sopa / caldo", "SO-pa / KAL-do", "polievka / vývar"],
      ["ensalada", "en-sa-LA-da", "šalát"],
      ["ají / rocoto", "a-CHI / ro-KO-to", "čili papričky (rocoto páli veľmi!)"],
      ["limón", "li-MON", "limetka"],
      ["postre", "POS-tre", "dezert"],
      ["fruta / jugo", "FRU-ta / CHU-go", "ovocie / džús"],
      ["leche / azúcar / sal", "LE-če / a-SU-kar / SAL", "mlieko / cukor / soľ"],
      ["café / té", "ka-FE / TE", "káva / čaj"],
      ["ceviche", "se-BI-če", "surová ryba v limetke – národné jedlo"],
      ["lomo saltado", "LO-mo sal-TA-do", "hovädzie s cibuľou, paradajkami a hranolkami"],
      ["ají de gallina", "a-CHI de ga-JI-na", "kura v krémovej omáčke zo žltého čili"],
      ["rocoto relleno", "ro-KO-to re-JE-no", "plnená paprika (Arequipa)"],
      ["causa", "KAU-sa", "studená zemiaková „torta“ s plnkou"],
      ["anticuchos", "an-ti-KU-čos", "grilované hovädzie srdce na špajli"],
      ["chicha morada", "ČI-ča mo-RA-da", "sladký nápoj z fialovej kukurice"],
      ["Inca Kola", "IN-ka KO-la", "žltá limonáda, chutí ako žuvačka"],
      ["picantería", "pi-kan-te-RI-a", "tradičná reštaurácia (Arequipa)"],
    ],
  },
  {
    group: "Ubytovanie",
    icon: "🏨",
    items: [
      ["Tengo una reserva", "TEN-go U-na re-SER-ba", "mám rezerváciu"],
      ["A nombre de Paska", "a NOM-bre de PAS-ka", "na meno Paska"],
      ["La habitación", "la a-bi-ta-SJON", "izba"],
      ["La llave", "la JA-be", "kľúč"],
      ["¿A qué hora es el desayuno?", "a KE O-ra es el de-sa-JU-no", "o koľkej sú raňajky?"],
      ["¿Hay agua caliente?", "AJ A-gua ka-LJEN-te", "je teplá voda?"],
      ["No funciona…", "no fun-SJO-na", "nefunguje…"],
      ["la calefacción / la ducha", "ka-le-fak-SJON / DU-ča", "kúrenie / sprcha"],
      ["una manta más", "U-na MAN-ta MAS", "deka navyše"],
      ["la toalla / papel higiénico", "to-A-ja / pa-PEL i-CHJE-ni-ko", "uterák / toaletný papier"],
      ["¿Cuál es la clave del wifi?", "KUAL es la KLA-be del UAJ-fi", "aké je heslo na wifi?"],
      ["¿Podemos dejar las mochilas?", "po-DE-mos de-CHAR las mo-ČI-las", "môžeme tu nechať batohy?"],
      ["Salimos mañana muy temprano", "sa-LI-mos ma-ŇA-na MUJ tem-PRA-no", "zajtra odchádzame veľmi skoro"],
      ["¿Nos puede preparar un desayuno para llevar?", "… pa-RA je-BAR", "pripravíte nám raňajky so sebou?"],
      ["¿Nos puede pedir un taxi?", "nos PUE-de pe-DIR un TAK-si", "zavoláte nám taxík?"],
    ],
  },
  {
    group: "Doprava a smer",
    icon: "🚕",
    items: [
      ["¿Cuánto cuesta hasta…?", "KUAN-to KUES-ta AS-ta", "koľko stojí cesta do…?"],
      ["Al aeropuerto", "al a-e-ro-PUER-to", "na letisko"],
      ["A la estación de tren", "a la es-ta-SJON de TREN", "na vlakovú stanicu"],
      ["Al centro / a la plaza", "al SEN-tro / a la PLA-sa", "do centra / na námestie"],
      ["Aquí, por favor / Pare aquí", "a-KI / PA-re a-KI", "tu, prosím / zastavte tu"],
      ["Más despacio, por favor", "MAS des-PA-sjo", "pomalšie, prosím (šoférovi)"],
      ["A la derecha / izquierda", "a la de-RE-ča / is-KJER-da", "doprava / doľava"],
      ["Todo recto / derecho", "TO-do REK-to / de-RE-čo", "rovno"],
      ["la cuadra", "KUA-dra", "blok (o dve cuadras = o dva bloky)"],
      ["¿Este bus va a…?", "ES-te BUS ba a", "ide tento autobus do…?"],
      ["¿A qué hora sale / llega?", "a KE O-ra SA-le / JE-ga", "o koľkej odchádza / prichádza?"],
      ["¿Dónde compro el boleto?", "DON-de KOM-pro el bo-LE-to", "kde kúpim lístok?"],
      ["ida y vuelta", "I-da i BUEL-ta", "spiatočný"],
      ["el tren / el bus / el avión", "TREN / BUS / a-BJON", "vlak / autobus / lietadlo"],
      ["la salida / la entrada", "sa-LI-da / en-TRA-da", "východ, odchod / vchod"],
      ["el andén", "an-DEN", "nástupište"],
      ["la mochila / la maleta", "mo-ČI-la / ma-LE-ta", "batoh / kufor"],
      ["la parada", "pa-RA-da", "zastávka"],
    ],
  },
  {
    group: "Nákupy a trh",
    icon: "🛍",
    items: [
      ["¿Cuánto es?", "KUAN-to ES", "koľko to robí?"],
      ["Es muy caro", "es MUJ KA-ro", "to je veľmi drahé"],
      ["¿Me hace una rebajita?", "me A-se U-na re-ba-CHI-ta", "spravíte mi zľavu? (na trhu sa zjednáva)"],
      ["¿Y si llevo dos?", "i si JE-bo DOS", "a keď zoberiem dva?"],
      ["Solo estoy mirando", "SO-lo es-TOJ mi-RAN-do", "len sa pozerám"],
      ["Me lo llevo", "me lo JE-bo", "beriem to"],
      ["¿Es de alpaca? ¿Baby alpaca?", "es de al-PA-ka", "je to z alpaky? (často je to akryl)"],
      ["efectivo / tarjeta", "e-fek-TI-bo / tar-CHE-ta", "hotovosť / karta"],
      ["¿Tiene sencillo / cambio?", "TJE-ne sen-SI-jo / KAM-bjo", "máte drobné / výdavok?"],
      ["el cajero", "ka-CHE-ro", "bankomat"],
      ["soles / céntimos", "SO-les / SEN-ti-mos", "peruánska mena"],
      ["una bolsa", "U-na BOL-sa", "taška"],
      ["más grande / más pequeño", "MAS GRAN-de / MAS pe-KE-ňo", "väčšie / menšie"],
      ["abierto / cerrado", "a-BJER-to / se-RA-do", "otvorené / zatvorené"],
    ],
  },
  {
    group: "Zdravie a núdza",
    icon: "🩺",
    items: [
      ["¡Ayuda!", "a-JU-da", "pomoc!"],
      ["Llame a una ambulancia", "JA-me a U-na am-bu-LAN-sja", "zavolajte sanitku"],
      ["Necesito un médico", "ne-se-SI-to un ME-di-ko", "potrebujem lekára"],
      ["Me siento mal", "me SJEN-to MAL", "je mi zle"],
      ["Tengo soroche", "TEN-go so-RO-če", "mám výškovú chorobu"],
      ["Me duele la cabeza / el estómago", "me DUE-le la ka-BE-sa / el es-TO-ma-go", "bolí ma hlava / žalúdok"],
      ["Tengo fiebre / diarrea", "TEN-go FJE-bre / dja-RE-a", "mám horúčku / hnačku"],
      ["Necesito oxígeno", "ne-se-SI-to ok-SI-che-no", "potrebujem kyslík"],
      ["Soy alérgico / alérgica a…", "SOJ a-LER-chi-ko a", "som alergický/á na…"],
      ["la farmacia / el hospital", "far-MA-sja / os-pi-TAL", "lekáreň / nemocnica"],
      ["Me robaron", "me ro-BA-ron", "okradli ma"],
      ["Perdí mi pasaporte", "per-DI mi pa-sa-POR-te", "stratil/a som pas"],
      ["¿Dónde está la comisaría?", "DON-de es-TA la ko-mi-sa-RI-a", "kde je policajná stanica?"],
      ["Tenemos seguro de viaje", "te-NE-mos se-GU-ro de BJA-che", "máme cestovné poistenie"],
    ],
  },
  {
    group: "Čísla",
    icon: "🔢",
    items: [
      ["uno, dos, tres", "U-no, DOS, TRES", "1, 2, 3"],
      ["cuatro, cinco, seis", "KUA-tro, SIN-ko, SEJS", "4, 5, 6"],
      ["siete, ocho, nueve, diez", "SJE-te, O-čo, NUE-be, DJES", "7, 8, 9, 10"],
      ["once, doce, quince", "ON-se, DO-se, KIN-se", "11, 12, 15"],
      ["veinte, treinta, cuarenta", "BEJN-te, TREJN-ta, kua-REN-ta", "20, 30, 40"],
      ["cincuenta, cien", "sin-KUEN-ta, SJEN", "50, 100"],
      ["doscientos, quinientos", "do-SJEN-tos, ki-NJEN-tos", "200, 500"],
      ["mil", "MIL", "1 000"],
      ["medio / la mitad", "ME-djo / mi-TAD", "pol / polovica"],
      ["primero, segundo", "pri-ME-ro, se-GUN-do", "prvý, druhý"],
    ],
  },
  {
    group: "Čas a dni",
    icon: "🕐",
    items: [
      ["hoy / mañana / ayer", "OJ / ma-ŇA-na / a-JER", "dnes / zajtra / včera"],
      ["ahora / ahorita", "a-O-ra / a-o-RI-ta", "teraz / hneď (v Peru to môže byť aj o hodinu 🙂)"],
      ["más tarde / temprano", "MAS TAR-de / tem-PRA-no", "neskôr / skoro"],
      ["la mañana / la tarde / la noche", "ma-ŇA-na / TAR-de / NO-če", "ráno / poobedie / noc"],
      ["¿Qué hora es?", "KE O-ra ES", "koľko je hodín?"],
      ["Son las tres y media", "son las TRES i ME-dja", "je pol štvrtej (3:30)"],
      ["lunes, martes, miércoles", "LU-nes, MAR-tes, MJER-ko-les", "pondelok, utorok, streda"],
      ["jueves, viernes", "CHUE-bes, BJER-nes", "štvrtok, piatok"],
      ["sábado, domingo", "SA-ba-do, do-MIN-go", "sobota, nedeľa"],
    ],
  },
  {
    group: "Užitočné slovíčka",
    icon: "📝",
    items: [
      ["agua", "A-gua", "voda"],
      ["baño", "BA-ňo", "záchod, kúpeľňa"],
      ["caliente / frío", "ka-LJEN-te / FRI-o", "teplý / studený"],
      ["grande / pequeño", "GRAN-de / pe-KE-ňo", "veľký / malý"],
      ["bueno / malo", "BUE-no / MA-lo", "dobrý / zlý"],
      ["mucho / poco", "MU-čo / PO-ko", "veľa / málo"],
      ["aquí / allí", "a-KI / a-JI", "tu / tam"],
      ["la calle / la plaza", "KA-je / PLA-sa", "ulica / námestie"],
      ["la iglesia / el mercado", "i-GLE-sja / mer-KA-do", "kostol / trh"],
      ["el mirador", "mi-ra-DOR", "vyhliadka"],
      ["la montaña / el cerro", "mon-TA-ňa / SE-ro", "hora / kopec"],
      ["el lago / el río", "LA-go / RI-o", "jazero / rieka"],
      ["la lluvia / el sol", "JU-bja / SOL", "dážď / slnko"],
      ["el paraguas / el poncho", "pa-RA-guas / PON-čo", "dáždnik / pončo"],
      ["la entrada / el boleto", "en-TRA-da / bo-LE-to", "vstupenka / lístok"],
      ["el pasaporte", "pa-sa-POR-te", "pas"],
      ["lindo / hermoso", "LIN-do / er-MO-so", "pekný / prekrásny"],
      ["cansado / cansada", "kan-SA-do", "unavený/á"],
      ["tengo hambre / sed / frío", "TEN-go AM-bre / SED / FRI-o", "som hladný / smädný / je mi zima"],
    ],
  },
  {
    group: "Po peruánsky a v kečuánčine",
    icon: "🦙",
    items: [
      ["¡Qué chévere!", "KE ČE-be-re", "to je super!"],
      ["Ya", "JA", "OK, dobre, jasné (Peruánci ho hovoria stále)"],
      ["Al toque", "al TO-ke", "hneď, okamžite"],
      ["¿Qué tal?", "KE TAL", "ako je?"],
      ["Bacán", "ba-KAN", "výborné, paráda"],
      ["Causa / pata", "KAU-sa / PA-ta", "kamoš"],
      ["Joven / señorita", "CHO-ben / se-ňo-RI-ta", "oslovenie čašníka / čašníčky"],
      ["Casero / casera", "ka-SE-ro / ka-SE-ra", "oslovenie predavača na trhu"],
      ["Allillanchu", "a-ji-JAN-ču", "ahoj, ako sa máš? (kečuánsky)"],
      ["Sulpayki / Añay", "sul-PAJ-ki / a-ŇAJ", "ďakujem (kečuánsky)"],
      ["Ari / Mana", "A-ri / MA-na", "áno / nie (kečuánsky)"],
      ["Tupananchiskama", "tu-pa-nan-čis-KA-ma", "dovidenia, kým sa znova stretneme"],
      ["Pachamama", "pa-ča-MA-ma", "Matka Zem"],
    ],
  },
];

// Núdzové kontakty (len #dvl). `tel` = číslo na vytočenie, `wa` = WhatsApp.
const EMERGENCY = [
  { title: "Poistenie Union – asistenčná služba (24 h, po slovensky)", sub: "Eurocross Assistance · číslo zmluvy na asistenčnej karte (Drive) · platí 27.11.–11.12.", tel: "+420 2 9633 9644" },
  { title: "Poistenie Union – asistencia cez WhatsApp", sub: "Eurocross Assistance", wa: "+420 608 038 490" },
  { title: "Infolinka Union zo zahraničia", sub: "nie pre akútne prípady", tel: "+421 2 2081 1811" },
  { title: "Núdzová linka MZV SR (24 h)", sub: "úmrtie, hospitalizácia, zadržanie, vážne ohrozenie", tel: "+421 2 5978 5978" },
  { title: "Veľvyslanectvo SR v Buenos Aires – pohotovosť", sub: "akreditované pre Peru · mimo úradných hodín, aj strata pasu", tel: "+54 9 11 3894 6931" },
  { title: "Veľvyslanectvo SR v Buenos Aires", sub: "cons.buenosaires@mzv.sk · Po–Pi 9–14 h (Argentína = Peru +2 h)", tel: "+54 11 4801 3917" },
  { title: "Honorárny konzul SR v Lime", sub: "Víctor Andrés Belaunde Gutiérrez · kontakt cez veľvyslanectvo v Buenos Aires", tel: "" },
  { title: "Veľvyslanectvo ČR v Lime (pomoc občanom EÚ)", sub: "Baltazar la Torre 398, San Isidro · lima.consulate@mzv.gov.cz", tel: "+51 908 918 578" },
  { title: "Peru – polícia", sub: "Policía Nacional", tel: "105" },
  { title: "Peru – záchranka (SAMU)", sub: "", tel: "106" },
  { title: "Peru – hasiči", sub: "", tel: "116" },
];

const LINKS = [
  { title: "Vstupenky Machu Picchu", sub: "tuboleto.cultura.pe", url: "https://tuboleto.cultura.pe" },
  { title: "PeruRail", sub: "perurail.com", url: "https://www.perurail.com" },
  { title: "Inca Rail", sub: "incarail.com", url: "https://incarail.com" },
  { title: "Consettur / Camino a la Maravilla (bus na MP)", sub: "comprar.caminoalamaravilla.com", url: "https://comprar.caminoalamaravilla.com" },
  { title: "Air France – moje rezervácie", sub: "airfrance.sk", url: "https://wwws.airfrance.sk/trip" },
  { title: "LATAM – my trips / boarding pass", sub: "latamairlines.com", url: "https://www.latamairlines.com/uy/en/my-trips" },
];

// tretí prvok `true` = sekcia len v plnej verzii (#dvl)
const SECTIONS = [
  ["prehlad", "Trasa"],
  ["cas", "Čas"],
  ["doklady", "Doklady", true],
  ["lety", "Lety"],
  ["den-po-dni", "Deň po dni"],
  ["machu-picchu", "Machu Picchu"],
  ["vybavit", "Treba vybaviť", true],
  ["pocasie", "Počasie"],
  ["spanielcina", "Španielčina", true],
  ["linky", "Linky", true],
  ["nudza", "Núdza", true],
];

/* ─── Pomocné ─── */
// Dnešný dátum podľa času v Peru (keď je u nás 1:00, v Lime je ešte predošlý večer).
// Na vyskúšanie iného dňa: svadbaeam.sk/?den=2026-12-02#dovolenka
function todayISO() {
  const test = new URLSearchParams(window.location.search).get("den");
  if (test && /^\d{4}-\d{2}-\d{2}$/.test(test)) return test;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());
}

// Zastávka, kde dnes spíme (od príchodu do rána odchodu).
function currentStop(today) {
  return STOPS.find((s) => s.from <= today && today < s.to);
}

function daysBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 86400000);
}

function mapsHref(q) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function docHref(doc) {
  if (doc.url) return doc.url;
  if (doc.file) return `${import.meta.env.BASE_URL}dovolenka/${doc.file}`;
  return null;
}

/* ─── Stránka ─── */
export default function Dovolenka({ full = false }) {
  const [today, setToday] = useState(todayISO);

  // Keď má niekto stránku otvorenú cez polnoc, prepne sa sama.
  useEffect(() => {
    const t = setInterval(() => setToday(todayISO()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    document.title = "Peru — svadobná cesta";
    window.scrollTo(0, 0);
    return () => {
      document.title = "Svadba — Eva & Michal";
    };
  }, []);

  return (
    <div className="dov">
      <Header today={today} />
      <Nav full={full} />
      <main className="dov-main">
        <Today today={today} full={full} />
        <Route full={full} today={today} />
        <Clocks />
        {full && <Docs />}
        <Flights full={full} />
        <Itinerary today={today} full={full} />
        <MachuPicchu full={full} />
        {full && <Todo />}
        <Weather today={today} />
        {full && <Spanish />}
        {full && <Links />}
        {full && <Emergency />}
        <a className="dov-back" href="#">← späť na svadobnú stránku</a>
      </main>
    </div>
  );
}

function Header({ today }) {
  const toStart = daysBetween(today, TRIP_START);
  const dayNo = daysBetween(TRIP_START, today) + 1;
  const total = daysBetween(TRIP_START, TRIP_END) + 1;

  let badge;
  if (toStart > 0) badge = `o ${toStart} ${toStart === 1 ? "deň" : toStart < 5 ? "dni" : "dní"} odlet`;
  else if (dayNo <= total) badge = `deň ${dayNo} z ${total}`;
  else badge = "vitajte doma ♥";

  return (
    <header className="dov-hero">
      <p className="dov-eyebrow">Svadobná cesta</p>
      <h1 className="dov-title">Peru</h1>
      <p className="dov-dates">27. novembra – 13. decembra 2026</p>
      <p className="dov-route">Cusco · Machu Picchu · Titicaca · Colca · Arequipa · Lima</p>
      <span className="dov-badge">{badge}</span>
      <svg className="dov-mtn" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,120 L180,60 L300,100 L470,30 L620,95 L780,50 L940,110 L1100,40 L1260,95 L1440,60 L1440,160 L0,160 Z" />
        <path d="M0,145 L220,105 L420,140 L640,95 L860,138 L1080,100 L1300,135 L1440,110 L1440,160 L0,160 Z" />
      </svg>
    </header>
  );
}

function Nav({ full }) {
  return (
    <nav className="dov-nav" aria-label="Sekcie">
      {SECTIONS.filter(([, , priv]) => full || !priv).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

function Section({ id, title, intro, children }) {
  return (
    <section className="dov-section" id={id}>
      <h2 className="dov-h2">{title}</h2>
      {intro && <p className="dov-intro">{intro}</p>}
      {children}
    </section>
  );
}

function dayText(d, full) {
  return [d.text, full && d.privText].filter(Boolean).join(" ");
}

function dayTags(d, full) {
  return [...(d.tags || []), ...((full && d.privTags) || [])];
}

function Today({ today, full }) {
  const day = DAYS.find((d) => d.date === today);
  if (!day) return null;
  const text = dayText(day, full);
  const tags = dayTags(day, full);
  const stop = currentStop(today);
  return (
    <div className="dov-today">
      <span className="dov-today-label">Dnes · {day.label}</span>
      <h3>{day.place}</h3>
      {text && <p>{text}</p>}
      {tags.length > 0 && <Tags tags={tags} />}
      {stop && (
        <p className="dov-today-stop">
          🛏 Dnes spíme: <strong>{stop.place}{stop.sub ? ` · ${stop.sub}` : ""}</strong>
          {stop.map && (
            <>
              {" · "}
              <a href={mapsHref(stop.map)} target="_blank" rel="noreferrer">📍 na mape ↗</a>
            </>
          )}
        </p>
      )}
    </div>
  );
}

function Tags({ tags }) {
  return (
    <div className="dov-tags">
      {tags.map((t) => (
        <span key={t} className="dov-tag">{t}</span>
      ))}
    </div>
  );
}

function Route({ full, today }) {
  const now = currentStop(today);
  const nights = STOPS.filter((x) => !x.notPeru).reduce((s, x) => s + x.nights, 0);
  return (
    <Section
      id="prehlad"
      title="Trasa"
      intro={`Odlet z Viedne v piatok 27.11., návrat do Viedne v sobotu 12.12., domov v nedeľu 13.12. V Peru máme ${nights} nocí.${full ? " V práci sme do 26.11. a znova od 14.12." : ""}`}
    >
      <ol className="dov-route-list">
        {STOPS.map((s, i) => (
          <li key={i} className={[s === now ? "is-now" : "", s.to <= today ? "is-past" : ""].join(" ")}>
            <span className="dov-route-dot" />
            <div>
              {s === now && <span className="dov-now-badge">📍 Tu sme teraz</span>}
              <strong>{s.place}</strong>
              {s.sub && <span className="dov-route-sub"> · {s.sub}</span>}
              <div className="dov-route-meta">
                {s.dates} · {s.nights} {s.nights === 1 ? "noc" : "noci"}
              </div>
              {s.map && (
                <a className="dov-route-map" href={mapsHref(s.map)} target="_blank" rel="noreferrer">
                  📍 na mape ↗
                </a>
              )}
              {s.hotel && (
                <div className="dov-hotel">
                  <strong>🏨 {s.hotel.name}</strong>
                  {full && <span>{s.hotel.info}</span>}
                  {full && (s.hotel.address || s.hotel.phone) && (
                    <span>
                      {s.hotel.address && <a href={s.hotel.maps} target="_blank" rel="noreferrer">{s.hotel.address} ↗</a>}
                      {s.hotel.address && s.hotel.phone && " · "}
                      {s.hotel.phone && <a href={`tel:${s.hotel.phone.replace(/\s/g, "")}`}>{s.hotel.phone}</a>}
                    </span>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Docs() {
  const cats = [...new Set(DOCS.map((d) => d.cat))];
  return (
    <Section id="doklady" title="Doklady" intro="Letenky, vstupenky a ubytovanie na jednom mieste. Súbory sú na Google Drive, otvoria sa len nám dvom.">
      <a className="dov-drive" href={DRIVE_FOLDER} target="_blank" rel="noreferrer">
        <span aria-hidden="true">📁</span>
        <span>
          <strong>Otvoriť priečinok „peru“ na Google Drive</strong>
          <span>Tip: v aplikácii Drive ho označ „Dostupné offline“</span>
        </span>
      </a>
      {cats.map((cat) => (
        <div key={cat} className="dov-doc-group">
          <h3 className="dov-h3">{cat}</h3>
          <div className="dov-doc-grid">
            {DOCS.filter((d) => d.cat === cat).map((d) => {
              const href = docHref(d);
              const inner = (
                <>
                  <span className="dov-doc-icon" aria-hidden="true">{href ? "📄" : "＋"}</span>
                  <span className="dov-doc-text">
                    <strong>{d.title}</strong>
                    <span>{href ? d.note || "otvoriť" : `doplniť${d.note ? " · " + d.note : ""}`}</span>
                  </span>
                </>
              );
              return href ? (
                <a key={d.title} className="dov-doc" href={href} target="_blank" rel="noreferrer">
                  {inner}
                </a>
              ) : (
                <div key={d.title} className="dov-doc missing">{inner}</div>
              );
            })}
          </div>
        </div>
      ))}
    </Section>
  );
}

function Flights({ full }) {
  return (
    <Section
      id="lety"
      title="Lety"
      intro="Spiatočná Viedeň ⇄ Lima s Air France cez Paríž, s 23 kg batožinou pre oboch. Vnútroštátne lety s LATAM, tiež s 23 kg."
    >
      <div className="dov-flights">
        {FLIGHTS.map((f) => (
          <article key={f.from + f.to} className={`dov-ticket ${f.status}`}>
            <div className="dov-ticket-top">
              <span>{f.date}</span>
              <span className={`dov-pill ${f.status}`}>{f.status === "done" ? "kúpené" : "treba kúpiť"}</span>
            </div>
            <div className="dov-ticket-route">
              <div>
                <div className="dov-iata">{f.from}</div>
                <div className="dov-city">{f.fromCity}</div>
              </div>
              <div className="dov-plane" aria-hidden="true">✈</div>
              <div className="right">
                <div className="dov-iata">{f.to}</div>
                <div className="dov-city">{f.toCity}</div>
              </div>
            </div>
            <div className="dov-ticket-bottom">
              <div>
                <span className="dov-k">Čas</span>
                <span>{f.time || "—"}</span>
              </div>
              <div>
                <span className="dov-k">Spoločnosť</span>
                <span>{f.carrier}</span>
              </div>
              {f.via && (
                <div>
                  <span className="dov-k">Trasa</span>
                  <span>{f.via}</span>
                </div>
              )}
            </div>
            {full && f.note && <p className="dov-ticket-note">{f.note}</p>}
            {full && f.note2 && <p className="dov-ticket-note">{f.note2}</p>}
          </article>
        ))}
      </div>
    </Section>
  );
}

function Itinerary({ today, full }) {
  return (
    <Section
      id="den-po-dni"
      title="Deň po dni"
      intro="Najprv Cusco a Machu Picchu, kým menej prší, na záver suchá Arequipa a letná Lima."
    >
      <ol className="dov-days">
        {DAYS.map((d) => {
          const text = dayText(d, full);
          const tags = dayTags(d, full);
          return (
          <li
            key={d.date}
            className={[
              "dov-day",
              d.date === today ? "is-today" : "",
              d.date < today ? "is-past" : "",
              d.highlight ? "is-highlight" : "",
            ].join(" ")}
          >
            <div className="dov-day-date">{d.label}</div>
            <div className="dov-day-body">
              <h3>{d.place}</h3>
              {text && <p>{text}</p>}
              {tags.length > 0 && <Tags tags={tags} />}
            </div>
          </li>
          );
        })}
      </ol>
    </Section>
  );
}

function MachuPicchu({ full }) {
  return (
    <Section id="machu-picchu" title="Machu Picchu · 1.12.">
      <div className="dov-mp-card">
        <div className="dov-mp-times">
          <div><span className="dov-k">~5:30–6:00</span>Bus Consettur hore</div>
          <div><span className="dov-k">7:00</span>1-A Machu Picchu Mountain (na kontrolu Montaña najneskôr do 8:00)</div>
          <div><span className="dov-k">12:00</span>3-B dolná citadela</div>
          <div><span className="dov-k">~14:00</span>Koniec, dole do mesta</div>
          <div><span className="dov-k">16:43</span>Vlak Expedition 32 → Cusco San Pedro 21:23{full && " (na stanici do 16:13, vozeň F, miesta 39 a 40)"}</div>
        </div>
        {full && (
          <>
            <div className="dov-callout">
              <strong>Evine lístky na Machu Picchu sú na meno Kubačková, ale už s číslom nového pasu.</strong> Vlaky sú prepísané na Paska.
              Tuboleto meno nezmení, Eva to vysvetlí pri vstupe. So sebou mať nový pas, vytlačený sobášny list (ideálne aj starý pas alebo jeho kópiu) a e-maily s Tuboleto.
            </div>
            <ul className="dov-list">
              <li>Mená a čísla pasov musia presne sedieť.</li>
              <li>Tolerancia pri vstupe je 30 minút oproti času na lístku.</li>
              <li>Spätný vlak s rezervou aspoň 2–3 h po konci návštevy.</li>
            </ul>
          </>
        )}
      </div>
      <details className="dov-details">
        <summary>Okruhy na Machu Picchu</summary>
        <div className="dov-circuits">
          {CIRCUITS.map((c) => (
            <div key={c.name}>
              <strong>{c.name}</strong>
              <p>{c.what}</p>
              <span className="dov-tag">{c.us}</span>
            </div>
          ))}
        </div>
      </details>
    </Section>
  );
}

function Todo() {
  const all = TODO.flatMap((g) => g.items);
  const done = all.filter((i) => i.done).length;
  return (
    <Section
      id="vybavit"
      title="Treba vybaviť"
      intro="Najskôr dlhé lety, potom Machu Picchu a vlak, lebo majú obmedzené kapacity. Busy a výlety sa dajú riešiť bližšie k termínu."
    >
      <div className="dov-progress" aria-label={`Hotovo ${done} z ${all.length}`}>
        <div className="dov-progress-bar" style={{ width: `${(done / all.length) * 100}%` }} />
        <span>{done} / {all.length} hotovo</span>
      </div>
      <div className="dov-todo-grid">
        {TODO.map((g) => (
          <div key={g.group} className="dov-todo-group">
            <h3 className="dov-h3">{g.group}</h3>
            <ul>
              {g.items.map((it) => (
                <li key={it.text} className={it.done ? "done" : ""}>
                  <span className="dov-check" aria-hidden="true">{it.done ? "✓" : ""}</span>
                  <span>
                    {it.text}
                    {it.note && <span className="dov-todo-note"> – {it.note}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Weather({ today }) {
  return (
    <Section
      id="pocasie"
      title="Počasie a praktické veci"
      intro="V Andách začína obdobie dažďov: rána bývajú jasné, poobede prehánky. Vo výške je veľký rozdiel medzi dňom a nocou a slnko páli aj cez mraky. Teploty sú orientačné – aktuálnu predpoveď otvorí odkaz pri každom mieste."
    >
      <div className="dov-weather">
        {WEATHER.map((w) => (
          <div
            key={w.place + w.dates}
            className={[
              "dov-weather-card",
              w.from <= today && today < w.to ? "is-now" : "",
              w.to <= today ? "is-past" : "",
            ].join(" ")}
          >
            <span className="dov-weather-icon" aria-hidden="true">{w.icon}</span>
            <strong>
              {w.place}
              {w.sub && <span className="dov-route-sub"> · {w.sub}</span>}
            </strong>
            <span className="dov-k">{[w.dates, w.alt].filter(Boolean).join(" · ")}</span>
            <div className="dov-weather-temps">
              <span title="cez deň">☀ {w.day}</span>
              <span title="v noci">☾ {w.night}</span>
            </div>
            <p>{w.sky}</p>
            <p className="dov-weather-tip">👜 {w.tip}</p>
            <a
              className="dov-weather-link"
              href={`https://www.google.com/search?q=${encodeURIComponent("počasie " + w.q)}`}
              target="_blank"
              rel="noreferrer"
            >
              aktuálna predpoveď ↗
            </a>
          </div>
        ))}
      </div>
      <ul className="dov-list">
        <li>Prvý deň vo výške brať pomaly, preto hneď z Cusca dole do údolia (~2 800 m).</li>
        <li>8.12. je v Peru sviatok Nepoškvrneného počatia Panny Márie, niektoré podniky môžu mať iné otváracie hodiny.</li>
        <li>Oblečenie vo vrstvách (termo tričko, fleece, tenká páperovka), nepremokavá bunda a pončo, trekové topánky.</li>
        <li>Krém 50+, klobúk a okuliare na celú cestu, repelent s DEET na Machu Picchu, čiapka a rukavice na Titicacu a Colcu.</li>
        <li>Doprava v Lime je pomalá, na letisko vždy s rezervou.</li>
        <li>Letisko v Lime má od júna 2025 nový terminál na západnej strane. Hotely pri ulici Elmer Faucett sú pri starom, k novému sa ide autom okolo letiska. V Callao v noci nechodiť pešo.</li>
      </ul>
    </Section>
  );
}

/* ─── Čas v Peru a doma ─── */
function zoneParts(tz, d) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour, mi: +p.minute };
}

// Posun pásma oproti UTC v minútach (Lima −300, Bratislava v zime +60).
function zoneOffset(tz, d) {
  const p = zoneParts(tz, d);
  return (Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - Math.floor(d.getTime() / 60000) * 60000) / 60000;
}

function fmtTime(tz, d) {
  return new Intl.DateTimeFormat("sk-SK", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(d);
}

function fmtDay(tz, d) {
  return new Intl.DateTimeFormat("sk-SK", { timeZone: tz, weekday: "long", day: "numeric", month: "numeric" }).format(d);
}

const CLOCK_HOURS = [6, 8, 10, 12, 14, 16, 18, 20, 22];

function Clocks() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);

  const diff = (zoneOffset(TZ_HOME, now) - zoneOffset(TZ_PERU, now)) / 60;
  const homeHour = (h) => {
    const x = h + diff;
    return { h: ((x % 24) + 24) % 24, next: x >= 24 };
  };

  return (
    <Section
      id="cas"
      title="Čas"
      intro={`Peru je o ${diff} hodín za nami a letný čas nemá. Keď u nás svitá, oni ešte spia – a keď je u nich večer, my už spíme.`}
    >
      <div className="dov-clocks">
        <div className="dov-clock">
          <span className="dov-k">🇵🇪 V Peru</span>
          <span className="dov-clock-time">{fmtTime(TZ_PERU, now)}</span>
          <span className="dov-clock-day">{fmtDay(TZ_PERU, now)}</span>
        </div>
        <div className="dov-clock-diff" aria-hidden="true">−{diff} h</div>
        <div className="dov-clock">
          <span className="dov-k">🇸🇰 Doma na Slovensku</span>
          <span className="dov-clock-time">{fmtTime(TZ_HOME, now)}</span>
          <span className="dov-clock-day">{fmtDay(TZ_HOME, now)}</span>
        </div>
      </div>
      <div className="dov-clock-table" role="table" aria-label="Prevod času Peru → Slovensko">
        {CLOCK_HOURS.map((h) => {
          const x = homeHour(h);
          return (
            <div key={h} role="row">
              <span role="cell">{h}:00</span>
              <span role="cell" aria-hidden="true">→</span>
              <span role="cell">
                {x.h}:00{x.next && <small> (+1 deň)</small>}
              </span>
            </div>
          );
        })}
      </div>
      <p className="dov-clock-note">
        Vľavo čas v Peru, vpravo u nás. Na volanie domov je najlepšie peruánske ráno až skoré poobedie –
        doma je vtedy poobede až večer (napr. 9:00 v Cusku = {homeHour(9).h}:00 doma).
      </p>
    </Section>
  );
}

/* ─── Španielčina ─── */
function Spanish() {
  const [q, setQ] = useState("");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const needle = norm(q.trim());
  const groups = needle
    ? PHRASES.map((g) => ({ ...g, items: g.items.filter((it) => norm(it[0] + " " + it[2]).includes(needle)) })).filter((g) => g.items.length)
    : PHRASES;
  const count = PHRASES.reduce((s, g) => s + g.items.length, 0);

  return (
    <Section
      id="spanielcina"
      title="Španielčina"
      intro={`${count} fráz a slovíčok na cestu. Výslovnosť je písaná po slovensky, VEĽKÉ písmená = prízvuk.`}
    >
      <div className="dov-callout">
        <strong>Výslovnosť v Peru:</strong> c (pred e, i) a z = <b>s</b> · ll a y = <b>j</b> · j a g (pred e, i) = <b>ch</b> ·
        ñ = <b>ň</b> · ch = <b>č</b> · qu = <b>k</b> · v = <b>b</b> · h sa nevyslovuje. Peruánci hovoria pomerne pomaly a zreteľne.
      </div>
      <input
        className="dov-search"
        type="search"
        placeholder="Hľadať (po slovensky aj po španielsky)…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Hľadať frázu"
      />
      {groups.length === 0 && <p className="dov-intro">Nič sa nenašlo.</p>}
      {groups.map((g, gi) => (
        <details key={g.group} className="dov-details dov-phrases" open={needle ? true : gi === 0}>
          <summary>
            <span aria-hidden="true">{g.icon}</span> {g.group} <span className="dov-phrases-count">{g.items.length}</span>
          </summary>
          <dl>
            {g.items.map(([es, pron, sk]) => (
              <div key={es} className="dov-phrase">
                <dt>{es}</dt>
                <dd className="dov-phrase-pron">{pron}</dd>
                <dd className="dov-phrase-sk">{sk}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </Section>
  );
}

function Emergency() {
  return (
    <Section id="nudza" title="Núdzové kontakty" intro="Pri úraze alebo v nemocnici najprv volať asistenčnú službu poisťovne – hovoria po slovensky a zariadia platbu.">
      <div className="dov-links">
        {EMERGENCY.map((e) => {
          const num = e.tel || e.wa;
          const href = e.wa ? `https://wa.me/${e.wa.replace(/\D/g, "")}` : e.tel ? `tel:${e.tel.replace(/\s/g, "")}` : null;
          const inner = (
            <>
              <strong>{e.title}</strong>
              <span>{[num && (e.wa ? `WhatsApp ${num}` : num), e.sub].filter(Boolean).join(" · ")}</span>
            </>
          );
          return href ? (
            <a key={e.title} href={href} target="_blank" rel="noreferrer" className="dov-link">{inner}</a>
          ) : (
            <div key={e.title} className="dov-link">{inner}</div>
          );
        })}
      </div>
    </Section>
  );
}

function Links() {
  return (
    <Section id="linky" title="Linky">
      <div className="dov-links">
        {LINKS.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="dov-link">
            <strong>{l.title}</strong>
            <span>{l.sub} ↗</span>
          </a>
        ))}
      </div>
    </Section>
  );
}
