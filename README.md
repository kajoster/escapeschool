# Escape School

Isometrinen 3D-palikkapeli, jossa karataan jälki-istunnosta. Peli on englanniksi. Osa [Pierupoikien Pelihallia](https://pierupojat.fi/).

Pelaa: https://pierupojat.fi/escapeschool/

- **Tarina:** heräät, syöt aamupalan ja menet kouluun, ja joudut jälki-istuntoon. Kymmenen huonetta, joka huone vaikeampi. Etsi avaimet ja mene vihreästä ovesta. Lopuksi pääset kotiin, ja seuraavana koulupäivänä opettajat ovat nopeampia.
- **Aamu kotona:** äiti ja isä pyytävät lähtemään kouluun. Jos et ole ulkona 10 sekunnissa, he suuttuvat ja juoksevat perään. Kiinni jäänyt pääsee takaisin sänkyyn ja yrittää uudelleen, eikä se vie yritystä.
- **Opettajat:** punaiset silmät ja karttakeppi, jota he napauttavat omaan kämmeneensä. Punainen keila näyttää, mihin opettaja näkee. Väkivaltaa ei ole: kiinni jääneen opettaja taluttaa takaisin tuoliin, ja huone alkaa alusta.
- **Yritykset:** joka huoneeseen on 10 yritystä. Kun ne loppuvat, on taas aamu ja peli alkaa alusta. Kolikot ja varusteet säilyvät.
- **Kauppa:** kolikoilla saa varusteita (Speed Shoes, TURBO Speed Shoes, Sneaky Socks, Can of Beans, Key Magnet) ja kertakäyttöisiä apuvälineitä (lennokki, donitsi, herätyskello, hajupilvi, pahvilaatikko, kulkulupa). Jokaisen huoneen voi läpäistä ilman niitä.
- **Kaverit:** enintään 10 pelaajaa samassa huoneessa. Kiinni jääneen kaverin vapauttaa koskettamalla, ja apuvälineitä voi antaa toiselle. Jokainen kaveri tuo joukkueelle 10 yritystä lisää. Koodi on kaksi sanaa, kuten FUNNY TIGER.
- **Tekoälykaverit:** valikosta 0–3 (Robo Pip, Robo Dot, Robo Zip), oletuksena kaksi. Ne yrittävät itsekin paeta, hakevat enintään puolet avaimista, avaavat portin, varoittavat, houkuttelevat opettajan pois, antavat epäonnistumisen jälkeen apuvälineen ja pelastavat kiinni jääneen. Botin kiinni jääminen ei vie yritystä.
- **Puhelin:** vasen peukalo ohjaa, napit oikealla. **Tietokone:** nuolet tai WASD, välilyönti hyppää, F pieru, E kyyry ja piilo, R apuväline, T vaihda väline, G anna kaverille, Q ja 1–6 äänet, K kauppa, rulla zoomaa.

## Muokkaaminen

Peli on pelkkiä staattisia tiedostoja, eikä sitä tarvitse kääntää. Kokeile omalla koneella: `python3 -m http.server`.

- `js/tasot.js`: huoneet piirrettynä merkeillä, opettajien reitit ja puheet. Ohje on tiedoston alussa.
- `js/saannot.js`: säännöt ilman grafiikkaa: opettajien aivot, näkeminen, äänet, avaimet ja apuvälineet.
- `js/botit.js`: tekoälykaverit ilman grafiikkaa.
- `js/kauppa.js`: kaupan tavarat ja hinnat. `js/hahmot.js`: oppilaiden ja opettajien ulkonäkö ja asennot. `js/koulu.js`: seinät, huonekalut ja esineet.
- `js/paivitys.js`: huomaa uuden version ja lataa sen alkuvalikossa. Versionumeroita ei tarvitse muuttaa.
- `js/main.js`: pelin kulku, ohjaus, kamera, moninpeli ja valikot.
- Juhlapelistä kopioitu pohja: `kuvaus.js`, `spritet.js`, `palikat.js`, `valot.js`, `nayttamo.js`, `hiukkaset.js`, `aanet.js`, `verkko.js` ja `sanat.js`.

## Moninpeli

Sama tapa kuin Juhlapelissä: yksi laite on isäntä ja muut yhdistävät siihen suoraan. Jos suora yhteys ei aukea, `js/vara.js` kuljettaa samat viestit salattuina julkisen viestipalvelun kautta. Oma hahmo liikkuu heti omalla laitteella, ja huoneen tila lähetetään aina kokonaisena. Kun viestit tai huoneiden kartat muuttuvat, kasvata `VERSIO`-numeroa tiedostossa `js/verkko.js`.

## Testit

- `node test/huoneet.mjs` todistaa, että jokaisesta huoneesta pääsee pois ilman apuvälineitä ja kenenkään näkemättä. Aja aina, kun muutat huonetta.
- `node test/koti.mjs` todistaa, että kotoa ehtii ulos ilman varusteita.
- `node test/botit.mjs` ajaa tekoälykavereita joka huoneessa.
- `node test/paivitys.js` julkaisee uuden version kesken kaiken ja katsoo, että se tulee näkyviin.
- `node test/reitti.js` kokeilee yhdistymistä, kun suora reitti laitteiden välillä on poikki (ohje tiedoston alussa).
- `node test/selain.js` pelaa oikeaa peliä selaimessa, myös moninpeliä (ohje tiedoston alussa).
