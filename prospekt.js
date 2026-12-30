/* Prospekt: logica comune di sito, demo e catalogo. Configurazione in window.PROSPEKT. */
(function () {
"use strict";
const CFG = Object.assign({ modo: "sito", live: false, mail: "info@prospektscouting.eu", lingue: ["it", "en"], progetto: "ddblkvomtpljwtdaviin", ordine: [] }, window.PROSPEKT || {});
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const https = u => typeof u === "string" && /^https:\/\//i.test(u);
/* Indirizzo breve di una fonte: sito e fine del percorso, così due pagine dello stesso sito si distinguono */
const addr = u => {
  try {
    const x = new URL(u), p = x.pathname.split("/").filter(Boolean).map(t => { try { return decodeURIComponent(t); } catch (e) { return t; } });
    if (!p.length) return host(u);
    let t = p[p.length - 1], k = 1;
    if (t.length < 12 && p.length > 1) { t = p[p.length - 2] + "/" + t; k = 2; }
    if (x.search && /^(default|index)\.|^article$/i.test(p[p.length - 1])) t += x.search;
    return host(u) + (p.length > k ? "/…/" : "/") + t;
  } catch (e) { return host(u); }
};
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return String(u); } };
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* Testi */
const T = {
it: {
  players: "Giocatori", method: "Come lavoriamo", access: "Accesso", compare: "Confronto", list: "La mia lista", demo: "Demo",
  search: "Cerca nome, club, campionato o paese", all: "Tutti", itaue: "Italiani e comunitari", ita: "Italiani", ue: "Comunitari", extra: "Extra-UE",
  gk: "Portieri", def: "Difensori", mid: "Centrocampisti", att: "Attaccanti", role: "Ruolo", age: "Età", level: "Dove gioca", trend: "Andamento", cost: "Costo stimato", sort: "Ordina per",
  allLevels: "Tutti i livelli", ages: "Tutte", years: "{n} anni", allCosts: "Tutti", toCheck: "Da verificare", notYet: "Non ancora aggiornato",
  sName: "Nome", sPot: "Potenziale più alto", sNow: "Livello attuale più alto", sYoung: "Più giovani", sNew: "Aggiunti di recente", sCost: "Costo più basso",
  nOf: "{n} giocatori su {t}", nAll: "{n} giocatori", none: "Nessun giocatore con questi filtri.", reset: "Azzera filtri",
  now: "Livello attuale", pot: "Potenziale", potS: "Pot.", nowS: "Liv.", follow: "Segui", following: "Seguito", cmpAdd: "Confronta", cmpIn: "In confronto",
  close: "Chiudi", back: "Torna ai giocatori", copyLink: "Copia link", copied: "Link copiato", copyFail: "Copia questo link:",
  whyHere: "Perché è qui", rating: "Valutazione", from: { rendimento: "Aggiornata al rendimento", scheda: "Valutazione della scheda", ai: "Stima dell'AI dai testi" },
  fasce: { A: "Potenziale da Serie A", B: "Potenziale da Serie B", C: "Potenziale da Serie C", Z: "Potenziale sotto la Serie C" }, fasciaS: "È il punto più alto che vediamo oggi, non una promessa.", fasciaH: "Come lo sappiamo",
  fasciaT: "Abbiamo guardato che livello hanno oggi i ragazzi del catalogo che giocano già, con almeno 10 presenze in campionato nel 2026-27. Il valore di mezzo è 84 per chi gioca in Serie A, 58 in Serie B e 50 in Serie C. Per la B e la C la soglia è quel valore. Per la Serie A l’abbiamo scelta noi: 76, a metà tra il livello più basso (68) e il valore di mezzo (84) dei tre ragazzi che ci giocano. Contiamo insieme i campionati dello stesso gradino in Italia, Inghilterra, Spagna, Germania e Francia. La fascia è la più alta che il potenziale raggiunge, con la stessa regola per tutti. Il confronto si basa su 9 ragazzi e il potenziale è una stima, quindi la fascia è un'indicazione. Misure del 26 dicembre 2026.",
  proofsT: "Da dove nascono i voti", scaleNote: "Su 100. Sono stime di Prospekt, non previsioni.", before: "prima {n}", source: "Fonte", sources: "Fonti e verifica",
  abil: "Abilità", abilHint: "Tocca un'abilità per vedere le prove da cui nasce il voto. Barra piena: oggi. Barra chiara: prospettiva, su 20.",
  noEv: "Nessuna prova diretta: valore stimato dal livello generale.", evFrom: { stile: "stile", descrizione: "profilo", momento: "momento", punto_forza: "punto di forza", da_migliorare: "da migliorare", statistica: "numero" },
  groups: { TEC: "Tecnica", TAT: "Tattica", FIS: "Fisico", MEN: "Mentalità" },
  nowWhat: "Adesso", who: "Chi è", style: "Come gioca", strengths: "Punti di forza", improve: "Da migliorare", keyNums: "Numeri chiave", seasons: "Stagione per stagione", seasonsSrc: "Sotto ogni competizione c'è la pagina da cui vengono i numeri. In verde le fonti ufficiali.",
  hS: "Stagione", hC: "Competizione", hA: "Pres.", hSt: "Tit.", hM: "Min.", hG: "Gol", hAs: "Assist",
  contract: "Contratto e costo", noContract: "Contratto non ancora verificato.", until: "fino al {y}", ownedBy: "di proprietà di {c}", costL: "Costo stimato: {c}", checked: "Controllato il {d}", ownUntil: "contratto fino al {y}", watch: "In osservazione", watchNote: "Lo seguiamo per quello che ha fatto finora. Non raggiunge ancora uno dei nostri otto criteri d'ingresso.", howCost: "Come stimiamo il costo", howCostT: "Alto: contratto fino al 2029 o oltre con un club di prima divisione, già regolare in uno dei grandi campionati europei, già in campo con una nazionale maggiore tra le prime 50 al mondo, trasferimento o offerta di almeno un milione riportati dalla stampa, oppure già promesso a un altro club. Basso: contratto in scadenza entro il 2027, accordo giovanile, oppure nessun contratto da professionista trovato per chi non è ancora in una prima squadra professionistica. Medio: tutti gli altri. È una stima per l'acquisto: il prestito si tratta a parte.", indic: "Dato indicativo, non confermato da una fonte ufficiale", indicS: "indicativo", scadInd: "Scadenza indicativa, non confermata da una fonte ufficiale", scadIndS: "scadenza indicativa",
  sit: { giovanile: "Giovanile, senza contratto da professionista", professionista: "Contratto da professionista", prestito: "In prestito", svincolato: "Svincolato", sotto_contratto: "Sotto contratto, tipo non precisato", non_trovata: "Situazione non trovata" },
  costs: { 1: "basso", 2: "medio", 3: "alto" },
  trends: { in_crescita: "In crescita", stabile: "Stabile", in_calo: "In calo", fermo: "Fermo, pochi minuti", non_valutabile: "Non valutabile" },
  official: "ufficiale", types: { club: "club", federazione: "federazione", lega: "lega", stampa: "stampa", database: "database statistico", enciclopedia: "enciclopedia", altro: "sito sportivo" },
  added: "Nel catalogo dal {d}", verified: "Dati verificati il {d}", reviewed: "Seconda revisione il {d}", notReviewed: "Seconda revisione in corso",
  u19: "Finestra Under 19", u19Left: "{m} mesi al 19° compleanno", u19One: "1 mese al 19° compleanno", u19Soon: "Compie 19 anni a giorni", u19Gone: "Non più Under 19", b16: "16 anni", b19: "19 anni",
  twins: "Gemelli di gioco", twinsNote: "Stesso ruolo e stessi punti forti, contando solo le abilità con una prova. Il livello può essere diverso.", twVery: "molto simile", twSim: "simile", twPart: "in parte simile", twBoth: "In comune", twWeak: "Da migliorare per entrambi", twFew: "Ancora poche prove sul suo modo di giocare per indicare un gemello affidabile.", twNone: "Per ora nessun giocatore gli somiglia abbastanza.",
  levels: { 1: "Prima divisione", 2: "Seconda divisione", 3: "Categorie inferiori", 4: "Giovanili" },
  cmpTitle: "Confronto", cmpEmpty: "Ancora niente da confrontare: usa «Confronta» su due o tre giocatori.", cmpLead: "Fino a tre giocatori affiancati: scegli se confrontare le abilità di oggi o la prospettiva.",
  rClub: "Club", rLeague: "Campionato", rNat: "Nazionalità", rAge: "Età", rCon: "Contratto", rCost: "Costo stimato", rTrend: "Andamento", rSrc: "Fonti", rBest: "Abilità migliori",
  listTitle: "La mia lista", listLead: "I giocatori che segui, con le tue note. Restano solo in questo browser.", listEmpty: "La lista è vuota: usa «Segui» su un giocatore.", notes: "Le tue note", copyList: "Copia la lista", listCopied: "Lista copiata", remove: "Togli", open: "Apri la scheda",
  live: { car: "Leggo il database…", db: "Dati letti adesso dal database ({t}).", copia: "Dati aggiornati al {t}.", refresh: "Aggiorna dal database" },
  err: { needs_reauth: "Supabase va ricollegato da claude.ai, Impostazioni, Connettori.", server_not_connected: "Supabase non risulta collegato al tuo account claude.ai.", selection_required: "Hai più connettori Supabase: scegli quello di Prospekt.", consent: "Serve il tuo permesso per leggere il database: tocca «Aggiorna dal database» e accetta.", rate_limited: "Troppe richieste: riprova tra un minuto.", other: "Non sono riuscito a leggere il database ({c})." },
  dnaT: "DNA di gioco", dnaOf: "DNA di gioco di {n}", dnaHint: "Ogni spicchio è un'abilità, su 20: pieno oggi, bordo tratteggiato la prospettiva. Gli spicchi più chiari sono stimati, senza una prova diretta. Al centro la media, oggi e in prospettiva.",
  zone: "Zona di campo: {r}", radarT: "Sovrapposizione DNA", h2hT: "Abilità per abilità", modeNow: "Oggi", modePro: "Prospettiva", modes: "Cosa confrontare",
  wins: "vince {w} abilità su {n}", ties: "{n} abilità in parità.", mixed: "Portiere e giocatori di movimento: confronto sulle abilità in comune.",
  vLead: "Oggi è avanti {a}: {x} contro {y} su 100.", vSame: "Oggi sono allo stesso livello: {x} su 100.", vPot: "Il potenziale più alto è di {a}: {x}.", vPotSame: "Il potenziale è lo stesso: {x}.", vGrow: "Il margine di crescita più ampio è di {a}: {x} punti tra livello attuale e potenziale.",
  cmpOne: "Aggiungi un secondo giocatore con «Confronta» per vedere radar e testa a testa.", tableT: "Dati a confronto", tableNote: "In verde il valore migliore di ogni riga.",
  notFound: "Scheda non trovata."
},
en: {
  players: "Players", method: "How we work", access: "Access", compare: "Compare", list: "My list", demo: "Demo",
  search: "Search name, club, league or country", all: "All", itaue: "Italian and EU", ita: "Italian", ue: "EU", extra: "Non-EU",
  gk: "Goalkeepers", def: "Defenders", mid: "Midfielders", att: "Forwards", role: "Role", age: "Age", level: "Plays in", trend: "Form", cost: "Estimated cost", sort: "Sort by",
  allLevels: "All levels", ages: "All", years: "{n} years old", allCosts: "All", toCheck: "To be checked", notYet: "Not updated yet",
  sName: "Name", sPot: "Highest potential", sNow: "Highest current level", sYoung: "Youngest first", sNew: "Recently added", sCost: "Lowest cost",
  nOf: "{n} of {t} players", nAll: "{n} players", none: "No player matches these filters.", reset: "Reset filters",
  now: "Current level", pot: "Potential", potS: "Pot.", nowS: "Now", follow: "Follow", following: "Following", cmpAdd: "Compare", cmpIn: "Comparing",
  close: "Close", back: "Back to players", copyLink: "Copy link", copied: "Link copied", copyFail: "Copy this link:",
  whyHere: "Why he's here", rating: "Rating", from: { rendimento: "Updated with recent form", scheda: "Profile rating", ai: "AI estimate from the profile texts" },
  fasce: { A: "Serie A potential", B: "Serie B potential", C: "Serie C potential", Z: "Potential below Serie C" }, fasciaS: "It is the highest point we see today, not a promise.", fasciaH: "How we know",
  fasciaT: "We looked at the current level of the players in the catalogue who already play, with at least 10 league appearances in 2026-27. The middle value is 84 for those in Serie A, 58 in Serie B and 50 in Serie C. For Serie B and C that value is the threshold. For Serie A we chose it ourselves: 76, halfway between the lowest level (68) and the middle value (84) of the three players who play there. We count together the leagues at the same tier in Italy, England, Spain, Germany and France. The band is the highest one the potential reaches, with the same rule for everyone. The comparison rests on 9 players and the potential is an estimate, so the band is a guide. Measured on 26 December 2026.",
  proofsT: "Where the scores come from", scaleNote: "Out of 100. Prospekt estimates, not predictions.", before: "was {n}", source: "Source", sources: "Sources and checks",
  abil: "Abilities", abilHint: "Tap an ability to see the evidence behind its score. Solid bar: now. Light bar: projection, out of 20.",
  noEv: "No direct evidence: estimated from his overall level.", evFrom: { stile: "style", descrizione: "profile", momento: "current form", punto_forza: "strength", da_migliorare: "to improve", statistica: "number" },
  groups: { TEC: "Technique", TAT: "Tactics", FIS: "Physical", MEN: "Mentality" },
  nowWhat: "Right now", who: "Who he is", style: "How he plays", strengths: "Strengths", improve: "To improve", keyNums: "Key numbers", seasons: "Season by season", seasonsSrc: "Under each competition is the page the numbers come from. Official sources are in green.",
  hS: "Season", hC: "Competition", hA: "Apps", hSt: "Starts", hM: "Min", hG: "Goals", hAs: "Assists",
  contract: "Contract and cost", noContract: "Contract not checked yet.", until: "until {y}", ownedBy: "owned by {c}", costL: "Estimated cost: {c}", checked: "Checked on {d}", ownUntil: "contract until {y}", watch: "Under observation", watchNote: "We follow him for what he has done so far. He doesn't meet one of our eight entry criteria yet.", howCost: "How we estimate the cost", howCostT: "High: contract to 2029 or beyond with a top-division club, already a regular in one of Europe's big leagues, already capped by a senior national team in the world's top 50, a transfer or bid of at least one million reported by the press, or already promised to another club. Low: contract ending by 2027, a youth agreement, or no professional contract found for a player who is not yet in a professional first team. Medium: everyone else. This is an estimate for a transfer: loans are a separate matter.", indic: "Indicative, not confirmed by an official source", indicS: "indicative", scadInd: "Indicative expiry, not confirmed by an official source", scadIndS: "indicative expiry",
  sit: { giovanile: "Youth player, no professional contract", professionista: "Professional contract", prestito: "On loan", svincolato: "Free agent", sotto_contratto: "Under contract, type not specified", non_trovata: "Status not found" },
  costs: { 1: "low", 2: "medium", 3: "high" },
  trends: { in_crescita: "Rising", stabile: "Steady", in_calo: "Dipping", fermo: "Few minutes lately", non_valutabile: "Not assessable" },
  official: "official", types: { club: "club", federazione: "federation", lega: "league", stampa: "press", database: "stats database", enciclopedia: "encyclopedia", altro: "sports site" },
  added: "In the catalogue since {d}", verified: "Data verified on {d}", reviewed: "Second review on {d}", notReviewed: "Second review under way",
  u19: "Under-19 window", u19Left: "{m} months to his 19th birthday", u19One: "1 month to his 19th birthday", u19Soon: "Turns 19 within days", u19Gone: "No longer under 19", b16: "16", b19: "19",
  twins: "Game twins", twinsNote: "Same role and same strengths, counting only abilities backed by evidence. Their level may differ.", twVery: "very similar", twSim: "similar", twPart: "partly similar", twBoth: "In common", twWeak: "Both need to improve", twFew: "Not enough evidence yet on how he plays to name a reliable twin.", twNone: "No player is similar enough for now.",
  levels: { 1: "Top division", 2: "Second division", 3: "Lower divisions", 4: "Youth football" },
  cmpTitle: "Compare", cmpEmpty: "Nothing to compare yet: use “Compare” on two or three players.", cmpLead: "Up to three players side by side: choose whether to compare today's abilities or the projection.",
  rClub: "Club", rLeague: "League", rNat: "Nationality", rAge: "Age", rCon: "Contract", rCost: "Estimated cost", rTrend: "Form", rSrc: "Sources", rBest: "Best abilities",
  listTitle: "My list", listLead: "The players you follow, with your notes. They stay in this browser only.", listEmpty: "Your list is empty: use “Follow” on a player.", notes: "Your notes", copyList: "Copy the list", listCopied: "List copied", remove: "Remove", open: "Open profile",
  live: { car: "Reading the database…", db: "Data read from the database just now ({t}).", copia: "Data updated on {t}.", refresh: "Refresh from the database" },
  err: { needs_reauth: "Reconnect Supabase in claude.ai Settings, Connectors.", server_not_connected: "Supabase isn't connected to your claude.ai account.", selection_required: "You have several Supabase connectors: pick the Prospekt one.", consent: "Reading the database needs your permission: tap “Refresh from the database” and allow it.", rate_limited: "Too many requests: try again in a minute.", other: "Couldn't read the database ({c})." },
  dnaT: "Game DNA", dnaOf: "{n}'s game DNA", dnaHint: "Each wedge is one ability, out of 20: solid for now, dashed outline for the projection. Faded wedges are estimated, with no direct evidence. The centre shows the average, now and projected.",
  zone: "Pitch zone: {r}", radarT: "DNA overlap", h2hT: "Ability by ability", modeNow: "Now", modePro: "Projection", modes: "What to compare",
  wins: "wins {w} of {n} abilities", ties: "{n} abilities level.", mixed: "Goalkeeper and outfield players: compared on the abilities they share.",
  vLead: "Right now {a} is ahead: {x} to {y} out of 100.", vSame: "Right now they are level: {x} out of 100.", vPot: "{a} has the highest potential: {x}.", vPotSame: "Their potential is the same: {x}.", vGrow: "{a} has the most room to grow: {x} points between current level and potential.",
  cmpOne: "Add a second player with “Compare” to see the radar and the head to head.", tableT: "Side by side", tableNote: "The best value in each row is in green.",
  notFound: "Profile not found."
}};
const PAESI_EN = { Albania: "Albania", Argentina: "Argentina", Australia: "Australia", Belgio: "Belgium", Brasile: "Brazil", Canada: "Canada", Cile: "Chile", Cina: "China", Colombia: "Colombia", "Corea del Sud": "South Korea", Croazia: "Croatia", Danimarca: "Denmark", Ecuador: "Ecuador", Egitto: "Egypt", Figi: "Fiji", Francia: "France", Germania: "Germany", Giamaica: "Jamaica", Giappone: "Japan", Honduras: "Honduras", Indonesia: "Indonesia", Inghilterra: "England", Islanda: "Iceland", Italia: "Italy", Kazakistan: "Kazakhstan", Marocco: "Morocco", Messico: "Mexico", Mozambico: "Mozambique", "Nuova Zelanda": "New Zealand", "Paesi Bassi": "Netherlands", Panama: "Panama", "Peru'": "Peru", Polonia: "Poland", Portogallo: "Portugal", Senegal: "Senegal", Serbia: "Serbia", Spagna: "Spain", "Stati Uniti": "United States", Svezia: "Sweden", Tagikistan: "Tajikistan", Tanzania: "Tanzania", Thailandia: "Thailand", Turchia: "Turkey", Ucraina: "Ukraine", Uruguay: "Uruguay", Uzbekistan: "Uzbekistan", Vietnam: "Vietnam", Svizzera: "Switzerland", Austria: "Austria", Grecia: "Greece", Irlanda: "Ireland", Norvegia: "Norway", Romania: "Romania", Ungheria: "Hungary", Slovenia: "Slovenia", Slovacchia: "Slovakia", Finlandia: "Finland", "Repubblica Ceca": "Czech Republic", Scozia: "Scotland", Galles: "Wales", Nigeria: "Nigeria", Ghana: "Ghana", "Costa d'Avorio": "Ivory Coast", Camerun: "Cameroon", Giappone_: "Japan" };
const RUOLI = { Portiere: ["gk", "Goalkeeper"], Difensore: ["def", "Defender"], Terzino: ["def", "Full-back"], Centrocampista: ["mid", "Midfielder"], Trequartista: ["mid", "Attacking midfielder"], Ala: ["att", "Winger"], Esterno: ["att", "Wide player"], Attaccante: ["att", "Forward"] };

