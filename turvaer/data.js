/* Turvær – områder, steder og jakttider.
   Kjøretider er omtrentlige anslag fra Stange sentrum. Overnatting er håndplukket (turer og aktiviteter ligger i trips.js); sjekk alltid åpningstider,
   fiskekort og lokale regler før tur. "q" er søketekst for kartlenke. */

const HOME = { n: 'Stange', lat: 60.72, lon: 11.19 };

const AREAS = [
  { id:'mjosa', n:'Mjøsa – Hamar og Stange', r:'Innlandet', lat:60.8, lon:11.05, alt:150, t:0.3, tags:['fiske','barn'], blurb:'Hjemmebane. Norges største innsjø, og hjemmet til den legendariske Mjøsørreten.',
    sove:[] },

  { id:'elverum', n:'Elverum og Glomma', r:'Innlandet', lat:60.88, lon:11.56, alt:190, t:0.6, tags:['fiske','jakt','barn'], blurb:'Skogens hovedstad, med Glomma midt i byen.',
    sove:[
      { n:'Hytteutleie rundt Elverum', d:'Søk opp utleiehytter i skogen.', q:'hytteutleie Elverum' }] },

  { id:'rena', n:'Rena og Renaelva', r:'Innlandet', lat:61.13, lon:11.37, alt:230, t:1, tags:['fiske','jakt','ski'], blurb:'Renaelva er et av Østlandets fineste fluefiskevann.',
    sove:[
      { n:'Overnatting ved Renaelva', d:'Fiskehytter og campingplasser langs elva.', q:'overnatting Renaelva' }] },

  { id:'sjusjoen', n:'Sjusjøen og Nordseter', r:'Innlandet', lat:61.15, lon:10.74, alt:850, t:1, tags:['ski','fjell','fiske','barn'], blurb:'Stort løypenett i skogsfjellet rett over Mjøsa.',
    sove:[
      { n:'Hytteutleie på Sjusjøen', d:'Mange utleiehytter tett på løypene.', q:'hytteutleie Sjusjøen' }] },

  { id:'lillehammer', n:'Lillehammer og Hunderfossen', r:'Innlandet', lat:61.12, lon:10.47, alt:200, t:1, tags:['fiske','barn'], blurb:'OL-byen med Lågen, Maihaugen og storørret.',
    sove:[
      { n:'Overnatting i Lillehammer', d:'Alt fra hotell til hytter i lia.', q:'overnatting Lillehammer' }] },

  { id:'finnskogen', n:'Finnskogen', r:'Innlandet', lat:60.44, lon:12.38, alt:300, t:1.5, tags:['jakt','fiske'], blurb:'Dype skoger, skogfinsk kultur og stillhet.',
    sove:[
      { n:'Hytteutleie på Finnskogen', d:'Skogshytter og gamle finnetorp.', q:'hytteutleie Finnskogen' }] },

  { id:'trysil', n:'Trysil og Fulufjellet', r:'Innlandet', lat:61.31, lon:12.27, alt:400, t:1.8, tags:['ski','fiske','fjell','barn'], blurb:'Skifjell om vinteren, elvefiske om sommeren.',
    sove:[
      { n:'Hytter i Trysil', d:'Stort utvalg av utleiehytter.', q:'hytteutleie Trysil' }] },

  { id:'beito', n:'Beitostølen og Valdres', r:'Innlandet', lat:61.25, lon:8.91, alt:900, t:2.8, tags:['ski','fjell','fiske','barn'], blurb:'Porten til Jotunheimen, med løyper og lette topper.',
    sove:[
      { n:'Fondsbu (DNT)', d:'Turisthytte ved Bygdin, innerst i Valdresfjellet.', q:'Fondsbu Eidsbugarden' },
      { n:'Hytter på Beitostølen', d:'Mange utleiehytter tett på løypene.', q:'hytteutleie Beitostølen' }] },

  { id:'rondane', n:'Rondane', r:'Innlandet', lat:61.87, lon:9.9, alt:1000, t:2.8, tags:['fjell','fiske','jakt','ski'], blurb:'Norges første nasjonalpark (1962) – runde, mektige topper.',
    sove:[
      { n:'Rondvassbu (DNT)', d:'Betjent turisthytte i sesong, midt i Rondane.', q:'Rondvassbu' },
      { n:'Bjørnhollia (DNT)', d:'Klassisk turisthytte i østre del av Rondane.', q:'Bjørnhollia' },
      { n:'Åpne buer i Sollia', d:'Seks åpne buer i statsallmenningen (blant annet Vuludalsbua og Finnbua). Fjellstyret ber om 50 kr per natt.', q:'Sollia statsallmenning', src:'https://www.sollia-fjellstyre.no/hytter-friluftsliv' }] },

  { id:'dovre', n:'Dovrefjell', r:'Innlandet/Trøndelag', lat:62.23, lon:9.54, alt:1000, t:3.2, tags:['fjell','jakt','fiske'], blurb:'Moskus, villrein og utsikt mot Snøhetta.',
    sove:[
      { n:'Kongsvold Fjeldstue', d:'Historisk fjellstue ved E6 i Drivdalen.', q:'Kongsvold Fjeldstue' },
      { n:'Reinheim (DNT)', d:'DNT-hytte nær Snøhetta.', q:'Reinheim DNT' }] },

  { id:'femund', n:'Femundsmarka', r:'Innlandet', lat:62.15, lon:11.95, alt:700, t:3, tags:['fiske','fjell','jakt'], blurb:'Villmark med røye, sandfuruskog og stille vann.',
    sove:[
      { n:'Svukuriset (DNT)', d:'DNT-hytte ved Femundsmarka.', q:'Svukuriset' },
      { n:'Statskog-hytter', d:'Statskog leier ut enkle hytter i statsallmenningene.', q:'Statskog hytte Femund' }] },

  { id:'roros', n:'Røros', r:'Trøndelag', lat:62.57, lon:11.38, alt:630, t:3.3, tags:['barn','ski','fiske'], blurb:'Bergstaden på verdensarvlista, og en av landets kaldeste vinterbyer.',
    sove:[
      { n:'Overnatting i Røros', d:'Hotell og gamle gårder i sentrum.', q:'overnatting Røros' }] },

  { id:'jotunheimen', n:'Jotunheimen – Gjende', r:'Innlandet', lat:61.49, lon:8.81, alt:1000, t:3.5, tags:['fjell','fiske'], blurb:'Besseggen, Gjende og Norges høyeste fjell.', note:'Rv51 over Valdresflye kan være stengt om vinteren – sjekk vegvesen.no. Best mai–september.',
    sove:[
      { n:'Gjendesheim (DNT)', d:'Utgangspunktet for Besseggen.', q:'Gjendesheim' },
      { n:'Gjendebu (DNT)', d:'Innerst ved Gjende, med båt i sesong.', q:'Gjendebu' },
      { n:'Memurubu', d:'Privat fjellstue midt ved Gjende.', q:'Memurubu' }] },

  { id:'vidda', n:'Hardangervidda – Geilo og Finse', r:'Buskerud/Vestland', lat:60.52, lon:7.95, alt:950, t:4, tags:['fjell','fiske','jakt','ski'], blurb:'Europas største høyfjellsplatå, med tusenvis av ørretvann.',
    sove:[
      { n:'Krækkja (DNT)', d:'Turisthytte på vidda vest for Haugastøl.', q:'Krækkja turisthytte' },
      { n:'Finsehytta (DNT)', d:'Ved jernbanen under Hardangerjøkulen.', q:'Finsehytta' },
      { n:'Halne Fjellstove', d:'Fjellstue langs Rv7 over vidda.', q:'Halne Fjellstove' }] },

  { id:'hardanger', n:'Hardanger – Eidfjord og Lofthus', r:'Vestland', lat:60.4, lon:6.85, alt:20, t:5, tags:['kyst','fjell','barn'], blurb:'Fjord, frukthager og fosser.',
    sove:[
      { n:'Overnatting i Hardanger', d:'Fjordhotell og hytter.', q:'overnatting Lofthus Hardanger' }] },

  { id:'gausta', n:'Rjukan og Gaustatoppen', r:'Telemark', lat:59.88, lon:8.59, alt:300, t:4, tags:['fjell','barn'], blurb:'Industrihistorie og en av Norges flotteste utsiktstopper.',
    sove:[
      { n:'Overnatting ved Gaustatoppen', d:'Fjellhotell og hytter på Gaustablikk.', q:'Gaustablikk' }] },

  { id:'oyerfjellet', n:'Øyerfjellet og Hornsjø', r:'Innlandet', lat:61.31, lon:10.33, alt:1000, t:1.5, tags:['fiske','fjell','ski','jakt','barn'], blurb:'Rundt 50 fiskevann og over 100 km bekker og elver like øst for Lågen – og robåter du kan leie for en slikk.',
    sove:[
      { n:'Fjellstyrets hytter og buer', d:'Øyer fjellstyre leier ut hytter og buer i statsallmenningen. Book på inatur.no.', q:'Øyer statsallmenning', src:'https://www.oyer-fjellstyre.no/friluftsliv' }] },

  { id:'venabygd', n:'Ringebu østfjell og Venabygdsfjellet', r:'Innlandet', lat:61.62, lon:10.20, alt:930, t:2.0, tags:['fiske','fjell','ski','jakt'], blurb:'Rundt 30 vann og 120 km bekker i Ringebu-allmenningene, med robåter på flere av de små vannene.',
    sove:[
      { n:'Fjellstyrets utleiehytter', d:'Ringebu fjellstyre leier ut hytter via inatur.no.', q:'Ringebu statsallmenning', src:'https://www.ringebu-fjellstyre.no/hytter-friluftsliv' }] },

  { id:'gausdalvest', n:'Gausdal Vestfjell og Langsua', r:'Innlandet', lat:61.20, lon:9.68, alt:850, t:2.0, tags:['fiske','fjell','jakt','barn'], blurb:'Stille vann, røye og ørret ved Langsua nasjonalpark – og ti fjellstyrehytter, flere rett ved vannkanten.',
    sove:[
      { n:'Valdrestjønnhytta', d:'Fjellstyrehytte med båt inkludert. Ta med sovepose og mat.', q:'Valdrestjønn Kittilbu', src:'https://www.gausdal-fjellstyre.no/hytter-friluftsliv' },
      { n:'Slivasshytta og Bjørnstadhytta', d:'Små fjellstyrehytter ved vann. Book på inatur.no.', q:'Gausdal Vestfjell', src:'https://www.gausdal-fjellstyre.no/hytter-friluftsliv' }] },

  { id:'synnfjell', n:'Synnfjellet og Torpa', r:'Innlandet', lat:61.05, lon:9.80, alt:850, t:2.2, tags:['fiske','fjell','ski','barn'], blurb:'Skogs- og fjellvann mellom 735 og 1300 moh, de fleste en kort gåtur fra bilvegen. Mange vann har ørret over kiloen.',
    sove:[
      { n:'Torpa fjellstyres hytter', d:'Lenningshytta, Røssjøkollhytta, Folungtjernhytta, Leikvamlægerhytta og Storlibua. Book på inatur.no.', q:'Torpa statsallmenning', src:'https://www.torpa-fjellstyre.no/fiske' }] },

  { id:'gala', n:'Gålå, Espedalen og Peer Gynt-vegen', r:'Innlandet', lat:61.48, lon:9.75, alt:900, t:2.4, tags:['fiske','fjell','ski','barn'], blurb:'Vegnære fjellvann og elver, og røye- og ørretvann en kort tur fra Peer Gynt setervei.',
    sove:[
      { n:'Notstulhytta og Krokåtbekkbua', d:'Fron fjellstyres utleiehytter i fine omgivelser. Ledige netter på inatur.no.', q:'Fron statsalmenning', src:'https://fron-fjellstyre.org/hytter/' }] },

  { id:'folldal', n:'Folldal og Einunndalen', r:'Innlandet', lat:62.18, lon:10.15, alt:900, t:2.9, tags:['fiske','fjell','jakt','barn'], blurb:'Meandrerende elv, setervoller og fjellvann med god ørret – mellom Rondane og Forollhogna.',
    sove:[
      { n:'Sandtjønnsbua', d:'Åpen fiskebu ved Sandtjønna i Einunndalen, drevet av fjellstyret.', q:'Sandtjønna Einunndalen', src:'https://www.folldal-fjellstyre.no/fiske' }] },

  { id:'hvaler', n:'Hvaler og Fredrikstad', r:'Østfold', lat:59.05, lon:10.98, alt:0, t:2.6, tags:['kyst','barn'], blurb:'Skjærgård, svaberg og Ytre Hvaler nasjonalpark.', note:'Ytre Hvaler er nullfiskeområde fra 2026: alt fiske er forbudt hele året. Krabbefiske med snøre for barn er tillatt.',
    sove:[
      { n:'Overnatting på Hvaler', d:'Hytter og pensjonat i skjærgården.', q:'overnatting Hvaler' }] },

  { id:'sorlandet', n:'Sørlandet – Lillesand og Kristiansand', r:'Agder', lat:58.25, lon:8.38, alt:0, t:5, tags:['kyst','fiske','barn'], blurb:'Hvite hus, skjærgård og makrell om sommeren.', note:'Strenge regler for torsk på Skagerrakkysten – sjekk Fiskeridirektoratet før du fisker.',
    sove:[
      { n:'Overnatting i Lillesand', d:'Hytter og hotell ved sjøen.', q:'overnatting Lillesand' }] },

  { id:'laerdal', n:'Lærdal og Flåm', r:'Vestland', lat:61.1, lon:7.48, alt:10, t:4.5, tags:['fiske','kyst','barn'], blurb:'Lakseelv, stavkirke og Sognefjorden.',
    sove:[
      { n:'Overnatting i Lærdal', d:'Hotell og hytter i den gamle bygda.', q:'overnatting Lærdalsøyri' }] },

  { id:'geiranger', n:'Geiranger og Trollstigen', r:'Møre og Romsdal', lat:62.1, lon:7.21, alt:10, t:5.2, tags:['fjell','kyst'], blurb:'Verdensarvfjorden og de mest berømte fjellvegene.', note:'Trollstigen og vegen til Dalsnibba er stengt om vinteren. Best juni–september.',
    sove:[
      { n:'Overnatting i Geiranger', d:'Hotell og hytter ved fjorden.', q:'overnatting Geiranger' }] },

  { id:'gaula', n:'Gaula og Trondheim', r:'Trøndelag', lat:63.03, lon:10.29, alt:70, t:4.7, tags:['fiske','barn'], blurb:'En av landets beste lakseelver – og Nidarosdomen i nærheten.',
    sove:[
      { n:'Overnatting langs Gaula', d:'Fiskehytter og gårder i Gauldal.', q:'overnatting Støren' }] },

  { id:'hitra', n:'Hitra og Frøya', r:'Trøndelag', lat:63.6, lon:8.8, alt:0, t:6.5, tags:['kyst','fiske','jakt'], blurb:'Havfiske i verdensklasse, og mye hjort.',
    sove:[
      { n:'Fiskecamp', d:'Mange camper med rorbu og båtutleie.', q:'fiskecamp Hitra' }] },

  { id:'lyse', n:'Lysefjorden og Preikestolen', r:'Rogaland', lat:58.99, lon:6.19, alt:20, t:7.5, fly:'Fly til Stavanger', tags:['fjell','kyst'], blurb:'Preikestolen og Kjerag over Lysefjorden.',
    sove:[
      { n:'Overnatting ved Preikestolen', d:'Fjellstue ved stien.', q:'Preikestolen fjellstue' }] },

  { id:'saltstraumen', n:'Bodø og Saltstraumen', r:'Nordland', lat:67.23, lon:14.62, alt:0, t:null, fly:'Fly til Bodø', tags:['kyst','fiske','nordlys'], blurb:'Verdens sterkeste tidevannsstrøm – og storsei.',
    sove:[
      { n:'Overnatting ved Saltstraumen', d:'Hotell og hytter ved strømmen.', q:'overnatting Saltstraumen' }] },

  { id:'lofoten', n:'Lofoten', r:'Nordland', lat:68.2, lon:14.4, alt:0, t:null, fly:'Fly til Svolvær/Leknes', tags:['kyst','fiske','nordlys'], blurb:'Rorbuer, tinder rett i havet og skreifisket.',
    sove:[
      { n:'Rorbu', d:'Overnatt i rorbu i Henningsvær, Nusfjord eller Reine.', q:'rorbu Henningsvær' }] },

  { id:'tromso', n:'Tromsø og Kvaløya', r:'Troms', lat:69.65, lon:18.96, alt:20, t:null, fly:'Fly til Tromsø', tags:['kyst','fiske','nordlys'], blurb:'Nordlys, fjordfiske og mørketid.',
    sove:[
      { n:'Overnatting på Kvaløya', d:'Hytter langt fra bylyset – bedre nordlys.', q:'hytte Kvaløya Tromsø' }] },

  { id:'alta', n:'Alta og Finnmarksvidda', r:'Finnmark', lat:69.97, lon:23.27, alt:20, t:null, fly:'Fly til Alta', tags:['fiske','nordlys','jakt'], blurb:'Nordlysbyen, helleristninger og en legendarisk lakseelv.',
    sove:[
      { n:'Sorrisniva', d:'Igloohotellet ved Altaelva (vinter).', q:'Sorrisniva' }] }
];

