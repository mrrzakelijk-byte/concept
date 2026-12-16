# Yume Ramen — overdracht aan klant

## Inhoud
- Zeven bestaande HTML-pagina's: home, menukaart, product, winkelwagen, adres/afrekenen, bevestiging en bestelstatus.
- Extra `HTML/betaalkeuze.html` voor selectie van betaalmethodes.
- `style.css`, `script.js`, `translations.js` en `assets/yume-seal.svg`.
- `api/*.php`: prijzen, welkomstkorting, bestellen en simulatie.
- Bronbestanden (`onderzoek.md`, `styleguide.md`, `FOTOBRONNEN.md`, `VIDEO_BRON.md`, `BETAAL_LOGOS.md`).

## Wat werkt
- Menukaart, winkelwagen, responsive ontwerp en taalkeuze NL/EN/JP.
- Postcode+huisnummer via PDOK met handmatige correctie.
- 15% korting op de eerste bestelling op basis van eerder gebruikte gehashte e-mail, telefoonnummer of bezorgadres. Server berekent de prijzen.
- Betaalkeuze met echte externe merkiconen. De betaalbevestiging is **geen echte betaaltransactie**. Geen geld wordt afgeschreven, en er worden geen echte bestellingen naar een restaurant verstuurd.

## Wat nog nodig is vóór echte klanten
- Een echte betaalprovider en verwerking van bevestigde betalingen.
- Een bestel-/keukensysteem en echte bestelstatus, afhaal- en bezorggegevens.
- Privacyverklaring/AVG, toestemming en bewaartermijn, beveiligde server, HTTPS, logs en foutafhandeling.
- Accountverificatie / antifraude voor de korting; ander e-mailadres, ander nummer en ander adres kunnen opnieuw als eerste klant worden gezien.
- Productfoto’s vervangen door foto’s van de echte gerechten. Bronnen en licenties controleren.
- Betaalmerklogo’s en weergave controleren op merkrichtlijnen.

## Installatie
1. Pak de ZIP uit en open `DUO-LINGO` in PhpStorm.
2. Vereist PHP 8.1+ met `pdo_sqlite`. Start vanuit de projectmap: `php -S 127.0.0.1:8000`.
3. Open http://127.0.0.1:8000/HTML/index.html. **Open niet rechtstreeks via file://** en gebruik geen GitHub Pages voor de PHP-functies.
4. Het bestand `private-data/orders.sqlite` wordt automatisch gemaakt bij de eerste bestelling. Deze database nooit uploaden naar GitHub.
5. Voor een webserver: zet `YUME_DB_PATH` buiten de publieke webmap, configureer `YUME_IDENTITY_SECRET` als veilig geheim en zet HTTPS aan.

## GitHub-overdracht
De code staat in de map `DUO-LINGO` als afzonderlijke bestanden. Voeg deze map toe aan een repository, maar commit nooit persoonsgegevens, servergeheimen of SQLite-databases.
