# The Hollow Forest — Game Design Document

Status: ontwerpbaseline 0.1, gebaseerd op eerdere expliciete ontwerpkeuzes en inspectie van v56 DEV (24 december 2026). Dit document is ter review; nieuwe voorstellen zijn geen vastgestelde canon.

## 1. Visie en doel

Een atmosferische, zijwaarts gespeelde Jedi Metroidvania waarin een onbekende Jedi de Force ontdekt en leert beheersen. De kern is niet maximale vernietigingskracht, maar het leren voelen, doseren en combineren van krachten om een mysterieuze wereld te doorgronden. De speler ontdekt zelf hoe de omgeving werkt. De identiteit van de Jedi en de uiteindelijke verhaallijn zijn nog niet volledig vastgelegd; voeg geen bekende personages of nieuwe lore toe zonder ontwerpbesluit.

Ontwerppijlers:
- Ontdekking door observatie en experiment, niet door tekstuele puzzeloplossingen.
- Fysieke, geleidelijk opgebouwde Force: gewicht, traagheid, inspanning en terugkoppeling.
- Een samenhangende wereld met eigen sfeer per gebied, verbonden routes en terugkeer naar eerder bezochte plaatsen.
- Vaardigheidsontwikkeling: nieuwe vermogens worden verdiend door betekenisvolle beheersing.
- Cinematische monochrome presentatie met selectieve gouden Force-accenten; geen generieke kleurrijke actiegame.

## 2. Wereld en voortgang

Vastgestelde richting: Metroidvania, verbonden gebieden zonder laadschermen, meerdere routes, verborgen doorgangen en backtracking. Nieuwe vermogens openen eerder onbereikbare routes. Elk gebied krijgt eigen licht, audio, flora en muziekidentiteit binnen de monochrome beeldtaal. Dit is een ontwerpdoel, geen claim dat v56 alle routes al bevat.

Geobserveerde DEV-scènes in v56, in menuvolgorde:
1. Awakening — introductie/ontwaken van het personage.
2. The Hollow Forest — bosgebied.
3. First gate — eerste poort.
4. The Forgotten Ruins — ruïnes.
5. Hall of Pillars — zuilenruimte.
6. The Broken Passage — passage.
7. The Inner Balance I — eerste meditatieproef.
8. The Inner Balance II — tweede meditatieproef.
9. The Chamber of Balance — toepassing van Lift en gewichtsbalans.
10. Golden gate (open) — testtoestand van geopende poort, niet noodzakelijk een afzonderlijk level.

De uiteindelijke kaart, einddoel, verhaalbeats, eventuele tegenstanders en omvang zijn open ontwerpvragen. Geen automatische uitbreiding naar combat, RPG-loot of andere genres.

## 3. Besturing (contract)

| Input | Betekenis |
| --- | --- |
| A/D of links/rechts | Bewegen |
| Spatie | Springen |
| Linkermuisklik | Force-doel kiezen |
| Q vasthouden | Force Pull |
| E vasthouden | Force Push |
| F + A/D | Fysiek vastpakken en bewegen |
| W | Force Lift, na vrijspelen |
| L | Lichteffecten schakelen |
| M | Muziek schakelen |
| N | Geluidseffecten schakelen |
| F2 | DEV-navigatie, alleen ontwikkelversie |

R-restart is bewust verwijderd. Behoud bestaande toetsen en betekenis in alle gebieden. Nieuwe toetsen mogen worden toegevoegd na beoordeling. In meditatie is klikken selectie, niet de primaire manier om stenen te verplaatsen. In v56 is er nog pointer-selectielogica met een intern veld drag; dat is geen bewijs dat slepen als gameplay gewenst is.

## 4. Force-mechanics

Push en Pull: gericht op geselecteerd object, kracht groeit bij vasthouden; geen instant-impuls. Object en uitvoerder tonen zichtbare inspanning/trilling. Objectmassa en traagheid moeten voelbaar zijn. Fysiek verplaatsen blijft een aparte mogelijkheid.

Lift: wordt na de meditatieproeven vrijgespeeld. W bouwt lift op; massa beïnvloedt gedrag. In de Chamber is er begrenzing van bereik, stijgsnelheid en hoogte, en een strain/exhaustion-mechanisme. Deze waarden zijn afstelbaar; niet stilzwijgend verwijderen.