/* Jakttider (Miljødirektoratet, forskrift 2022–2028). [fra, til] som 'MM-DD'.
   'nord' gjelder Troms og Finnmark, Narvik, Evenes og nordre del av Hamarøy. */
const SEASONS = [
  { g:'Storvilt', a:'Elg', f:'09-25', t:'12-23', n:'Bare der kommunen har åpnet for jakt.' },
  { g:'Storvilt', a:'Hjort', f:'09-01', t:'12-23', n:'Bare der kommunen har åpnet for jakt.' },
  { g:'Storvilt', a:'Rådyr', f:'09-25', t:'12-23', n:'Voksen bukk fra 10. august.' },
  { g:'Storvilt', a:'Villrein', f:'08-20', t:'09-30', n:'Kvoter per villreinområde.' },
  { g:'Storvilt', a:'Villsvin', f:'04-01', t:'03-31', n:'Purker med smågris er fredet.' },
  { g:'Småvilt', a:'Lirype og fjellrype', f:'09-10', t:'02-28', nord:'03-15' },
  { g:'Småvilt', a:'Hare', f:'09-10', t:'02-28', nord:'03-15' },
  { g:'Småvilt', a:'Storfugl, orrfugl og jerpe', f:'09-10', t:'12-23' },
  { g:'Småvilt', a:'Rugde', f:'09-10', t:'12-23' },
  { g:'Småvilt', a:'Rødrev', f:'07-15', t:'04-15' },
  { g:'Småvilt', a:'Mår', f:'11-01', t:'03-15' },
  { g:'Småvilt', a:'Grevling', f:'08-21', t:'01-31' },
  { g:'Småvilt', a:'Bever', f:'10-01', t:'04-30', n:'Bare der kommunen har åpnet for jakt.' },
  { g:'Fugl', a:'Grågås og kanadagås', f:'08-10', t:'12-23', n:'Avvik på sjøen og i nord.' },
  { g:'Fugl', a:'Stokkand og krikkand', f:'08-21', t:'12-23', n:'Fra 10. september på sjøen Svenskegrensen–Agder.' },
  { g:'Fugl', a:'Kvinand', f:'09-10', t:'12-23' },
  { g:'Fugl', a:'Ringdue', f:'08-21', t:'12-23', n:'Fredet i Troms og Finnmark.' },
  { g:'Fugl', a:'Kråke', f:'07-15', t:'03-31' },
  { g:'Fugl', a:'Skjære', f:'08-10', t:'02-28' }
];

