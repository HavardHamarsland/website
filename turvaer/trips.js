/* Turer og aktiviteter per område.
   t   = type (vises i appen)
   cat = filter: tur, ski, fiske, jakt, kultur, nordlys
   k   = værprofil: utsikt (trenger klarvær og lite vind), tur, ski, isfiske, fiske, sjo (båt – vind teller mye),
         jakt, nordlys (klar kveldshimmel), kultur (passer i all slags vær)
   mo  = måneder, f.eks. '6-9' eller '12-4'. Jakt bruker i stedet sp = art i jakttidstabellen.
   dur = varighet, lvl = lett | middels | krevende, barn = passer med barnebarna.
   src = kilde (fjellstyrets side e.l.). Sjekk alltid åpningstider, kort og lokale regler før du drar. */

const TRIPS = {
  mjosa: [
    { n:'Rusletur på Domkirkeodden', t:'Familietur', cat:'tur', k:'tur', mo:'1-12', dur:'1–2 t', lvl:'lett', barn:1, d:'Ruinene, hagene og stien langs Mjøsa. Fint hele året.', q:'Domkirkeodden Hamar' },
    { n:'Norsk jernbanemuseum', t:'Museum', cat:'kultur', k:'kultur', mo:'1-12', dur:'2–3 t', lvl:'lett', barn:1, d:'Lokomotiver og vogner inne og ute. Sjekk åpningstider utenom sommeren.', q:'Norsk jernbanemuseum Hamar' },
    { n:'Tur med DS Skibladner', t:'Båttur', cat:'kultur', k:'sjo', mo:'6-8', dur:'Halvdag', lvl:'lett', barn:1, d:'Hjuldamperen går mellom byene rundt Mjøsa om sommeren.', q:'Skibladner Hamar' },
    { n:'Dorging etter Mjøsørret', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'4-10', dur:'Halvdag', lvl:'middels', d:'Storørret fra båt. Vår og sen høst er klassikerne. Sjekk fiskekort.', q:'Mjøsa Hamar båthavn' },
    { n:'Harejakt øst for Stange', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Hare', dur:'Heldag', lvl:'middels', d:'Med hund i skogene på østsiden. Jaktkort hos grunneier eller på inatur.no.', q:'Stange skog' }
  ],
  elverum: [
    { n:'Anno Norsk skogmuseum', t:'Museum', cat:'kultur', k:'kultur', mo:'1-12', dur:'2–4 t', lvl:'lett', barn:1, d:'Skog, jakt og fiske – med akvarium og friluftsmuseum. Passer i all slags vær.', q:'Norsk skogmuseum Elverum' },
    { n:'Harrfiske i Glomma', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'2–4 t', lvl:'lett', d:'Flue eller spinn fra land ved Elverum.', q:'Glomma Elverum fiske' },
    { n:'Skogsfugljakt', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Storfugl, orrfugl og jerpe', dur:'Heldag', lvl:'middels', d:'Storfugl og orrfugl i barskogen. Jaktkort på inatur.no.', q:'Elverum skog' }
  ],
  rena: [
    { n:'Fluefiske i Renaelva', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Harr og ørret – en av Østlandets beste fluefiskeelver. Kort på inatur.no.', q:'Renaelva fiske' },
    { n:'Birkebeinerløypa', t:'Langrenn', cat:'ski', k:'ski', mo:'1-3', dur:'Heldag', lvl:'krevende', d:'54 km fra Rena til Lillehammer, på egen hånd og i eget tempo. Sjekk at løypa er kjørt.', q:'Birkebeinerstadion Rena' },
    { n:'Harejakt i Åmot', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Hare', dur:'Heldag', lvl:'middels', d:'Store skoger med god harebestand. Jaktkort på inatur.no.', q:'Åmot jakt' }
  ],
  sjusjoen: [
    { n:'Langrenn i løypenettet', t:'Langrenn', cat:'ski', k:'ski', mo:'11-4', dur:'2–4 t', lvl:'lett', barn:1, d:'Korte runder for barnebarna eller lange turer mot Nordseter og Lillehammer. Sjekk skisporet.no for kjørte løyper.', q:'Sjusjøen skiløyper' },
    { n:'Isfiske i fjellvann', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'2-3', dur:'3–5 t', lvl:'lett', d:'Ørret gjennom isen på senvinteren. Sjekk istykkelsen.', q:'Sjusjøen' },
    { n:'Sykkel- og gåtur rundt Sjusjøen', t:'Familietur', cat:'tur', k:'tur', mo:'6-9', dur:'2–3 t', lvl:'lett', barn:1, d:'Grusveier og stier i lett skogsfjell.', q:'Sjusjøen' },
    { n:'Rypejakt i høgda', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'middels', d:'Lirype i snaufjellet og bjørkeskogen. Jaktkort på inatur.no.', q:'Ringsakerfjellet' }
  ],
  lillehammer: [
    { n:'Maihaugen', t:'Museum', cat:'kultur', k:'kultur', mo:'1-12', dur:'2–4 t', lvl:'lett', barn:1, d:'Gamle gårder og byhus. Utstillinger inne hele året.', q:'Maihaugen Lillehammer' },
    { n:'Hunderfossen Familiepark', t:'Familiedag', cat:'kultur', k:'tur', mo:'6-8', dur:'Heldag', lvl:'lett', barn:1, d:'Barnebarnas dag – troll, eventyr og karuseller.', q:'Hunderfossen Familiepark' },
    { n:'Trappa i Lysgårdsbakkene', t:'Fottur', cat:'tur', k:'utsikt', mo:'5-10', dur:'1 t', lvl:'middels', d:'Trappene opp langs OL-bakken, med utsikt over byen og Mjøsa.', q:'Lysgårdsbakkene Lillehammer' },
    { n:'Fiske i Gudbrandsdalslågen', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Harr, og storørret fra Mjøsa ved Hunderfossen.', q:'Hunderfossen fisketrapp' }
  ],
  finnskogen: [
    { n:'Dagsetappe på Finnskogleden', t:'Fottur', cat:'tur', k:'tur', mo:'5-10', dur:'4–6 t', lvl:'middels', d:'Merket sti gjennom grenseskogene, forbi gamle finnetorp.', q:'Finnskogleden' },
    { n:'Finnetunet', t:'Museum', cat:'kultur', k:'kultur', mo:'6-8', dur:'1–2 t', lvl:'lett', barn:1, d:'Skogfinsk kultur i Svullrya. Sommeråpent.', q:'Finnetunet Svullrya' },
    { n:'Harejakt med hund', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Hare', dur:'Heldag', lvl:'middels', d:'Klassisk Finnskog-jakt.', q:'Finnskogen jakt' },
    { n:'Skogsfugljakt', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Storfugl, orrfugl og jerpe', dur:'Heldag', lvl:'middels', d:'Storfugl i gammel barskog.', q:'Finnskogen' }
  ],
  trysil: [
    { n:'Langrenn og alpint i Trysil', t:'Skidag', cat:'ski', k:'ski', mo:'12-4', dur:'Heldag', lvl:'lett', barn:1, d:'Lange løyper og Norges største alpinanlegg.', q:'Trysilfjellet' },
    { n:'Fiske i Trysilelva', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Harr og ørret. Kort på inatur.no.', q:'Trysilelva fiske' },
    { n:'Dagstur i Fulufjellet', t:'Fottur', cat:'tur', k:'tur', mo:'6-9', dur:'4–6 t', lvl:'middels', d:'Fjellskog, myrer og vidder helt øst mot Sverige.', q:'Fulufjellet nasjonalpark Trysil' }
  ],
  beito: [
    { n:'Langrenn på Beitostølen', t:'Langrenn', cat:'ski', k:'ski', mo:'11-4', dur:'2–4 t', lvl:'lett', barn:1, d:'Ofte tidlig snø, og løyper rett inn mot Jotunheimen.', q:'Beitostølen skiløyper' },
    { n:'Topptur til Bitihorn', t:'Topptur', cat:'tur', k:'utsikt', mo:'6-9', dur:'2–3 t', lvl:'middels', barn:1, d:'Kort tur med stor utsikt over Jotunheimen.', q:'Bitihorn' },
    { n:'Fjellfiske i Valdres', t:'Fiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'Halvdag', lvl:'lett', d:'Ørret i fjellvann rundt Beitostølen.', q:'fiske Beitostølen' },
    { n:'Rypejakt i Valdresfjellet', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'krevende', d:'Jaktkort på inatur.no.', q:'Valdresflye' },
    { n:'Gratis robåt i Skreddalen', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'2–4 t', lvl:'lett', barn:1, d:'Fire vann rett ved vegen. På Storetjednet ligger en gratis robåt med vester i kasse, fra rundt 25. juni til 15. september.', q:'Skreddalen Øystre Slidre', src:'https://www.oystre-slidre-fjellstyre.no/fiske' },
    { n:'Fisketur til Saur eller Skagstjedne', t:'Fisketur', cat:'fiske', k:'fiske', mo:'7-9', dur:'Halvdag', lvl:'middels', d:'Fjellstyrets anbefalte turer: Saur er cirka 45 minutter å gå fra Tansberg, Skagstjedne cirka en time fra Storeskag.', q:'Tansberg Øystre Slidre', src:'https://www.oystre-slidre-fjellstyre.no/fiske' },
    { n:'Vinsteraure', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Heldag', lvl:'middels', d:'Vinstre er kommunens viktigste fiskevann, med aure på et par kilo. Tilreisende kan kjøpe et begrenset antall otterkort på inatur.no.', q:'Vinstre', src:'https://www.oystre-slidre-fjellstyre.no/fiske' },
    { n:'Familiefiskedag i Buaråne', t:'Familiedag', cat:'fiske', k:'fiske', mo:'7', dur:'Formiddag', lvl:'lett', barn:1, d:'Vestre Slidre fjellstyres årlige fiskedag, vanligvis rundt første helg i juli: konkurranse, smaksprøver og utsatt fisk.', q:'Buaråne Vestre Slidre', src:'https://www.vestre-slidre-fjellstyre.no/fiske' }
  ],
  rondane: [
    { n:'Sohlbergplassen', t:'Utsiktspunkt', cat:'tur', k:'utsikt', mo:'1-12', dur:'Kort stopp', lvl:'lett', barn:1, d:'Utsikten over Atnsjøen mot Rondane, rett ved Fv27.', q:'Sohlbergplassen' },
    { n:'Skitur på Høvringen eller Mysusæter', t:'Langrenn', cat:'ski', k:'ski', mo:'12-4', dur:'2–5 t', lvl:'middels', d:'Kjørte løyper inn mot Rondane. Sjekk skisporet.no.', q:'Høvringen' },
    { n:'Topptur til Rondeslottet', t:'Topptur', cat:'tur', k:'utsikt', mo:'7-9', dur:'Heldag', lvl:'krevende', d:'Rondanes høyeste. Sykle fra Spranget til Rondvassbu for å korte inn.', q:'Rondeslottet' },
    { n:'Ørretfiske i Atnsjøen', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Den store sjøen under Rondane.', q:'Atnsjøen' },
    { n:'Rypejakt i Rondane', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'krevende', d:'Jaktkort hos fjellstyrene eller på inatur.no.', q:'Rondane' },
    { n:'Isfiske i Atndalen', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'12-4', dur:'3–5 t', lvl:'lett', d:'Atna fiskeforening selger kort for rundt 50 vann. Isfisket starter 1. desember og varer ofte til mai. Ørekyte er ikke lov som agn.', q:'Atndalen Sollia', src:'https://www.sollia-fjellstyre.no/fiske' },
    { n:'Laugartjønn i Voldalen', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Et prøvefiske fra fjellstyret tyder på at vannet tåler mer fiske enn det får. Stangfiske til 15. september.', q:'Voldalen Sollia', src:'https://www.sollia-fjellstyre.no/' },
    { n:'Fjellfiske rundt Kringsæter', t:'Fisketur', cat:'fiske', k:'fiske', mo:'7-9', dur:'Heldag', lvl:'middels', d:'Over halvparten av de 39 vannene i Sel-allmenningen ligger i Kringsæter-området. Kringseterbua ligger midt i området.', q:'Kringsæter Sel', src:'https://www.dnt.no/en/Cabins/staffed-cabins/rondvassbu/Hiking-tips/Fishing-in-Rondane/' }
  ],
  dovre: [
    { n:'Viewpoint Snøhetta', t:'Kort fottur', cat:'tur', k:'utsikt', mo:'6-9', dur:'1–2 t', lvl:'lett', barn:1, d:'Lett sti fra Hjerkinn til paviljongen med utsikt mot Snøhetta.', q:'Viewpoint Snøhetta Tverrfjellhytta' },
    { n:'Moskussafari', t:'Guidet tur', cat:'tur', k:'tur', mo:'6-8', dur:'4–6 t', lvl:'middels', d:'Med guide ut til moskusen. Book på forhånd.', q:'moskussafari Dovrefjell' },
    { n:'Villreinjakt', t:'Storviltjakt', cat:'jakt', k:'jakt', sp:'Villrein', dur:'Flere dager', lvl:'krevende', d:'Krever tildelt kort – søk i god tid.', q:'Snøhetta villreinområde' },
    { n:'Rypejakt på Dovrefjell', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'krevende', d:'Jaktkort hos fjellstyret.', q:'Hjerkinn' },
    { n:'Vålåsjøen', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'lett', barn:1, d:'Tilrettelagt for rullestol, med båt. Årer og tollepinner hentes og leveres på Dovrefjell Lodge.', q:'Vålåsjøen Dovre', src:'https://www.dovre-fjellstyre.no/fiske' },
    { n:'Isfiske på Dovre', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'1-4', dur:'3–5 t', lvl:'lett', barn:1, d:'Ørret, røye og harr gjennom isen, med håndsnøre, pilk eller agn. Barn under 16 fisker gratis med stang, og det finnes familiekort.', q:'Dombås', src:'https://www.dovre-fjellstyre.no/fiske' }
  ],
  femund: [
    { n:'Isfiske etter røye på Femunden', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'3-4', dur:'Heldag', lvl:'lett', d:'Senvinterens klassiker – lyse dager og røye på isen. Sjekk isen lokalt.', q:'Femunden' },
    { n:'Kanotur i Femundsmarka', t:'Padling', cat:'tur', k:'sjo', mo:'6-9', dur:'Flere dager', lvl:'middels', d:'Vann i vann gjennom nasjonalparken.', q:'Femundsmarka nasjonalpark' },
    { n:'M/S Fæmund II', t:'Båttur', cat:'kultur', k:'sjo', mo:'6-8', dur:'Dagstur', lvl:'lett', barn:1, d:'Historisk båt på Femunden.', q:'Fæmund II' },
    { n:'Rypejakt rundt Femunden', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'middels', d:'Jaktkort på inatur.no eller hos fjellstyret.', q:'Femund' },
    { n:'Harr i Sømåa', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-10', dur:'Halvdag', lvl:'middels', d:'Harrfiske i Sømåa, Gløta og ved Isterfossen – også i høstens fredningstid for ørret. Ta med maks to harr om dagen, høyst én over 38 cm.', q:'Sømåa Engerdal', src:'https://www.engerdal-fjellstyre.no/fiske' }
  ],
  roros: [
    { n:'Rusletur i Bergstaden', t:'Bytur', cat:'kultur', k:'tur', mo:'1-12', dur:'2–3 t', lvl:'lett', barn:1, d:'Trehus, slagghauger og kirka – vakrest i kald vintersol.', q:'Røros sentrum' },
    { n:'Rørosmartnan', t:'Marked', cat:'kultur', k:'tur', mo:'2', dur:'Dagstur', lvl:'lett', barn:1, d:'Vintermarked med hester og boder i februar.', q:'Rørosmartnan' },
    { n:'Olavsgruva', t:'Omvisning', cat:'kultur', k:'kultur', mo:'6-8', dur:'1–2 t', lvl:'lett', barn:1, d:'Gruvemuseum under jorda. Sjekk omvisningstider.', q:'Olavsgruva' },
    { n:'Skitur rundt Røros', t:'Langrenn', cat:'ski', k:'ski', mo:'12-4', dur:'2–4 t', lvl:'lett', d:'Kjørte løyper rett fra byen.', q:'Røros skiløyper' }
  ],
  jotunheimen: [
    { n:'Besseggen', t:'Topptur', cat:'tur', k:'utsikt', mo:'6-9', dur:'6–8 t', lvl:'krevende', d:'Båt fra Gjendesheim til Memurubu og gå tilbake over eggen.', q:'Besseggen' },
    { n:'Båttur på Gjende', t:'Båttur', cat:'kultur', k:'sjo', mo:'6-9', dur:'2–3 t', lvl:'lett', barn:1, d:'Gjendesheim–Memurubu–Gjendebu på den grønne sjøen.', q:'Gjendebåten Gjendesheim' },
    { n:'Ørretfiske i Gjende', t:'Fiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'Halvdag', lvl:'lett', d:'Fra land rundt Gjendesheim.', q:'Gjende' },
    { n:'Dorging på Lemonsjøen', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Rundt 5000 merkede ørret settes ut hvert år. Båter fra Lemonsjø fjellstue, motor inntil 10 hk.', q:'Lemonsjø fjellstue', src:'https://www.vaga-fjellstyre.no/fiske' },
    { n:'Isfiske etter røye på Flatningen', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'1-4', dur:'Heldag', lvl:'middels', d:'Kjent for isfiske etter røye, og for dorging om sommeren. Gapahuk på holmen. Sjekk redskapsreglene hos Vågå fjellstyre.', q:'Flatningen Vågå', src:'https://www.vaga-fjellstyre.no/fiske' },
    { n:'Tjønna ved Grov camping', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'2 t', lvl:'lett', barn:1, d:'Tilrettelagt med rampe, ny brygge og toalett.', q:'Grov camping Sjodalen', src:'https://www.vaga-fjellstyre.no/fiske' },
    { n:'Robåt på Melingen', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Ørretvann med båt i nøkkelboks, booket på inatur.no.', q:'Melingen Vågå', src:'https://www.vaga-fjellstyre.no/fiske' }
  ],
  vidda: [
    { n:'Rallarvegen på sykkel', t:'Sykkeltur', cat:'tur', k:'tur', mo:'7-9', dur:'Heldag', lvl:'middels', d:'Haugastøl–Finse langs Bergensbanen, og tog tilbake.', q:'Rallarvegen Haugastøl' },
    { n:'Påsketur på vidda', t:'Langrenn', cat:'ski', k:'ski', mo:'2-4', dur:'Heldag', lvl:'middels', d:'Fra Haugastøl eller Finse mot Krækkja. Vær forberedt på fjellvær.', q:'Haugastøl' },
    { n:'Fiske på vidda', t:'Fiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'Heldag', lvl:'middels', d:'Fjellørret i tusenvis av vann.', q:'Hardangervidda fiske' },
    { n:'Rypejakt på Hardangervidda', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'krevende', d:'Jaktkort hos fjellstyrene.', q:'Hardangervidda' },
    { n:'Villreinjakt', t:'Storviltjakt', cat:'jakt', k:'jakt', sp:'Villrein', dur:'Flere dager', lvl:'krevende', d:'Krever tildelt kort – søk i god tid.', q:'Hardangervidda villrein' }
  ],
  hardanger: [
    { n:'Vøringsfossen', t:'Utsiktspunkt', cat:'tur', k:'utsikt', mo:'5-10', dur:'1 t', lvl:'lett', barn:1, d:'Gangbro og utsiktsplattformer over juvet.', q:'Vøringsfossen' },
    { n:'Trolltunga', t:'Topptur', cat:'tur', k:'utsikt', mo:'6-9', dur:'10–12 t', lvl:'krevende', d:'Lang og tung dagstur. Start tidlig.', q:'Trolltunga' },
    { n:'Fruktblomstring i Lofthus', t:'Fottur', cat:'tur', k:'tur', mo:'5', dur:'2–3 t', lvl:'lett', barn:1, d:'Frukthagene i blomst langs fjorden.', q:'Lofthus Hardanger' },
    { n:'Hardangervidda Natursenter', t:'Museum', cat:'kultur', k:'kultur', mo:'4-10', dur:'2 t', lvl:'lett', barn:1, d:'Om vidda, villreinen og fjorden.', q:'Hardangervidda Natursenter Eidfjord' }
  ],
  gausta: [
    { n:'Gaustatoppen fra Stavsro', t:'Topptur', cat:'tur', k:'utsikt', mo:'6-9', dur:'3–4 t', lvl:'middels', d:'Utsikt over en sjettedel av Norge i klarvær.', q:'Stavsro Gaustatoppen' },
    { n:'Krossobanen', t:'Taubane', cat:'kultur', k:'utsikt', mo:'1-12', dur:'1–2 t', lvl:'lett', barn:1, d:'Opp fra Rjukan og ut i sola. Sjekk åpningstider.', q:'Krossobanen Rjukan' },
    { n:'Vemork', t:'Museum', cat:'kultur', k:'kultur', mo:'5-9', dur:'2–3 t', lvl:'lett', barn:1, d:'Tungtvannet og sabotasjen. Sjekk åpningstider.', q:'Vemork Norsk Industriarbeidermuseum' }
  ],
  hvaler: [
    { n:'Krabbefiske med barnebarna', t:'Familietur', cat:'fiske', k:'fiske', mo:'6-8', dur:'2 t', lvl:'lett', barn:1, d:'Snøre og agn fra brygga – lov selv i nullfiskeområdet.', q:'Skjærhalden Hvaler' },
    { n:'Gamlebyen i Fredrikstad', t:'Bytur', cat:'kultur', k:'kultur', mo:'1-12', dur:'2–3 t', lvl:'lett', barn:1, d:'Festningsby med voller, ferje og kafeer.', q:'Gamlebyen Fredrikstad' },
    { n:'Kyststi i Ytre Hvaler', t:'Fottur', cat:'tur', k:'tur', mo:'4-10', dur:'2–4 t', lvl:'lett', d:'Svaberg og havstrand i nasjonalparken.', q:'Ytre Hvaler nasjonalpark' }
  ],
  sorlandet: [
    { n:'Makrellfiske', t:'Fiske', cat:'fiske', k:'sjo', mo:'7-8', dur:'2–3 t', lvl:'lett', barn:1, d:'Fra båt eller brygge – ofte rask napp.', q:'Lillesand gjestehavn' },
    { n:'Dyreparken', t:'Familiedag', cat:'kultur', k:'tur', mo:'6-8', dur:'Heldag', lvl:'lett', barn:1, d:'Dyr og Kardemomme by.', q:'Dyreparken Kristiansand' },
    { n:'Båttur i Blindleia', t:'Båttur', cat:'kultur', k:'sjo', mo:'6-8', dur:'Halvdag', lvl:'lett', barn:1, d:'Gjennom den smale skjærgårdsleia.', q:'Blindleia' }
  ],
  laerdal: [
    { n:'Flåmsbana', t:'Togtur', cat:'kultur', k:'kultur', mo:'1-12', dur:'2 t', lvl:'lett', barn:1, d:'Fra fjorden til fjellet, hele året.', q:'Flåmsbana' },
    { n:'Fjordcruise på Nærøyfjorden', t:'Båttur', cat:'kultur', k:'sjo', mo:'1-12', dur:'2–3 t', lvl:'lett', barn:1, d:'Flåm–Gudvangen gjennom verdensarvfjorden.', q:'Nærøyfjorden Flåm' },
    { n:'Borgund stavkyrkje', t:'Kulturminne', cat:'kultur', k:'kultur', mo:'5-9', dur:'1 t', lvl:'lett', d:'Den best bevarte stavkirken.', q:'Borgund stavkyrkje' },
    { n:'Laksefiske i Lærdalselva', t:'Laksefiske', cat:'fiske', k:'fiske', mo:'6-8', dur:'Heldag', lvl:'middels', laks:1, d:'Sjekk om elva er åpen i år, og kjøp kort i god tid.', q:'Lærdalselva' }
  ],
  geiranger: [
    { n:'Dalsnibba', t:'Utsiktspunkt', cat:'tur', k:'utsikt', mo:'6-9', dur:'1–2 t', lvl:'lett', barn:1, d:'Kjør opp til 1500 moh og se rett ned i fjorden.', q:'Dalsnibba' },
    { n:'Ørnesvingen', t:'Utsiktspunkt', cat:'tur', k:'utsikt', mo:'5-10', dur:'Kort stopp', lvl:'lett', barn:1, d:'Geiranger og De syv søstre fra oven.', q:'Ørnesvingen' },
    { n:'Fjordbåt på Geirangerfjorden', t:'Båttur', cat:'kultur', k:'sjo', mo:'5-9', dur:'1–2 t', lvl:'lett', barn:1, d:'Forbi fossene i verdensarvfjorden.', q:'Geirangerfjorden' },
    { n:'Trollstigen', t:'Utsiktspunkt', cat:'tur', k:'utsikt', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Hårnålssvinger og plattform over dalen.', q:'Trollstigen' }
  ],
  gaula: [
    { n:'Laksefiske i Gaula', t:'Laksefiske', cat:'fiske', k:'fiske', mo:'6-8', dur:'Heldag', lvl:'middels', laks:1, d:'En av landets beste lakseelver. Sjekk årets regler.', q:'Gaula Støren' },
    { n:'Nidarosdomen', t:'Kulturminne', cat:'kultur', k:'kultur', mo:'1-12', dur:'1–2 t', lvl:'lett', barn:1, d:'Nordens største middelalderkatedral.', q:'Nidarosdomen' },
    { n:'Elgjakt i Trøndelag', t:'Storviltjakt', cat:'jakt', k:'jakt', sp:'Elg', dur:'Flere dager', lvl:'middels', d:'Krever plass på et jaktlag.', q:'Gauldal' }
  ],
  hitra: [
    { n:'Havfiske fra båt', t:'Havfiske', cat:'fiske', k:'sjo', mo:'3-10', dur:'Halvdag', lvl:'middels', d:'Torsk, sei og kveite. Lei båt på en fiskecamp.', q:'fiskecamp Hitra' },
    { n:'Hjortejakt på Hitra', t:'Storviltjakt', cat:'jakt', k:'jakt', sp:'Hjort', dur:'Flere dager', lvl:'middels', d:'Mye hjort. Jakt leies ofte ut med overnatting.', q:'Hitra hjortejakt' },
    { n:'Fiskeværet Sula', t:'Båttur', cat:'kultur', k:'sjo', mo:'5-9', dur:'Dagstur', lvl:'lett', d:'Lite fiskevær ytterst på Frøya.', q:'Sula Frøya' }
  ],
  lyse: [
    { n:'Preikestolen', t:'Fottur', cat:'tur', k:'utsikt', mo:'5-10', dur:'4 t', lvl:'middels', d:'600 meter rett ned i Lysefjorden.', q:'Preikestolen' },
    { n:'Kjerag', t:'Topptur', cat:'tur', k:'utsikt', mo:'6-9', dur:'5–6 t', lvl:'krevende', d:'Bratt og lang, med Kjeragbolten.', q:'Kjerag' },
    { n:'Fjordcruise på Lysefjorden', t:'Båttur', cat:'kultur', k:'sjo', mo:'1-12', dur:'3 t', lvl:'lett', barn:1, d:'Preikestolen sett fra fjorden.', q:'Lysefjorden cruise' }
  ],
  saltstraumen: [
    { n:'Fiske i Saltstraumen', t:'Fiske', cat:'fiske', k:'fiske', mo:'1-12', dur:'2–4 t', lvl:'lett', barn:1, tide:1, d:'Sei, torsk og steinbit fra land. Fisk ved strømskiftet.', q:'Saltstraumen' },
    { n:'Nordlys over Saltstraumen', t:'Nordlys', cat:'nordlys', k:'nordlys', mo:'9-3', dur:'Kveld', lvl:'lett', d:'Vekk fra bylyset i Bodø.', q:'Saltstraumen' },
    { n:'Kjerringøy handelssted', t:'Kulturminne', cat:'kultur', k:'kultur', mo:'6-8', dur:'2–3 t', lvl:'lett', barn:1, d:'Historisk handelssted ved havet.', q:'Kjerringøy handelssted' }
  ],
  lofoten: [
    { n:'Skreifiske', t:'Havfiske', cat:'fiske', k:'sjo', mo:'1-4', dur:'Halvdag', lvl:'middels', tide:1, d:'Lofotfisket – bli med på fisketur fra Henningsvær eller Svolvær.', q:'Henningsvær' },
    { n:'Nordlys i Lofoten', t:'Nordlys', cat:'nordlys', k:'nordlys', mo:'9-3', dur:'Kveld', lvl:'lett', d:'Tinder, hav og nordlys.', q:'Lofoten' },
    { n:'Reinebringen', t:'Topptur', cat:'tur', k:'utsikt', mo:'6-9', dur:'2–3 t', lvl:'krevende', d:'Bratte steintrapper til Lofotens mest kjente utsikt.', q:'Reinebringen' },
    { n:'Lofotr vikingmuseum', t:'Museum', cat:'kultur', k:'kultur', mo:'6-8', dur:'2–3 t', lvl:'lett', barn:1, d:'Høvdinghallen på Borg.', q:'Lofotr vikingmuseum' },
    { n:'Rusletur i Nusfjord', t:'Fiskevær', cat:'kultur', k:'tur', mo:'1-12', dur:'1–2 t', lvl:'lett', barn:1, d:'Et av landets best bevarte fiskevær.', q:'Nusfjord' }
  ],
  tromso: [
    { n:'Nordlystur på Kvaløya', t:'Nordlys', cat:'nordlys', k:'nordlys', mo:'9-3', dur:'Kveld', lvl:'lett', d:'Kjør ut av byen og vent på lyset.', q:'Kvaløya Tromsø' },
    { n:'Fjellheisen', t:'Taubane', cat:'tur', k:'utsikt', mo:'1-12', dur:'1–2 t', lvl:'lett', barn:1, d:'Utsikt over Tromsø.', q:'Fjellheisen Tromsø' },
    { n:'Fjordfiske', t:'Havfiske', cat:'fiske', k:'sjo', mo:'1-12', dur:'Halvdag', lvl:'middels', d:'Torsk og sei fra båt.', q:'Kvaløya Tromsø' },
    { n:'Ishavskatedralen', t:'Kulturminne', cat:'kultur', k:'kultur', mo:'1-12', dur:'1 t', lvl:'lett', barn:1, d:'Byens landemerke.', q:'Ishavskatedralen' }
  ],
  alta: [
    { n:'Nordlys i Alta', t:'Nordlys', cat:'nordlys', k:'nordlys', mo:'9-3', dur:'Kveld', lvl:'lett', d:'Nordlysbyen, ofte med tørt innlandsvær.', q:'Alta' },
    { n:'Igloohotellet Sorrisniva', t:'Opplevelse', cat:'kultur', k:'kultur', mo:'12-3', dur:'2 t', lvl:'lett', barn:1, d:'Is og snø ved Altaelva. Sjekk sesong.', q:'Sorrisniva' },
    { n:'Helleristningene i Alta', t:'Kulturminne', cat:'kultur', k:'tur', mo:'6-9', dur:'2–3 t', lvl:'lett', barn:1, d:'Verdensarv – best når snøen er borte.', q:'Alta Museum helleristninger' },
    { n:'Rypejakt på Finnmarksvidda', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'krevende', d:'Jaktkort hos Finnmarkseiendommen (FeFo).', q:'Finnmarksvidda' }
  ],
  oyerfjellet: [
    { n:'Robåt på Hornsjøen', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Fjellstyrets robåt ligger ved campingplassen nedenfor Hornsjø høyfjellshotell, med vester i servicebygget. Her kan også tilreisende fiske med garn og oter. Båt og kort på inatur.no.', q:'Hornsjø høyfjellshotell', src:'https://www.oyer-fjellstyre.no/bater' },
    { n:'Neråst-vatnet', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'2–4 t', lvl:'lett', barn:1, d:'Robåt rett nedenfor parkeringen, vester i toalettbygget. I Øyer fisker barn og unge gratis med stang ut året de fyller 18.', q:'Neråsten Øyer', src:'https://www.oyer-fjellstyre.no/bater' },
    { n:'Gorrtjønnet', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Et mindre kjent vann med robåt ved utløpet, cirka en kilometer å gå fra Brennlia søre. Ta med egen flytevest.', q:'Gorrtjønnet Øyer', src:'https://www.oyer-fjellstyre.no/bater' },
    { n:'Langrenn rundt Hornsjø og Pellestova', t:'Langrenn', cat:'ski', k:'ski', mo:'12-4', dur:'2–4 t', lvl:'lett', barn:1, d:'Kjørte løyper i høgfjellet over Øyer. Sjekk skisporet.no.', q:'Pellestova Hafjell' },
    { n:'Rypejakt i Øyer statsallmenning', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'middels', d:'Jaktkort fra Øyer fjellstyre på inatur.no.', q:'Øyerfjellet', src:'https://www.oyer-fjellstyre.no/' }
  ],
  venabygd: [
    { n:'Isfiske på Flaksjøen', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'1-4', dur:'3–5 t', lvl:'lett', barn:1, d:'Det eneste vannet i Ringebu-allmenningene med både røye, abbor og ørret. Isfiske for alle med isfiskekort.', q:'Flaksjøen Venabygdsfjellet', src:'https://www.ringebu-fjellstyre.no/fiske' },
    { n:'Robåt på Flaksjøen', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Båten leies hos Lundes Turisthandel (Kiwi) på Venabygdsfjellet. Her kan også tilreisende fiske med garn, med eget garnkort.', q:'Lundes Turisthandel Venabygdsfjellet', src:'https://www.ringebu-fjellstyre.no/fiske' },
    { n:'Robåt på Imssjøene', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Robåter på både Nordre og Søre Imssjøen for 125 kr dagen. Book på inatur.no – låsekoden står på kvitteringen. Ta med vest.', q:'Imssjøen Ringebu', src:'https://www.ringebu-fjellstyre.no/fiske' },
    { n:'Småvann med robåt', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'lett', barn:1, d:'Åsdalstjønnene, Breitjønnene og Samtjønnene har robåter. Vann med lett adkomst får utsatt fisk på 200–500 gram hvert år.', q:'Åsdalstjønn Ringebu', src:'https://www.ringebu-fjellstyre.no/fiske' },
    { n:'Langrenn på Venabygdsfjellet', t:'Langrenn', cat:'ski', k:'ski', mo:'12-4', dur:'2–4 t', lvl:'lett', d:'Snaufjell og kjørte løyper med Rondane i horisonten. Sjekk skisporet.no.', q:'Venabu' }
  ],
  gausdalvest: [
    { n:'Valdrestjønn fiskedam', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'2–3 t', lvl:'lett', barn:1, d:'Tilrettelagt med grussti rundt vannet, fiskebrygger, benker og HC-toalett. Ved fylkesveg 2442, et par kilometer vest for Kittilbu.', q:'Valdrestjønn Kittilbu', src:'https://www.gausdal-fjellstyre.no/fiske' },
    { n:'Røye i Dunglungen og Mossjøen', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'To av fjellstyrets røyevann i Gausdal Vestfjell.', q:'Dunglungen Gausdal', src:'https://www.gausdal-fjellstyre.no/fiske' },
    { n:'Robåt på Snæra', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'7-9', dur:'Halvdag', lvl:'lett', d:'To robåter i Oppsjømyra naturreservat. Båtene kan først brukes fra 20. juni av hensyn til fuglene. 120 kr dagen på inatur.no.', q:'Oppsjømyra naturreservat', src:'https://www.gausdal-fjellstyre.no/batutleie' },
    { n:'Elvefiske i Revåa og Fjelldokka', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Rundt 40 km elv med ørret. Elvene er stengt for alt fiske 11. september–15. oktober.', q:'Revåa Gausdal', src:'https://www.gausdal-fjellstyre.no/fiske' },
    { n:'Dokkfløyvatnet', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Heldag', lvl:'middels', d:'Ørret, abbor og sik i det store magasinet. Leiebåt fra fjellstyret.', q:'Dokkfløyvatnet', src:'https://www.gausdal-fjellstyre.no/batutleie' },
    { n:'Rypejakt i Gausdal Vestfjell', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'middels', d:'Småviltkort fra Gausdal fjellstyre på inatur.no.', q:'Gausdal Vestfjell', src:'https://www.gausdal-fjellstyre.no/hytter-friluftsliv' }
  ],
  synnfjell: [
    { n:'Storvokst røye i Sæbu-Røssjøen', t:'Fiske fra båt', cat:'fiske', k:'sjo', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Fjellstyret trekker fram røya her. Godt egnet for oterfiske. Båt leies på SMS – ta med vest.', q:'Røssjøen Torpa', src:'https://www.torpa-fjellstyre.no/fiske' },
    { n:'Folungtjerna', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'2–3 t', lvl:'lett', barn:1, d:'Natursti for barn og tilrettelagt for rullestol. Barn under 16 trenger ikke fiskekort i Torpa.', q:'Folungtjerna Torpa', src:'https://www.torpa-fjellstyre.no/fiske' },
    { n:'Storlægervatnet', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'lett', d:'Fjellstyret anbefaler det for hobbyfiskeren, med fin ørret.', q:'Storlægervatnet', src:'https://www.torpa-fjellstyre.no/fiske' },
    { n:'Røssjøkolltjernet', t:'Fiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'Halvdag', lvl:'middels', d:'Fjellstyrets tips til den ivrige fiskeren. Røssjøkollhytta kan leies like ved.', q:'Røssjøkollen Torpa', src:'https://www.torpa-fjellstyre.no/fiske' },
    { n:'Isfiske i Torpa-allmenningen', t:'Isfiske', cat:'fiske', k:'isfiske', mo:'1-4', dur:'3–5 t', lvl:'lett', d:'To pilkestikker og inntil ti støkroker per kort. De fleste vannene ligger en kort tur fra bilvegen. Ikke lov på Synnfjell sameies vann.', q:'Torpa statsallmenning', src:'https://www.torpa-fjellstyre.no/fiske' },
    { n:'Sikfiske i Lenna', t:'Fiske', cat:'fiske', k:'fiske', mo:'10', dur:'Halvdag', lvl:'lett', d:'Gratis fiske etter sik hele året, og i oktober også med garn og håv. Kontakt fjellstyret først. Ørret skal settes ut igjen.', q:'Lenna Torpa', src:'https://www.torpa-fjellstyre.no/fiske' },
    { n:'Langrenn på Synnfjell', t:'Langrenn', cat:'ski', k:'ski', mo:'12-4', dur:'2–4 t', lvl:'lett', d:'Kjørte løyper i lett skogsfjell. Sjekk skisporet.no.', q:'Synnfjellporten' }
  ],
  gala: [
    { n:'Vulutjønnene', t:'Fiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'Halvdag', lvl:'middels', d:'Fremre og Indre Vulutjønn har ørret og røye av bra størrelse. Parker ved Kvamsnysetra eller Fryvollan langs Peer Gynt setervei og gå et kort stykke.', q:'Vulutjønn', src:'https://www.vulufjell-fjellstyre.no/fiske' },
    { n:'Børkdalen', t:'Fisketur', cat:'fiske', k:'fiske', mo:'7-9', dur:'Heldag', lvl:'middels', d:'Et par timers gange inn – for den som vil ha vannet for seg selv. Ørretbestandene i Fron-allmenningen er gjennomgående gode.', q:'Børkdalen Fron', src:'https://fron-fjellstyre.org/fiske/' },
    { n:'Vegnære vann ved Slangen', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'6-9', dur:'2–4 t', lvl:'lett', barn:1, d:'Vann og elver rett ved vegen. Sik i Slangen og Olstappen, ørret overalt.', q:'Olstappen', src:'https://fron-fjellstyre.org/fiske/' },
    { n:'Langrenn på Gålå', t:'Langrenn', cat:'ski', k:'ski', mo:'12-4', dur:'2–4 t', lvl:'lett', barn:1, d:'Kjørte løyper på snaufjellet med utsikt mot Jotunheimen. Sjekk skisporet.no.', q:'Gålå' }
  ],
  folldal: [
    { n:'Sandtjønna i Einunndalen', t:'Fiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'Heldag', lvl:'middels', d:'Grunt vann med fast mark rundt hele, kjent for ørret av god størrelse og kvalitet. Fjellstyret har en åpen fiskebu her.', q:'Sandtjønna Folldal', src:'https://www.folldal-fjellstyre.no/fiske' },
    { n:'Rundtjønna ved Borkhussætra', t:'Familiefiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'2 t', lvl:'lett', barn:1, d:'Lett tilgang og nesten garantert fangst – mye småfisk. Fjellstyrets tips for barnefamilier.', q:'Borkhussætra Folldal', src:'https://www.folldal-fjellstyre.no/fiske' },
    { n:'Elvefiske i Einunna', t:'Fiske', cat:'fiske', k:'fiske', mo:'7-9', dur:'Halvdag', lvl:'middels', d:'Rolige meandre, kulper og strykpartier. Ørret, og harr i nedre del. Større fisk står i de dype, rolige partiene.', q:'Einunndalen', src:'https://www.folldal-fjellstyre.no/fiske' },
    { n:'Kvittjønnin', t:'Fisketur', cat:'fiske', k:'fiske', mo:'7-9', dur:'Heldag', lvl:'middels', d:'Tre sammenhengende vann mot Dovre-grensa, med mange nes og viker. Det er tatt ørret over kiloen.', q:'Flåmsætran Folldal', src:'https://www.folldal-fjellstyre.no/fiske' },
    { n:'Rypejakt i Folldal', t:'Småviltjakt', cat:'jakt', k:'jakt', sp:'Lirype og fjellrype', dur:'Heldag', lvl:'krevende', d:'Jaktkort hos Folldal fjellstyre.', q:'Folldal statsallmenning' }
  ]
};