Force Resonance: gravity distortion, aantrekking van particles en organische aura. Geen stippellijnen of selectiekaders. Visuele terugkoppeling maakt selectie, krachtopbouw en inspanning leesbaar zonder de wereld tot een technische UI te reduceren.

Een Force-poging zonder selectie of buiten bereik krijgt een korte gouden rimpel bij het personage met respectievelijk ‘Kies een Force-doel’ of ‘Buiten bereik’. De melding gebruikt dezelfde bereikregels als de Force, verdwijnt zodra de oorzaak is opgelost en verschijnt per oorzaak één keer zolang de Force-toetsen ingedrukt blijven.

## 5. Inner Balance / The Art of Control

Ontwerpbesluit: de eerdere muis-sleepproeven waren te gemakkelijk. De uitdaging moet voortkomen uit toetsenbediening, dosering, timing en meerdere gelijktijdige fysieke variabelen, niet alleen het vinden van een positie. Gouden cirkels moeten leven als golven in water. De personage-asset en belichting zijn belangrijk voor de uitstraling.

Geobserveerde v56-implementatie:
- Inner Balance I begint met één steen, gevolgd door twee stenen met verschillende massa.
- Inner Balance II gebruikt vier stenen met massa 1, 2, 3 en 4.
- W verhoogt liftvermogen van de actieve steen; zonder W neemt het vermogen af. Q/E veranderen horizontale positie ten opzichte van het centrum.
- Hoogte, verticale en horizontale snelheid, onderlinge afstand en totale torque bepalen stabiliteit. Het platform helt dynamisch onder invloed van torque.
- De code verlangt 240 stabiele updates; instabiliteit laat de voortgang teruglopen. Na afronding wordt Lift vrijgespeeld en volgt de Chamber.
- De gouden rimpels worden procedureel geanimeerd met uitzettende, vervormende ringen.
- Eerdere conversatie noemt The Art of Levitation en The Art of Harmony; de v56 DEV-menu-items heten Inner Balance I/II. Definitieve publieke naamgeving nog bevestigen.

Acceptatie: geen triviale drag-and-drop; speler moet actief kracht doseren, meerdere stenen beheren en balans behouden. Feedback moet begrijpelijk zijn zonder de oplossing te verklappen. Moeilijkheid moet voortkomen uit beheersing, niet onvoorspelbare input. Speeltest nodig; de huidige implementatie is geen bewijs dat de moeilijkheid al goed is.

## 6. The Chamber of Balance

Geobserveerd in v56: vijf stenen (massa 1–5), drie hefplatforms met doelbelasting 4, 5 en 6. De speler gebruikt Lift, Push en Pull om de gewichten te verdelen. Correcte platformhoogten lijnen de doorgangen voor een horizontale grendel uit; de grendel kan vervolgens de poort ontgrendelen. Overbelasting kan na een waarschuwing leiden tot kantelen en afwerpen van stenen. De grendel kan platformen vastzetten. Het ontwerp combineert ruimtelijk inzicht, gewichtsverdeling en beheersing van Force. Exacte waarden zijn tuning, geen onveranderlijke canon.

## 7. Art direction en audio