const LINKS = {
  inatur:   { n:'inatur.no', d:'Fiskekort, jaktkort og hytteleie', u:'https://www.inatur.no' },
  ut:       { n:'UT.no', d:'DNT-hytter og merkede ruter', u:'https://ut.no' },
  statskog: { n:'Statskog', d:'Hytter, jakt og fiske på statsgrunn', u:'https://www.statskog.no' },
  varsom:   { n:'Varsom.no', d:'Skredvarsel og flomvarsel', u:'https://www.varsom.no' },
  havniva:  { n:'Kartverket – Se havnivå', d:'Tidevann og vannstand', u:'https://www.kartverket.no/sehavniva/' },
  laks:     { n:'Lakseregisteret', d:'Hvilke elver som er åpne i år', u:'https://www.lakseregisteret.no' },
  fiskdir:  { n:'Fiskeridirektoratet', d:'Regler for fritidsfiske i sjøen', u:'https://www.fiskeridir.no/Fritidsfiske' },
  veg:      { n:'Vegvesen – trafikk', d:'Stengte fjelloverganger og kolonne', u:'https://www.vegvesen.no/trafikk/' },
  jakttid:  { n:'Miljødirektoratet', d:'Jakttider 2022–2028 (plakat)', u:'https://www.miljodirektoratet.no/globalassets/alle-tema/jakt-felling-og-fangst/jakt--og-fangsttider-2022-2028_a3.pdf' },
  skisporet:{ n:'Skisporet.no', d:'Kjørte skiløyper akkurat nå', u:'https://skisporet.no' },
  yr:       { n:'Yr', d:'Detaljert værvarsel', u:'https://www.yr.no' }
};