/* Prima visita: italiano per chi ha il browser in italiano, inglese per tutti gli altri. Poi vale la scelta fatta con i tasti IT/EN */
const PREF = CFG.lingue.includes("en") && !/^it\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || "it") ? "en" : CFG.lingue[0];
let LANG = CFG.lingue.includes(store.get("pk-lingua", PREF)) ? store.get("pk-lingua", PREF) : PREF;
const tr = (k, v) => { let s = k.split(".").reduce((o, x) => (o == null ? o : o[x]), T[LANG]); if (s == null) s = k.split(".").reduce((o, x) => (o == null ? o : o[x]), T.it) ?? ""; if (v && typeof s === "string") for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(String(b)); return s; };
const loc = () => (LANG === "en" ? "en-GB" : "it-IT");
const parseD = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const day = s => { const d = parseD(s); return d ? d.toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric" }) : ""; };
const when = iso => { const d = new Date(iso); if (isNaN(d)) return ""; try { return d.toLocaleString(loc(), { timeZone: "Europe/Rome", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return d.toLocaleString(loc()); } };
const paese = p => { const n = p.naz === "Peru'" ? "Perù" : p.naz; return LANG === "en" ? (PAESI_EN[p.naz] || n) : n; };
const ruolo = p => (LANG === "en" ? (RUOLI[p.ruolo] || [0, p.ruolo])[1] : p.ruolo);
const gruppoRuolo = p => (RUOLI[p.ruolo] || ["att"])[0];
const passaporto = p => (p.ita ? "ita" : p.ue ? "ue" : "extra");

/* Dati */
let DATA = {}; const LIVE = {};
/* Stato del caricamento, uno per lingua: la copia salvata e i dati dal vivo esistono in italiano e in inglese */
const live = (l = LANG) => (LIVE[l] = LIVE[l] || { fonte: "", copiaDel: "", inCorso: false, quando: "", motivo: null });
const players = () => (DATA[LANG] || DATA.it || []);
const bySlug = slug => players().find(p => p.slug === slug);
function setData(lang, list) {
  const seen = new Set();
  DATA[lang] = (list || []).filter(p => p && p.slug && !seen.has(p.slug) && seen.add(p.slug));
  for (const p of DATA[lang]) p._k = norm([p.nome, p.club, p.club_nota, p.camp, p.naz, PAESI_EN[p.naz], p.ruolo].join(" "));
}

/* Stato */
const VUOTO = { q: "", pass: "", ruolo: "", eta: "", liv: "", and: "", costo: "", ord: "nome" };
const S = Object.assign({}, VUOTO, store.get("pk-filtri-" + CFG.modo, {}));
let FOLLOW = store.get("pk-lista", []); if (!Array.isArray(FOLLOW)) FOLLOW = [];
let NOTES = store.get("pk-note", {}); if (!NOTES || typeof NOTES !== "object") NOTES = {};
let CMP = store.get("pk-confronto", []); if (!Array.isArray(CMP)) CMP = [];
const save = () => { store.set("pk-filtri-" + CFG.modo, S); store.set("pk-lista", FOLLOW); store.set("pk-note", NOTES); store.set("pk-confronto", CMP); };

/* Pezzi di interfaccia */
const brand = (href = "#top", act = "") => `<a class="brand" href="${href}" rel="home"${act ? ` data-act="${act}"` : ""}><img class="pk-m" src="logo.svg" alt="" width="34" height="34"><img class="pk-w" src="wordmark.svg" alt="Prospekt" width="142" height="14"></a>`;
const trendCls = a => ({ in_crescita: "up", in_calo: "down", stabile: "flat", fermo: "stop" }[a] || "");
const trendTxt = a => (a && a !== "non_valutabile" ? `<span class="tr ${trendCls(a)}">${a === "in_crescita" ? "↑ " : a === "in_calo" ? "↓ " : ""}${esc(tr("trends." + a))}</span>` : "");
/* club_nota dice anche seconda squadra e prestito: «Inter (Under 23)», «Crystal Palace (prestito dall'Atalanta)» */
const sigUE = () => (LANG === "en" ? "EU" : "UE");
const clubT = p => p.club_nota || p.club || "";
const meta = p => [p.eta != null ? tr("years", { n: p.eta }) : "", esc(ruolo(p)), esc(clubT(p))].filter(Boolean).join(", ");

/* Grafici del primo Prospekt: DNA di gioco, radar, ritratto disegnato, zona di campo */
const GC = { TEC: "#5CC8FF", TAT: "#B9A7FF", FIS: "#FFB45C", MEN: "#6EE7A8" }, GORD = ["TEC", "TAT", "FIS", "MEN"];
const P_COL = ["#5CC8FF", "#FF7AB6", "#FFD35C"], P_DASH = ["", "7 4", "2 4"], PAD = 44;
const f1 = x => (Math.round(x * 10) / 10).toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const avg = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const abilOf = p => (Array.isArray(p && p.abil) ? p.abil : []).filter(a => Array.isArray(a) && GC[a[1]]).map((a, i) => [a, i]).sort((x, y) => GORD.indexOf(x[0][1]) - GORD.indexOf(y[0][1]) || x[1] - y[1]).map(x => x[0]);
const media = (p, g) => { const A = abilOf(p).filter(a => !g || a[1] === g); return A.length ? [avg(A.map(a => +a[2] || 0)), avg(A.map(a => +a[3] || 0))] : null; };
function dna(p, size = 380) {
  const A = abilOf(p); if (A.length < 3) return "";
  const n = A.length, c = size / 2, R = c - 44, r0 = R * .27;
  const rad = v => r0 + (R - r0) * Math.max(0, Math.min(20, +v || 0)) / 20, ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const P = (a, r) => `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
  const slice = (i, rv) => { const a0 = ang(i) - Math.PI / n + .035, a1 = ang(i) + Math.PI / n - .035; return `M${P(a0, r0)}L${P(a0, rv)}A${rv.toFixed(1)} ${rv.toFixed(1)} 0 0 1 ${P(a1, rv)}L${P(a1, r0)}A${r0.toFixed(1)} ${r0.toFixed(1)} 0 0 0 ${P(a0, r0)}Z`; };
  let s = "", lab = "";
  A.forEach((a, i) => {
    const col = GC[a[1]];
    s += `<path d="${slice(i, rad(a[3]))}" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-opacity=".75" stroke-dasharray="3 3"/>`;
    s += `<path d="${slice(i, rad(a[2]))}" fill="${col}" fill-opacity="${a[4] ? .9 : .38}"><title>${esc(a[0])}: ${esc(a[2])} → ${esc(a[3])}</title></path>`;
    const am = ang(i), lx = c + (R + 12) * Math.cos(am), ly = c + (R + 12) * Math.sin(am), anc = Math.abs(Math.cos(am)) < .2 ? "middle" : Math.cos(am) > 0 ? "start" : "end";
    lab += `<text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="${anc}" class="dl">${esc(a[0])}</text>`;
  });
  const m = media(p);
  return `<svg class="dna" viewBox="${-PAD} 0 ${size + 2 * PAD} ${size}" role="img" aria-label="${esc(tr("dnaOf", { n: p.nome }))}: ${esc(A.map(a => a[0] + " " + a[2]).join(", "))}">${[5, 10, 15, 20].map(v => `<circle cx="${c}" cy="${c}" r="${rad(v).toFixed(1)}" class="dg"/>`).join("")}${s}${lab}<circle cx="${c}" cy="${c}" r="${(r0 - 3).toFixed(1)}" class="dc"/><text x="${c}" y="${c + 2}" text-anchor="middle" class="dn">${f1(m[0])}</text><text x="${c}" y="${c + 19}" text-anchor="middle" class="dp">→ ${f1(m[1])}</text></svg>`;
}
function legend(p) { return `<ul class="leg">${GORD.map(g => { const m = media(p, g); return m ? `<li style="--gc:${GC[g]}"><i></i>${esc(tr("groups." + g))} <b>${f1(m[0])}</b> → ${f1(m[1])}</li>` : ""; }).join("")}</ul>`; }
function heroDna(p) { if (!p || abilOf(p).length < 3) return ""; return `${dna(p)}<figcaption>${legend(p)}<button type="button" class="link" data-act="apri" data-slug="${esc(p.slug)}">${esc(tr("dnaOf", { n: p.nome }))}</button></figcaption>`; }
function radar(L, keys, labels, mode, size = 380) {
  const n = keys.length, c = size / 2, R = c - 48, ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const P = (i, v) => { const r = R * Math.max(0, Math.min(20, +v || 0)) / 20; return `${(c + r * Math.cos(ang(i))).toFixed(1)},${(c + r * Math.sin(ang(i))).toFixed(1)}`; };
  const g = [5, 10, 15, 20].map(v => `<polygon points="${keys.map((k, i) => P(i, v)).join(" ")}" class="rg"/>`).join("") + keys.map((k, i) => { const [x, y] = P(i, 20).split(","); return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" class="rs"/>`; }).join("");
  const polys = L.map((p, j) => { const V = new Map(abilOf(p).map(a => [a[5], mode === "pro" ? a[3] : a[2]])); return `<polygon points="${keys.map((k, i) => P(i, V.get(k) || 0)).join(" ")}" fill="${P_COL[j]}" fill-opacity=".16" stroke="${P_COL[j]}" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="${P_DASH[j]}"/>`; }).join("");
  const lab = keys.map((k, i) => { const a = ang(i), x = c + (R + 14) * Math.cos(a), y = c + (R + 14) * Math.sin(a), anc = Math.abs(Math.cos(a)) < .2 ? "middle" : Math.cos(a) > 0 ? "start" : "end"; return `<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="${anc}" class="dl">${esc(labels[k] || k)}</text>`; }).join("");
  return `<svg class="dna radar" viewBox="${-PAD} 0 ${size + 2 * PAD} ${size}" role="img" aria-label="${esc(tr("radarT"))}: ${esc(L.map(p => p.nome).join(", "))}">${g}${polys}${lab}</svg>`;
}
const KIT = [["#0E3B2E", "#C9F27B"], ["#13294B", "#F2C14E"], ["#5B1A2B", "#F4E9DC"], ["#1F2937", "#5CC8FF"], ["#3A1F5C", "#FFB45C"], ["#0B4F6C", "#F2F2EC"], ["#6B1F1F", "#F2D16B"], ["#22333B", "#9AE6B4"]];
let AVN = 0;
function hashS(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function avatar(p, size) {
  const [a, b] = KIT[hashS(p.club || p.nome) % KIT.length], ini = String(p.nome || "").split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase(), id = "pkav" + (++AVN);
  return `<svg class="av av-${size}" viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#050B08"/></linearGradient></defs><rect width="120" height="140" rx="16" fill="url(#${id})"/><g fill="none" stroke="${b}" stroke-opacity=".16"><circle cx="60" cy="140" r="52"/><path d="M0 100H120M60 0V30"/></g><circle cx="60" cy="52" r="21" fill="${b}"/><path d="M16 140c3-30 20-46 44-46s41 16 44 46z" fill="${b}"/><text x="60" y="129" text-anchor="middle" font-size="21" font-weight="700" fill="${a}" font-family="Inter,system-ui,sans-serif">${esc(ini)}</text></svg>`;
}
const ZONES = { gk: [[3, 23, 11, 18]], def: [[17, 13, 16, 38]], fb: [[17, 3, 22, 13], [17, 48, 22, 13]], mid: [[37, 15, 26, 34]], am: [[58, 20, 17, 24]], wing: [[62, 3, 27, 13], [62, 48, 27, 13]], wide: [[40, 3, 42, 13], [40, 48, 42, 13]], fw: [[76, 20, 17, 24]] };
const ZONA = { Portiere: "gk", Difensore: "def", Terzino: "fb", Centrocampista: "mid", Trequartista: "am", Ala: "wing", Esterno: "wide", Attaccante: "fw" };
function pitch(p, size) {
  const z = (ZONES[ZONA[p.ruolo]] || ZONES.fw).map(([x, y, w, h]) => `<rect class="zone" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`).join("");
  return `<svg class="pitch ${size}" viewBox="0 0 100 64" role="img" aria-label="${esc(tr("zone", { r: ruolo(p) }))}"><rect class="turf" x="1" y="1" width="98" height="62" rx="3"/><g class="lines"><rect x="1" y="1" width="98" height="62" rx="3"/><line x1="50" y1="1" x2="50" y2="63"/><circle cx="50" cy="32" r="8"/><rect x="1" y="16" width="15" height="32"/><rect x="84" y="16" width="15" height="32"/><rect x="1" y="25" width="5" height="14"/><rect x="94" y="25" width="5" height="14"/></g>${z}<path class="dir" d="M88 4 l6 3 -6 3z"/></svg>`;
}
/* Fascia del potenziale. B e C: valore di mezzo del livello di chi gioca già (10+ presenze) nei campionati di 2ª e 3ª fascia dei cinque grandi paesi, 26 dic 2026. A: soglia 76 decisa da Renato il 30 dic 2026 (il valore di mezzo è 84, il più basso 68) */
const FASCE = [["A", 76], ["B", 58], ["C", 50], ["Z", -1]];
function fascia(p) { return p.pa == null ? "" : tr("fasce." + FASCE.find(f => +p.pa >= f[1])[0]); }
function miniScale(p) { const ca = Math.max(0, Math.min(100, +p.ca || 0)), pa = Math.max(ca, Math.min(100, +p.pa || 0)); return `<div class="scale mini" aria-hidden="true"><div class="bar"><i class="gap" style="inset-inline-start:${ca}%;inline-size:${pa - ca}%"></i><i class="now" style="inline-size:${ca}%"></i><i class="pot" style="inset-inline-start:${pa}%"></i></div></div>`; }

function card(p, big, mini) {
  const f = FOLLOW.includes(p.slug), c = CMP.includes(p.slug);
  return `<article class="pc${big ? " big" : ""}${mini ? " mini" : ""}" data-slug="${esc(p.slug)}">
<button class="open" type="button" data-act="apri" data-slug="${esc(p.slug)}"><span class="sr">${esc(tr("open"))}: ${esc(p.nome)}</span></button>
<div class="pc-h">${avatar(p, big ? "md" : "sm")}<div><h3 class="nm">${esc(p.nome)}</h3><p class="mt">${meta(p)}</p></div></div>
<p class="club">${esc(paese(p))}${p.ue && !p.ita ? ", " + sigUE() : ""}${p.liv ? `<span>${esc(tr("levels." + p.liv))}</span>` : ""}</p>
${p.perche && (!mini || big) ? `<p class="why">${esc(p.perche)}</p>` : ""}
<p class="nums">${p.ca != null ? `<span><b>${esc(p.ca)}</b> ${esc(tr("nowS"))}</span>` : ""}${p.pa != null ? `<span><b>${esc(p.pa)}</b> ${esc(tr("potS"))}</span>` : ""}${p.val ? trendTxt(p.val.andamento) : ""}</p>
${p.ca != null && p.pa != null ? miniScale(p) : ""}
${p.pa != null ? `<p class="fas">${esc(fascia(p))}</p>` : ""}
${mini ? "" : `<p class="tools"><button type="button" data-act="segui" data-slug="${esc(p.slug)}" aria-pressed="${f}">${esc(tr(f ? "following" : "follow"))}</button><button type="button" data-act="confronta" data-slug="${esc(p.slug)}" aria-pressed="${c}">${esc(tr(c ? "cmpIn" : "cmpAdd"))}</button></p>`}
</article>`;
}

function scale(p, extra = "") {
  const v = p.val || {}, ca = Math.max(0, Math.min(100, +p.ca || 0)), pa = Math.max(ca, Math.min(100, +p.pa || 0));
  return `<div class="scale">
<div class="bar"><i class="gap" style="inset-inline-start:${ca}%;inline-size:${pa - ca}%"></i><i class="now" style="inline-size:${ca}%"></i>${v.ca_prima != null && v.ca_prima !== p.ca ? `<i class="was" style="inset-inline-start:${Math.max(0, Math.min(100, +v.ca_prima))}%" title="${esc(tr("before", { n: v.ca_prima }))}"></i>` : ""}<i class="pot" style="inset-inline-start:${pa}%"></i></div>
<p class="sl"><span><b>${esc(p.ca)}</b> ${esc(tr("now").toLowerCase())}${v.ca_prima != null && v.ca_prima !== p.ca ? ` (${esc(tr("before", { n: v.ca_prima }))})` : ""}</span><span><b>${esc(p.pa)}</b> ${esc(tr("pot").toLowerCase())}${v.pa_prima != null && v.pa_prima !== p.pa ? ` (${esc(tr("before", { n: v.pa_prima }))})` : ""}</span></p>${extra}</div>`;
}

function abilities(p, open) {
  if (!Array.isArray(p.abil) || !p.abil.length) return "";
  const prove = Array.isArray(p.prove) ? p.prove : [];
  const pct = x => Math.max(0, Math.min(100, (+x || 0) / 20 * 100)).toFixed(1);
  return `<div class="abil">${["TEC", "TAT", "FIS", "MEN"].map(g => {
    const rows = p.abil.filter(a => Array.isArray(a) && a[1] === g);
    if (!rows.length) return "";
    return `<div class="ag" data-g="${g}"><h3>${esc(tr("groups." + g))}</h3>${rows.map(a => {
      const ev = prove.filter(e => Array.isArray(e) && e[2] && typeof e[2] === "object" && e[2][a[5]] != null);
      const isOpen = open === a[5];
      return `<div class="ab${a[4] ? "" : " est"}"><button type="button" data-act="prova" data-k="${esc(a[5])}" aria-expanded="${isOpen}"><span>${esc(a[0])}</span><span class="ln"><i class="p" style="inline-size:${pct(a[3])}%"></i><i class="o" style="inline-size:${pct(a[2])}%"></i></span><span class="v">${esc(a[2])} <small>→ ${esc(a[3])}</small></span></button>
<ul class="ev"${isOpen ? "" : " hidden"}>${ev.length ? ev.map(e => { const w = +e[2][a[5]]; return `<li><b class="${w < 0 ? "neg" : ""}">${w > 0 ? "+" : ""}${esc(w)}</b><span>${esc(e[1])}</span><span class="src">${esc(tr("evFrom." + e[0]) || e[0])}</span></li>`; }).join("") : `<li class="none"><b>–</b><span>${esc(tr("noEv"))}</span></li>`}</ul></div>`;
    }).join("")}</div>`;
  }).join("")}</div>`;
}

/* Da dove nascono i voti: le prove tutte insieme, senza dover toccare ogni abilità */
function proofs(p) {
  const nm = new Map((p.abil || []).map(a => [a[5], a])), L = (Array.isArray(p.prove) ? p.prove : []).filter(e => Array.isArray(e) && e[1] && e[2] && typeof e[2] === "object");
  if (!L.length || !nm.size) return "";
  return `<div class="proofs"><h3>${esc(tr("proofsT"))}</h3><ul>${L.map(e => `<li><span>${esc(e[1])}</span><span class="to">${Object.entries(e[2]).filter(([k, w]) => nm.has(k) && +w).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).map(([k, w]) => `<b class="${+w < 0 ? "neg" : ""}" data-g="${esc(nm.get(k)[1])}">${esc(nm.get(k)[0])} ${+w > 0 ? "+" : ""}${esc(w)}</b>`).join("")}</span></li>`).join("")}</ul></div>`;
}

/* Contratto in una riga: nei prestiti la scadenza è quella del contratto con il club proprietario */
function conTxt(c, bold) {
  const b = s => bold ? `<b>${esc(s)}</b>` : esc(s), s = b(tr("sit." + c.situazione) || c.situazione);
  if (c.situazione === "prestito") return s + (c.proprietario ? `, ${esc(tr("ownedBy", { c: c.proprietario }))}` : "") + (c.scadenza ? ` (${esc(tr("ownUntil", { y: c.scadenza }))})` : "");
  return s + (c.scadenza ? `, ${esc(tr("until", { y: c.scadenza }))}` : "");
}
function contractBlock(p) {
  const c = p.contratto;
  if (!c) return `<p class="mute">${esc(tr("noContract"))}</p>`;
  return `<p>${conTxt(c, true)}</p>
${c.nota ? `<p>${esc(c.nota)}</p>` : ""}
${c.fascia ? `<p><b>${esc(tr("costL", { c: tr("costs." + c.fascia) }))}.</b>${c.fascia_perche ? ` ${esc(c.fascia_perche)}` : ""}</p>
<details class="how"><summary>${esc(tr("howCost"))}</summary><p>${esc(tr("howCostT"))}</p></details>` : ""}
<p class="mute small">${https(c.fonte) ? `${esc(tr("source"))}: <a href="${esc(c.fonte)}" target="_blank" rel="noopener">${esc(host(c.fonte))}</a>. ` : ""}${c.indicativo ? esc(tr("indic")) + ". " : c.scad_ind ? esc(tr("scadInd")) + ". " : ""}${c.controllato ? esc(tr("checked", { d: day(c.controllato) })) + "." : ""}</p>`;
}

function u19(p) {
  const q = /^(\d{4})-(\d{2})/.exec(p.nb || ""); if (!q) return "";
  const nb = new Date(+q[1], +q[2] - 1, 15); // solo mese e anno: il giorno di nascita non esce mai
  const a = new Date(nb.getFullYear() + 16, nb.getMonth(), nb.getDate()), b = new Date(nb.getFullYear() + 19, nb.getMonth(), nb.getDate()), now = new Date();
  const k = Math.max(0, Math.min(1, (now - a) / (b - a))), m = Math.max(0, Math.round((b - now) / (30.44 * 864e5)));
  return `<div class="blk win"><h3>${esc(tr("u19"))}</h3><div class="bar"><i style="inline-size:${(k * 100).toFixed(1)}%"></i></div><p class="ax"><span>${esc(tr("b16"))}</span><span>${esc(now >= b ? tr("u19Gone") : m === 0 ? tr("u19Soon") : m === 1 ? tr("u19One") : tr("u19Left", { m }))}</span><span>${esc(tr("b19"))}</span></p></div>`;
}

/* Gemelli di gioco: stesso ruolo e stessi punti forti, contando solo le abilità con una prova */
const RUOLO_G = {};
[["POR", "Portiere moderno|Portiere di reattività|Portiere d'area|Sweeper-keeper|Shot-stopper|Box commander"],
 ["DC", "Difensore costruttore|Difensore di marcatura|Difensore di copertura|Ball-playing centre-back|Stopper|Covering defender"],
 ["TER", "Terzino di spinta|Terzino di contenimento|Terzino che entra nel campo|Attacking full-back|Defensive full-back|Inverted full-back"],
 ["CC", "Regista|Mezzala box-to-box|Mediano incontrista|Mezzala di qualità|Deep-lying playmaker|Box-to-box midfielder|Ball-winning midfielder|Creative midfielder"],
 ["TQ", "Trequartista rifinitore|Trequartista d'inserimento|Playmaking number 10|Shadow striker"],
 ["EST", "Ala dribblatrice|Ala a piede invertito|Esterno di profondità|Dribbling winger|Inside forward|Wide runner"],
 ["ATT", "Centravanti d'area|Punta di manovra|Attaccante di profondità|Attaccante completo|Penalty-box striker|Target forward|Runner in behind|Complete forward"]
].forEach(([g, s]) => s.split("|").forEach(x => { RUOLO_G[x] = g; }));
const MENT = { per: 1, dec: 1, cnt: 1, det: 1 };
function pushes(p) {
  const s = {};
  for (const e of p.prove || []) for (const [k, v] of Object.entries((e && e[2]) || {})) s[k] = (s[k] || 0) + (+v || 0);
  for (const k of Object.keys(s)) { s[k] = Math.max(-5, Math.min(5, s[k])); if (!s[k]) delete s[k]; }
  return s;
}
const playN = s => Object.keys(s).filter(k => !MENT[k]).length;
function twinList(p, all) {
  const g = RUOLO_G[p.arch], a = pushes(p);
  if (!g || Object.keys(a).length < 3 || playN(a) < 2) return { list: [], why: "few" };
  const peers = all.filter(q => RUOLO_G[q.arch] === g).map(q => [q, pushes(q)]), cnt = {};
  for (const [, s] of peers) for (const k in s) cnt[k] = (cnt[k] || 0) + 1;
  const w = k => (MENT[k] ? 0.5 : 1) * Math.log(1 + peers.length / (cnt[k] || 1));
  const out = [];
  for (const [q, b] of peers) {
    if (q.slug === p.slug || Object.keys(b).length < 3) continue;
    let num = 0, den = 0; const com = [];
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k] || 0, y = b[k] || 0, ax = Math.abs(x), ay = Math.abs(y);
      if (x * y > 0) { num += w(k) * Math.min(ax, ay); com.push([k, w(k) * Math.min(ax, ay), x > 0]); }
      den += w(k) * (x * y >= 0 ? Math.max(ax, ay) : ax + ay);
    }
    const s = den ? num / den : 0, pl = com.filter(c => !MENT[c[0]]), play = pl.length;
    /* due sole abilità in comune valgono se almeno una distingue davvero nel ruolo (non basta «segna gol» tra gli attaccanti) */
    if (s >= 0.3 && (play >= 3 || (play === 2 && pl.some(c => cnt[c[0]] <= peers.length / 2)))) out.push({ q, s, com: com.sort((c, d) => d[1] - c[1]), lab: s >= 0.55 && play >= 3 ? "twVery" : s >= 0.42 ? "twSim" : "twPart" });
  }
  out.sort((x, y) => y.s - x.s);
  const own = Object.keys(a).filter(k => !MENT[k]);
  const thin = own.length < 3 && !own.some(k => cnt[k] <= peers.length / 2);
  return { list: out.slice(0, 3), why: out.length ? "" : thin ? "few" : "none" };
}
function twins(p) {
  const all = players(); if (all.length < 20 || !(p.abil || []).length) return ""; /* con pochi giocatori il confronto non dice nulla */
  const { list, why } = twinList(p, all), nm = Object.fromEntries(p.abil.map(a => [a[5], a[0]]));
  const names = (x, up) => x.com.filter(c => c[2] === up).slice(0, 4).map(c => esc(nm[c[0]] || c[0])).join(", ");
  const line = (k, s) => s ? `<span class="k" style="flex-basis:100%">${esc(tr(k))}: ${s}</span>` : "";
  return `<div class="blk"><h2>${esc(tr("twins"))}</h2>${list.length ? `<p class="mute">${esc(tr("twinsNote"))}</p><ul class="srcs">${list.map(x => `<li><a href="#${esc(x.q.slug)}">${esc(x.q.nome)}</a><span class="k">${esc(ruolo(x.q))}, ${esc(x.q.club)}, ${esc(tr(x.lab))}</span>${line("twBoth", names(x, true))}${line("twWeak", names(x, false))}</li>`).join("")}</ul>` : `<p class="mute">${esc(tr(why === "few" ? "twFew" : "twNone"))}</p>`}</div>`;
}