- Monochrome wereld, sterke silhouetten, diepte, contrast, mist en organische omgevingsdetails.
- Goud/geel als betekenisvol accent voor Force, meditatie en relevante belichting; geen willekeurige kleuruitbreiding.
- Gebruik de bestaande karakterasset als visuele referentie; niet vervangen door een generieke stickfigure of een afwijkend personage zonder review.
- In Awakening herstelt het personage eerst zijn oriëntatie, steunt op een hand, zet een voet onder zich en richt zich op vanuit een hurk. Het monochrome licht en het uitzoomen brengen de gewichtsverplaatsing in beeld en lopen over in de normale spelcamera.
- Hetzelfde karakterrig gebruikt stappen op basis van afgelegde afstand en afzonderlijke houdingen voor rust, afzet, daling, landing, fysiek duwen en trekken, en Force Push, Pull en Lift. De cape volgt de schouder en reageert vertraagd op beweging en wind.
- Force-effecten moeten dynamisch en organisch zijn. De meditatiegolven gedragen zich visueel als waterrimpels.
- Gebiedsspecifieke muziek en omgevingsgeluid. De modulaire build speelt Awakening één keer. Het bos en de eerste poort, de ruïnes tot en met The Broken Passage, en de Balance-proeven met hun Chamber hebben elk een eigen lus. Bij een gebiedswissel lopen de stukken in 2,5 seconden in elkaar over. Gebieden die hetzelfde stuk delen laten de lus doorlopen.
- De modulaire build speelt de soundtrack en Force-samples ook af als `index.html` rechtstreeks vanaf schijf wordt geopend.
- M schakelt muziek en N schakelt effecten. De muziekbus dempt de soundtrack met 6 dB voor de basismix, zakt tijdens actieve Force en de uitklank ongeveer 8 dB verder terug en geeft korte, luide effecten zoals poortmechanieken tijdelijk voorrang. De definitieve volumebalans vraagt een luistertest.
- In de modulaire build begint de doorlopende Force-resonantie zodra een geldige Force-actie kracht levert. De resonantie blijft lopen zolang een toepasselijke Force-toets ingedrukt is. Bij de laatste losgelaten toets gaat de lus met een korte crossfade over in één uitdovende outro. In de wereld tellen Q en E mee, bij Lift en tijdens de meditatie telt ook W mee. Focusverlies en scènewissels beëindigen de feedback zonder outro. N schakelt deze effecten mee.
- De Force-lus, outro en procedurele terugval krijgen een gain van 0,5 vóór de effectenmix.

## 8. Puzzeldesign en toegankelijkheid

Puzzels communiceren via omgeving, vorm, beweging, geluid en gevolgen van acties. Geen tekst die de oplossing vertelt. Bedieningsinformatie en DEV-hulpmiddelen zijn niet hetzelfde als puzzeloplossingen. Introduceer nieuwe mechanics in een beheersbare situatie en combineer ze later. Vermijd onherstelbare puzzeltoestanden; herstelbaarheid is een voorgesteld acceptatiecriterium, nog te testen.

## 9. Technische baseline en regressies

v56 DEV is een zelfstandig HTML-bestand met canvas-rendering, inline JavaScript/CSS, embedded assets en Web Audio. De interne titel noemt nog v0.54 DEV; bestandsnaam is v56. De originele bytes moeten als historische baseline worden bewaard. De broncode is nog niet geïmporteerd in GitHub.

Refactor zonder gedragswijziging: behoud assetkwaliteit, render-volgorde, timing, input, physics, audio en DEV-scènes. Test intro, alle F2-sprongen, bewegen/springen, selectie, Push/Pull, fysieke interactie, beide meditatieproeven, Lift-unlock, strain, Chamber en gouden poort. Test ook muziek/effecten en lichtschakelaars. Browser-playtests zijn nog niet uitgevoerd voor deze documentatie.

## 10. Ontwerpregie en wijzigingsproces

- Vastgesteld: expliciete keuzes van de maker, zoals monochroom, Force-opbouw, consistente controls, organische resonance, Metroidvania-richting en uitdagendere meditatie.
- Geobserveerd: huidige code en assets; implementatie kan afwijken van intentie.
- Voorgesteld: nieuwe ideeën of kwaliteitscriteria, nog geen canon.
- Open: ontbrekende verhaal- of ontwerpbesluiten.

Iedere feature-PR benoemt doel, geraakte ontwerppijlers, gewijzigde mechanics, eventuele afwijkingen van dit document, testbewijs en open vragen. Bij een bewuste koerswijziging eerst het ontwerpbesluit vastleggen en laten beoordelen. Geen automatische merge van ontwerpwijzigingen. Onderhoud dit document en een changelog samen met de code.

## 11. Bronnen en beperkingen

Eerdere projectgesprekken 'tristan spel' (gedeeltelijk teruggevonden) en inspectie van het originele The-Hollow-Forest-v56-dev.html. Niet alle historische beslissingen zijn teruggevonden; deze baseline is daarom ter bevestiging en geen volledige reconstructie. Waar naamgeving of ontwerpstatus onzeker is, staat dit expliciet vermeld.