function profile(p) {
  const v = p.val || {}, f = FOLLOW.includes(p.slug), c = CMP.includes(p.slug);
  const off = x => ["club", "federazione", "lega"].includes(x.tipo);
  const fonti = (p.fonti || []).filter(x => https(x.url));
  const list = (a, cls) => Array.isArray(a) && a.length ? `<ul class="dots${cls ? " " + cls : ""}">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const blk = (h, body) => body ? `<section class="blk"><h2>${esc(h)}</h2>${body}</section>` : "";
  /* le colonne senza nemmeno un numero non si mostrano: sul telefono così gol e assist restano in vista */
  const sc = (p.stagioni || []).length ? [["hA", "pres"], ["hSt", "tit"], ["hM", "min"], ["hG", "gol"], ["hAs", "ass"]].filter(c => p.stagioni.some(s => s[c[1]] != null)) : [];
  const st = Array.isArray(p.stagioni) && p.stagioni.length ? `<div class="scroll"><table class="seas"><thead><tr><th>${esc(tr("hS"))}</th><th>${esc(tr("hC"))}</th>${sc.map(c => `<th class="n">${esc(tr(c[0]))}</th>`).join("")}</tr></thead><tbody>${p.stagioni.map(s => `<tr><td>${esc(s.s)}</td><td>${esc(s.comp)}${https(s.f) ? `<a class="rf${off({ tipo: s.ft }) ? " off" : ""}" href="${esc(s.f)}" target="_blank" rel="noopener" title="${esc(tr("source"))}">${esc(host(s.f))}</a>` : ""}</td>${sc.map(c => `<td class="n">${esc(s[c[1]] ?? "–")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${p.stagioni.some(s => https(s.f)) ? `<p class="mute small rf-n">${esc(tr("seasonsSrc"))}</p>` : ""}` : "";
  const kv = Array.isArray(p.chiave) && p.chiave.length ? `<dl class="kv">${p.chiave.map(k => { const long = String(k.v ?? "").length > 6; return `<div${long ? ' class="wide"' : ""}><dt>${esc(k.e)}</dt><dd${long ? ' class="long"' : ""}>${esc(k.v)}</dd></div>`; }).join("")}</dl>` : "";
  return `<article class="prof" data-slug="${esc(p.slug)}">
<header class="prof-h"><div class="prof-id">${avatar(p, "lg")}<div>
<h1>${esc(p.nome)}</h1>
<p class="who">${[p.eta != null ? tr("years", { n: p.eta }) : "", esc(ruolo(p))].filter(Boolean).join(", ")}. ${[esc(clubT(p)), esc(p.camp || "")].filter(Boolean).join(", ")}. ${esc(tr("rNat"))}: ${esc(paese(p))}${p.ue && !p.ita ? ` (${sigUE()})` : ""}</p>
${p.perche ? `<p class="why">${esc(p.perche)}</p>` : ""}
${Array.isArray(p.criteri) && p.criteri.length ? `<ul class="crit">${p.criteri.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : p.perche ? `<ul class="crit"><li class="watch">${esc(tr("watch"))}</li></ul><p class="mute small watch-n">${esc(tr("watchNote"))}</p>` : ""}
</div></div>
<section class="rating lab" aria-label="${esc(tr("rating"))}">
<div class="nums"><div><b>${esc(p.ca ?? "–")}</b><span>${esc(tr("now"))}</span></div><div><b>${esc(p.pa ?? "–")}</b><span>${esc(tr("pot"))}</span></div></div>
${p.ca != null && p.pa != null ? scale(p) : ""}
${p.pa != null ? `<div class="fascia"><p><b>${esc(fascia(p))}</b></p><p class="mute small">${esc(tr("fasciaS"))}</p><details class="how"><summary>${esc(tr("fasciaH"))}</summary><p class="mute small">${esc(tr("fasciaT"))}</p></details></div>` : ""}
<div class="trend">${v.andamento && v.andamento !== "non_valutabile" ? `<p>${trendTxt(v.andamento)}</p>` : ""}${v.nota && v.nota !== p.perche ? `<p>${esc(v.nota)}</p>` : ""}
<p class="mute small">${esc(tr("from." + (v.da || "ai")))}${v.del ? ", " + esc(day(v.del)) : ""}. ${esc(tr("scaleNote"))}${https(v.fonte) ? ` ${esc(tr("source"))}: <a href="${esc(v.fonte)}" target="_blank" rel="noopener">${esc(host(v.fonte))}</a>.` : ""}</p></div>
</section></header>
${abilOf(p).length >= 3 ? `<section class="dna-blk"><div class="lab dna-side"><h2>${esc(tr("dnaT"))}</h2>${dna(p)}${legend(p)}<p class="mute small">${esc(tr("dnaHint"))}</p><div class="zona">${pitch(p, "lg")}<p class="mute small">${esc(tr("zone", { r: ruolo(p) }))}</p></div></div>
<div class="abil-side"><h2>${esc(tr("abil"))}${p.arch ? `: ${esc(p.arch)}` : ""}</h2><p class="mute small">${esc(tr("abilHint"))}</p>${abilities(p)}${proofs(p)}</div></section>` : `<section class="blk"><h2>${esc(tr("abil"))}</h2>${abilities(p)}</section>`}
<div class="cols flow">${blk(tr("nowWhat"), p.momento ? `<p>${esc(p.momento)}</p>` : "")}${blk(tr("who"), p.descr ? `<p>${esc(p.descr)}</p>` : "")}${blk(tr("style"), p.stile ? `<p>${esc(p.stile)}</p>` : "")}${blk(tr("strengths"), list(p.forza))}${blk(tr("improve"), list(p.migliorare, "minus"))}${blk(tr("keyNums"), kv)}</div>
${st ? `<section class="blk"><h2>${esc(tr("seasons"))}</h2>${st}</section>` : ""}
<div class="cols"><section class="blk"><h2>${esc(tr("contract"))}</h2>${contractBlock(p)}</section>
<section class="blk"><h2>${esc(tr("sources"))}</h2><ul class="srcs">${fonti.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titolo || host(x.url))}</a><span class="k${off(x) ? " off" : ""}">${esc(off(x) ? tr("official") : tr("types." + x.tipo) || "")}</span><span class="addr">${esc(addr(x.url))}</span></li>`).join("")}</ul>
<p class="mute small">${[p.aggiunto && tr("added", { d: day(p.aggiunto) }), p.verificato && tr("verified", { d: day(p.verificato) }), p.revisionato ? tr("reviewed", { d: day(p.revisionato) }) : tr("notReviewed")].filter(Boolean).map(esc).join(". ")}.</p></section>
${u19(p)}${twins(p)}</div>
</article>`;
}

/* Finestra sopra la pagina: scheda, confronto, lista */
let SHEET, BODY, LASTFOCUS = null;
function ensureSheet() {
  if (SHEET) return;
  SHEET = document.createElement("dialog"); SHEET.className = "sheet"; SHEET.setAttribute("aria-label", "Prospekt");
  SHEET.innerHTML = `<div class="bar">${brand("#top", "chiudi")}<span class="end"><button type="button" class="link" data-act="copia-link">${esc(tr("copyLink"))}</button><button type="button" class="link" data-act="chiudi">${esc(tr("close"))}</button></span></div><div id="pk-sheet-body"></div>`;
  document.body.appendChild(SHEET); BODY = $("#pk-sheet-body", SHEET);
  SHEET.addEventListener("close", () => { if (/^#./.test(location.hash) && ROUTES()) history.replaceState(null, "", location.pathname + location.search); if (LASTFOCUS && LASTFOCUS.isConnected) LASTFOCUS.focus(); });
}
const ROUTES = () => { const h = decodeURIComponent(location.hash.slice(1)); return h === "confronto" || h === "lista" || !!bySlug(h); };
function show(html) { ensureSheet(); BODY.innerHTML = html; $(".bar .link[data-act=copia-link]", SHEET).hidden = false; if (!SHEET.open) { LASTFOCUS = document.activeElement; try { SHEET.showModal(); } catch (e) { SHEET.setAttribute("open", ""); } } SHEET.scrollTop = 0; const h = $("h1", BODY); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) { if (SHEET && SHEET.open) SHEET.close(); return; }
  if (h === "confronto") return show(compareView());
  if (h === "lista") return show(listView());
  const p = bySlug(h);
  if (p) { window.PK_ULTIMO = p.slug; store.set("pk-ultimo", p.slug); show(profile(p)); if (typeof window.PK_onOpen === "function") window.PK_onOpen(p); }
}

let CMODE = "now";
function compareView() {
  const ps = CMP.map(bySlug).filter(Boolean);
  if (!ps.length) return `<section class="prof"><header><h1>${esc(tr("cmpTitle"))}</h1><p class="mute">${esc(tr("cmpEmpty"))}</p></header></section>`;
  const mode = CMODE, A = ps.filter(p => abilOf(p).length >= 3);
  const order = []; for (const p of A) for (const a of abilOf(p)) if (!order.includes(a[5])) order.push(a[5]);
  let keys = order.filter(k => A.every(p => abilOf(p).some(a => a[5] === k)));
  const mixed = A.length > 1 && keys.length < order.length;
  if (keys.length < 5) keys = order;
  const labels = {}; for (const p of A) for (const a of abilOf(p)) if (!labels[a[5]]) labels[a[5]] = a[0];
  const val = (p, k) => { const a = abilOf(p).find(x => x[5] === k); return a ? +(mode === "pro" ? a[3] : a[2]) : null; };
  const wins = new Map(A.map(p => [p.slug, 0])); let ties = 0;
  const rows = keys.map(k => { const vs = A.map(p => val(p, k)); const mx = Math.max(...vs.map(v => v ?? -1)); const w = vs.filter(v => v === mx).length === 1 ? A[vs.indexOf(mx)] : null; if (w) wins.set(w.slug, wins.get(w.slug) + 1); else ties++; return { k, vs, w }; });
  const col = p => { const j = A.indexOf(p); return j >= 0 ? P_COL[j] : "#8A9A90"; };
  const fighters = ps.map((p, j) => `<div class="ft" style="--pc:${col(p)}">${avatar(p, "md")}<div><h3><a href="#${esc(p.slug)}">${esc(p.nome)}</a></h3><p class="sub">${esc(p.arch || ruolo(p))}, ${esc(clubT(p))}</p><p class="fi">${esc((mode === "pro" ? p.pa : p.ca) ?? "–")}<small>${esc(tr(mode === "pro" ? "pot" : "now"))}</small></p>${A.length > 1 && wins.has(p.slug) ? `<p class="fw">${esc(tr("wins", { w: wins.get(p.slug), n: keys.length }))}</p>` : ""}<button type="button" class="link" data-act="confronta" data-slug="${esc(p.slug)}">${esc(tr("remove"))}</button></div></div>${j < ps.length - 1 ? `<span class="vs" aria-hidden="true">vs</span>` : ""}`).join("");
  let verdict = "";
  const byCa = ps.filter(p => p.ca != null).sort((a, b) => b.ca - a.ca), byPa = ps.filter(p => p.pa != null).sort((a, b) => b.pa - a.pa);
  if (byCa.length >= 2) verdict += `<p>${esc(byCa[0].ca === byCa[1].ca ? tr("vSame", { x: byCa[0].ca }) : tr("vLead", { a: byCa[0].nome, x: byCa[0].ca, y: byCa[1].ca }))}</p>`;
  if (byPa.length >= 2) verdict += `<p>${esc(byPa[0].pa === byPa[1].pa ? tr("vPotSame", { x: byPa[0].pa }) : tr("vPot", { a: byPa[0].nome, x: byPa[0].pa }))}</p>`;
  const byGr = ps.filter(p => p.ca != null && p.pa != null).map(p => [p, p.pa - p.ca]).sort((a, b) => b[1] - a[1]);
  if (byGr.length >= 2 && byGr[0][1] > byGr[1][1]) verdict += `<p>${esc(tr("vGrow", { a: byGr[0][0].nome, x: byGr[0][1] }))}</p>`;
  const bar = (v, c) => `<b style="inline-size:${Math.max(0, Math.min(20, v || 0)) * 5}%;background:${c}"></b>`;
  const h2h = A.length >= 2 ? `<div class="lab h2h"><h2>${esc(tr("h2hT"))}</h2><p class="note">${esc(tr("ties", { n: ties }))}${mixed ? " " + esc(tr("mixed")) : ""}</p>${rows.map(r => `<div class="hr"><span class="hn">${esc(labels[r.k] || r.k)}</span>${A.length === 2 ? `<div class="hb"><span class="hv${r.w === A[0] ? " win" : ""}">${r.vs[0] ?? "–"}</span><i class="l">${bar(r.vs[0], P_COL[0])}</i><i class="r">${bar(r.vs[1], P_COL[1])}</i><span class="hv${r.w === A[1] ? " win" : ""}">${r.vs[1] ?? "–"}</span></div>` : `<div class="hb3">${A.map((p, j) => `<div><i>${bar(r.vs[j], P_COL[j])}</i><span class="hv${r.w === p ? " win" : ""}">${r.vs[j] ?? "–"}</span></div>`).join("")}</div>`}</div>`).join("")}</div>` : "";
  const rad = A.length >= 2 ? `<div class="lab rad"><h2>${esc(tr("radarT"))}</h2>${radar(A, keys, labels, mode)}<ul class="leg">${A.map((p, j) => `<li style="--gc:${P_COL[j]}"><i class="${j ? "d" + j : ""}"></i>${esc(p.nome)}</li>`).join("")}</ul></div>` : "";
  const best = (vals, hi = true) => { const nums = vals.map(Number).filter(x => !isNaN(x)); if (nums.length < 2) return () => false; const b = hi ? Math.max(...nums) : Math.min(...nums); return x => Number(x) === b; };
  const row = (label, cells, isBest) => `<div class="rl">${esc(label)}</div>${cells.map(c => `<div${isBest && isBest(c.raw) ? ' class="best"' : ""}>${c.html}</div>`).join("")}`;
  const ca = best(ps.map(p => p.ca)), pa = best(ps.map(p => p.pa)), age = best(ps.map(p => p.eta), false), cost = best(ps.map(p => p.contratto?.fascia ?? NaN), false), src = best(ps.map(p => (p.fonti || []).length));
  const top3 = p => abilOf(p).slice().sort((a, b) => b[2] - a[2]).slice(0, 3).map(a => `${esc(a[0])} ${esc(a[2])}`).join(", ");
  return `<section class="prof"><header><h1>${esc(tr("cmpTitle"))}</h1><p class="mute">${esc(tr("cmpLead"))}</p>
${A.length >= 2 ? `<div class="modes" role="group" aria-label="${esc(tr("modes"))}">${[["now", "modeNow"], ["pro", "modePro"]].map(([v, k]) => `<button type="button" data-act="cmode" data-v="${v}" aria-pressed="${mode === v}">${esc(tr(k))}</button>`).join("")}</div>` : ""}</header>
<div class="fighters">${fighters}</div>
${verdict ? `<div class="verdict">${verdict}</div>` : ""}
${A.length >= 2 ? `<div class="duel">${rad}${h2h}</div>` : `<p class="mute">${esc(tr("cmpOne"))}</p>`}
<section class="blk"><h2>${esc(tr("tableT"))}</h2><p class="mute small">${esc(tr("tableNote"))}</p><div class="scroll"><div class="cmp" style="--n:${ps.length}">
<div class="rl"></div>${ps.map(p => `<div>${pitch(p, "sm")}<h3><a href="#${esc(p.slug)}">${esc(p.nome)}</a></h3><p class="mute small">${meta(p)}</p></div>`).join("")}
${row(tr("now"), ps.map(p => ({ raw: p.ca, html: `<b>${esc(p.ca ?? "–")}</b>` })), ca)}
${row(tr("pot"), ps.map(p => ({ raw: p.pa, html: `<b>${esc(p.pa ?? "–")}</b>${p.pa != null ? `<br><span class="mute small">${esc(fascia(p))}</span>` : ""}` })), pa)}
${row(tr("rTrend"), ps.map(p => ({ raw: null, html: trendTxt(p.val?.andamento) || "–" })))}
${row(tr("rAge"), ps.map(p => ({ raw: p.eta, html: esc(p.eta ?? "–") })), age)}
${row(tr("rClub"), ps.map(p => ({ raw: null, html: esc(clubT(p) || "–") })))}
${row(tr("rLeague"), ps.map(p => ({ raw: null, html: esc(p.camp || "–") })))}
${row(tr("rNat"), ps.map(p => ({ raw: null, html: esc(paese(p)) + (p.ue && !p.ita ? ` (${sigUE()})` : "") })))}
${row(tr("rCon"), ps.map(p => ({ raw: null, html: p.contratto ? conTxt(p.contratto) + (p.contratto.indicativo ? ` (${esc(tr("indicS"))})` : p.contratto.scad_ind ? ` (${esc(tr("scadIndS"))})` : "") : `<span class="mute">${esc(tr("toCheck"))}</span>` })))}
${row(tr("rCost"), ps.map(p => ({ raw: p.contratto?.fascia ?? NaN, html: p.contratto?.fascia ? esc(tr("costs." + p.contratto.fascia)) : `<span class="mute">${esc(tr("toCheck"))}</span>` })), cost)}
${row(tr("rBest"), ps.map(p => ({ raw: null, html: top3(p) || "–" })))}
${row(tr("rSrc"), ps.map(p => ({ raw: (p.fonti || []).length, html: esc((p.fonti || []).length) })), src)}
</div></div></section></section>`;
}

function listView() {
  const ps = FOLLOW.map(bySlug).filter(Boolean);
  return `<section class="prof"><header><h1>${esc(tr("listTitle"))}</h1><p class="mute">${esc(tr("listLead"))}</p></header>
${ps.length ? `<p><button type="button" class="link" data-act="copia-lista">${esc(tr("copyList"))}</button> <span class="mute small" id="pk-list-msg" role="status"></span></p><ul class="shl">${ps.map(p => `<li><div><h3><a href="#${esc(p.slug)}">${esc(p.nome)}</a></h3><p class="mute small">${meta(p)}</p><p class="small">${esc(tr("nowS"))} <b>${esc(p.ca ?? "–")}</b>, ${esc(tr("potS"))} <b>${esc(p.pa ?? "–")}</b></p></div><label><span class="mute small">${esc(tr("notes"))}</span><textarea data-nota="${esc(p.slug)}" id="nota-${esc(p.slug)}">${esc(NOTES[p.slug] || "")}</textarea></label><button type="button" class="link" data-act="segui" data-slug="${esc(p.slug)}">${esc(tr("remove"))}</button></li>`).join("")}</ul>` : `<p class="mute">${esc(tr("listEmpty"))}</p>`}</section>`;
}

/* Bacheca con filtri */
const ORD = {
  nome: (a, b) => String(a.nome).localeCompare(String(b.nome), "it"),
  pot: (a, b) => (b.pa ?? -1) - (a.pa ?? -1) || (b.ca ?? -1) - (a.ca ?? -1),
  ca: (a, b) => (b.ca ?? -1) - (a.ca ?? -1) || (b.pa ?? -1) - (a.pa ?? -1),
  giovani: (a, b) => String(b.nb || "").localeCompare(String(a.nb || "")),
  nuovi: (a, b) => String(b.aggiunto || "").localeCompare(String(a.aggiunto || "")),
  costo: (a, b) => (a.contratto?.fascia ?? 9) - (b.contratto?.fascia ?? 9) || (b.pa ?? -1) - (a.pa ?? -1)
};
function filtered() {
  const q = norm(S.q).trim();
  return players().filter(p => {
    if (q && !p._k.includes(q)) return false;
    const ps = passaporto(p);
    if (S.pass === "itaue" ? ps === "extra" : S.pass && ps !== S.pass) return false;
    if (S.ruolo && gruppoRuolo(p) !== S.ruolo) return false;
    if (S.eta && String(p.eta) !== S.eta) return false;
    if (S.liv && String(p.liv) !== S.liv) return false;
    if (S.and) { const v = p.val || {}; if (S.and === "nd" ? v.da === "rendimento" : v.andamento !== S.and) return false; }
    if (S.costo) { const f = p.contratto?.fascia; if (S.costo === "nd" ? f : String(f) !== S.costo) return false; }
    return true;
  }).sort(ORD[S.ord] || ORD.nome);
}
function boardHTML(full) {
  const chips = (k, opts) => `<div class="chips" role="group" data-f="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${S[k] === v}">${esc(l)}</button>`).join("")}</div>`;
  const sel = (k, label, opts) => `<label>${esc(label)}<select data-f="${k}" id="pk-${k}">${opts.map(([v, l]) => `<option value="${v}"${S[k] === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
  const etas = [...new Set(players().map(p => p.eta).filter(x => x != null))].sort((a, b) => a - b);
  return `<div class="filters">
<label class="search"><span class="sr">${esc(tr("search"))}</span><input type="search" id="pk-q" data-f="q" value="${esc(S.q)}" placeholder="${esc(tr("search"))}" autocomplete="off" enterkeyhint="search"></label>
${chips("pass", [["", tr("all")], ["itaue", tr("itaue")], ["ita", tr("ita")], ["ue", tr("ue")], ["extra", tr("extra")]])}
${chips("ruolo", [["", tr("all")], ["gk", tr("gk")], ["def", tr("def")], ["mid", tr("mid")], ["att", tr("att")]])}
<div class="selects">${full ? sel("liv", tr("level"), [["", tr("allLevels")], ["1", tr("levels.1")], ["2", tr("levels.2")], ["3", tr("levels.3")], ["4", tr("levels.4")]]) + sel("eta", tr("age"), [["", tr("ages")], ...etas.map(e => [String(e), tr("years", { n: e })])]) + sel("and", tr("trend"), [["", tr("all")], ["in_crescita", tr("trends.in_crescita")], ["stabile", tr("trends.stabile")], ["in_calo", tr("trends.in_calo")], ["fermo", tr("trends.fermo")], ["nd", tr("notYet")]]) + sel("costo", tr("cost"), [["", tr("allCosts")], ...[1, 2, 3].map(k => [String(k), cap(tr("costs." + k))]), ["nd", tr("toCheck")]]) : ""}${sel("ord", tr("sort"), [["nome", tr("sName")], ["pot", tr("sPot")], ["ca", tr("sNow")], ["giovani", tr("sYoung")], ["nuovi", tr("sNew")], ["costo", tr("sCost")]])}</div>
<p class="count" role="status"><span id="pk-count"></span><button type="button" class="link" data-act="azzera" id="pk-reset" hidden>${esc(tr("reset"))}</button><a class="link" href="#confronto">${esc(tr("compare"))} (<span id="pk-ncmp">${CMP.length}</span>)</a><a class="link" href="#lista">${esc(tr("list"))} (<span id="pk-nlist">${FOLLOW.length}</span>)</a></p>
</div><div class="grid" id="pk-grid"></div><p class="empty" id="pk-empty" hidden>${esc(tr("none"))} <button type="button" class="link" data-act="azzera">${esc(tr("reset"))}</button></p>`;
}
function drawGrid() {
  const g = $("#pk-grid"); if (!g) return;
  const list = filtered(), all = players().length;
  g.innerHTML = list.map(p => card(p)).join("");
  $("#pk-empty").hidden = list.length > 0;
  $("#pk-count").textContent = list.length === all ? tr("nAll", { n: all }) : tr("nOf", { n: list.length, t: all });
  $("#pk-reset").hidden = !Object.keys(VUOTO).some(k => k !== "ord" && S[k] !== VUOTO[k]);
  for (const b of $$(".chips[data-f] button")) b.setAttribute("aria-pressed", String((b.dataset.v || "") === S[b.closest("[data-f]").dataset.f]));
  const nc = $("#pk-ncmp"), nl = $("#pk-nlist"); if (nc) nc.textContent = CMP.length; if (nl) nl.textContent = FOLLOW.length;
}
function mountBoard(full) { const b = $("#pk-board"); if (!b) return; b.innerHTML = boardHTML(full); drawGrid(); }

/* Azioni */
function refreshCards(slug) { for (const el of $$(`.pc[data-slug="${CSS.escape(slug)}"]`)) { const p = bySlug(slug); if (p) el.outerHTML = card(p, el.classList.contains("big"), el.classList.contains("mini")); } drawGrid(); }
function onClick(e) {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, slug = b.dataset.slug;
  if (act === "apri") { location.hash = slug; return; }
  if (act === "chiudi") { e.preventDefault(); history.replaceState(null, "", location.pathname + location.search); SHEET.close(); return; }
  if (act === "segui") { FOLLOW = FOLLOW.includes(slug) ? FOLLOW.filter(x => x !== slug) : [...FOLLOW, slug]; save(); refreshCards(slug); if (SHEET && SHEET.open && location.hash === "#lista") BODY.innerHTML = listView(); return; }
  if (act === "confronta") { CMP = CMP.includes(slug) ? CMP.filter(x => x !== slug) : [...CMP, slug].slice(-3); save(); refreshCards(slug); if (SHEET && SHEET.open && location.hash === "#confronto") BODY.innerHTML = compareView(); return; }
  if (act === "azzera") { Object.assign(S, VUOTO, { ord: S.ord }); save(); mountBoard(!!CFG.filtriCompleti); return; }
  if (act === "prova") { const ex = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", String(!ex)); const ul = b.nextElementSibling; if (ul) ul.hidden = ex; return; }
  if (act === "copia-link") { const url = location.href; navigator.clipboard?.writeText(url).then(() => { b.textContent = tr("copied"); setTimeout(() => (b.textContent = tr("copyLink")), 1800); }, () => { b.textContent = tr("copyFail") + " " + url; }); return; }
  if (act === "copia-lista") { const txt = FOLLOW.map(bySlug).filter(Boolean).map(p => `${p.nome} (${meta(p).replace(/<[^>]+>/g, "")}) ${tr("nowS")} ${p.ca ?? "–"}, ${tr("potS")} ${p.pa ?? "–"}${NOTES[p.slug] ? "\n  " + NOTES[p.slug] : ""}`).join("\n"); const m = $("#pk-list-msg"); navigator.clipboard?.writeText(txt).then(() => { if (m) m.textContent = tr("listCopied"); }, () => { if (m) m.textContent = txt; }); return; }
  if (act === "lingua") { setLang(b.dataset.v); return; }
  if (act === "cmode") { CMODE = b.dataset.v === "pro" ? "pro" : "now"; if (SHEET && SHEET.open) { BODY.innerHTML = compareView(); const nb = $(`[data-act=cmode][data-v="${CMODE}"]`, BODY); if (nb) nb.focus(); } return; }
  if (act === "aggiorna") { liveLoad(); return; }
}
document.addEventListener("click", onClick);
document.addEventListener("input", e => {
  const f = e.target.closest("[data-f]"); if (f && f.tagName === "INPUT") { S.q = f.value; save(); drawGrid(); }
  const n = e.target.closest("[data-nota]"); if (n) { NOTES[n.dataset.nota] = n.value; save(); }
});
document.addEventListener("change", e => { const f = e.target.closest("select[data-f]"); if (f) { S[f.dataset.f] = f.value; save(); drawGrid(); } });
document.addEventListener("click", e => { const c = e.target.closest(".chips[data-f] button"); if (!c) return; S[c.closest("[data-f]").dataset.f] = c.dataset.v || ""; save(); drawGrid(); });
window.addEventListener("hashchange", route);
addEventListener("claude:export", e => e.detail.setRows("#pk-grid", players().map(p => ({ [tr("players")]: p.nome, [tr("rAge")]: p.eta ?? "", [tr("role")]: ruolo(p), [tr("rClub")]: clubT(p), [tr("rLeague")]: p.camp || "", [tr("rNat")]: paese(p), [tr("now")]: p.ca ?? "", [tr("pot")]: p.pa ?? "", [tr("rTrend")]: p.val?.andamento ? tr("trends." + p.val.andamento) : "", [tr("rCon")]: p.contratto ? tr("sit." + p.contratto.situazione) : tr("toCheck"), [tr("rCost")]: p.contratto?.fascia ? tr("costs." + p.contratto.fascia) : tr("toCheck"), [tr("whyHere")]: p.perche || "", [tr("rSrc")]: (p.fonti || []).filter(x => https(x.url)).map(x => x.url).join(" ") }))));

/* Lingua */
function setLang(l) {
  if (!CFG.lingue.includes(l)) return; LANG = l; store.set("pk-lingua", l);
  document.documentElement.lang = l;
  for (const b of $$("[data-act=lingua]")) b.setAttribute("aria-pressed", String(b.dataset.v === l));
  for (const el of $$("[data-t]")) el.textContent = tr(el.dataset.t);
  if (typeof window.PK_onLang === "function") window.PK_onLang(l);
  mountBoard(!!CFG.filtriCompleti);
  if (SHEET) { $(".bar [data-act=copia-link]", SHEET).textContent = tr("copyLink"); $(".bar [data-act=chiudi]", SHEET).textContent = tr("close"); if (SHEET.open) route(); }
  if (CFG.live) { if (!DATA[l]) loadCopy(l); if (live(l).fonte !== "db") liveLoad(l); else showState(); }
}

/* Dati dal vivo (solo catalogo) */
const cap = t => (t ? t[0].toUpperCase() + t.slice(1) : t);
function stateMsg(kind, text) { const s = $("#pk-state"); if (!s) return; s.dataset.s = kind; $("span", s).textContent = text; }
function readResult(res) {
  let txt = ""; for (const b of (res && res.content) || []) if (b && b.type === "text" && typeof b.text === "string") txt += b.text;
  if (!txt && res && res.payload != null) txt = typeof res.payload === "string" ? res.payload : JSON.stringify(res.payload);
  try { const o = JSON.parse(txt); if (o && typeof o.result === "string") txt = o.result; } catch (e) {}
  const m = txt.match(/^<untrusted-data-([0-9a-f-]+)>[ \t]*\n([\s\S]*?)\n<\/untrusted-data-\1>/m);
  if (!m) throw { code: "formato" };
  const c = JSON.parse(m[2])?.[0]?.c; if (!c || !Array.isArray(c.giocatori)) throw { code: "formato" };
  return c;
}
async function readDb(mcp, l) {
  const ask = da => mcp.callTool("Supabase", "execute_sql", { project_id: CFG.progetto, query: `select public.prospekt_catalogo_privato(${da}, 40, '${l === "en" ? "en" : "it"}') as c;` }, { cache: false });
  const first = readResult(await ask(0)); const rest = [];
  for (let da = 40; da < first.totale; da += 40) rest.push(ask(da));
  let g = first.giocatori.slice(); for (const r of await Promise.all(rest)) g = g.concat(readResult(r).giocatori);
  return { generato_il: first.generato_il, giocatori: g };
}
function errMsg(e) { const c = e && e.code; if (["needs_reauth", "server_not_connected", "selection_required", "rate_limited"].includes(c)) return tr("err." + c); if (["consent_required", "not_granted", "cancelled", "approval_required", "not_in_manifest", "blocked_by_policy"].includes(c)) return tr("err.consent"); return tr("err.other", { c: c || "?" }); }
function showState() {
  const v = live(), btn = $("#pk-refresh"); if (btn) { btn.disabled = v.inCorso; btn.hidden = !!v.senza; } // chi non ha il collegamento al database vede solo la data dei dati
  const copia = v.copiaDel ? tr("live.copia", { t: when(v.copiaDel) }) : "", motivo = v.motivo ? v.motivo() : "";
  if (v.inCorso) stateMsg("car", [v.fonte === "copia" ? copia : "", tr("live.car")].filter(Boolean).join(" "));
  else if (v.fonte === "db") stateMsg("db", motivo || tr("live.db", { t: when(v.quando) }));
  else stateMsg(v.senza ? "db" : "copia", [copia, motivo].filter(Boolean).join(" "));
}
async function liveLoad(l = LANG) {
  const v = live(l); if (v.inCorso) return; v.inCorso = true; v.motivo = null; if (l === LANG) showState();
  try {
    const mcp = window.claude && window.claude.use ? await window.claude.use("mcp") : null;
    if (!mcp) { v.senza = true; return; }
    let d; try { d = await readDb(mcp, l); } catch (e) { if (!(e && e.retryable)) throw e; await new Promise(r => setTimeout(r, Math.min(+e.retryAfterMs || 0, 60000) + 1500)); d = await readDb(mcp, l); }
    setData(l, d.giocatori); v.fonte = "db"; v.quando = d.generato_il; if (l === LANG) afterData();
  } catch (e) { if (e && e.code === "server_not_connected") v.senza = true; else v.motivo = () => errMsg(e); }
  finally { v.inCorso = false; if (l === LANG) showState(); }
}
async function loadCopy(l = LANG) {
  const url = typeof CFG.copia === "string" ? (l === CFG.lingue[0] ? CFG.copia : "") : (CFG.copia || {})[l]; if (!url) return;
  try { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw 0; const d = await r.json(), v = live(l); v.copiaDel = d.generato_il || ""; if (v.fonte !== "db") { setData(l, d.giocatori); v.fonte = "copia"; if (l === LANG) { afterData(); showState(); } } } catch (e) {}
}

function afterData() { mountBoard(!!CFG.filtriCompleti); if (typeof window.PK_onData === "function") window.PK_onData(players()); route(); }

/* Avvio */
function start(hot) {
  if (hot && hot.f) Object.assign(S, hot.f);
  const emb = $("#pk-dati");
  if (emb) { try { const d = JSON.parse(emb.textContent); for (const l of Object.keys(d)) if (Array.isArray(d[l]?.giocatori)) setData(l, d[l].giocatori); } catch (e) {} }
  document.documentElement.lang = LANG;
  for (const b of $$("[data-act=lingua]")) b.setAttribute("aria-pressed", String(b.dataset.v === LANG));
  for (const el of $$("[data-t]")) el.textContent = tr(el.dataset.t);
  if (players().length) afterData();
  if (CFG.live) { loadCopy(); liveLoad(); }
}
window.PK = { tr, esc, cap, https, host, day, card, scale, abilities, profile, players, bySlug, brand, trendTxt, meta, paese, ruolo, lang: () => LANG, contractBlock, conTxt, dna, heroDna, legend, avatar, pitch, abilOf, media, f1 };
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ f: Object.assign({}, S) }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
