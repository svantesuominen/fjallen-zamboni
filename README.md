# Fjallen Zamboni-hommat

Pieni selainpeli pädille: valitse zambonin väri ja renkaat, ja putsaa luminen kaukalo sormella vetämällä.

- `index.html`: näkymät ja zamboni sivulta
- `style.css`: ulkoasu
- `game.js`: peli. Renkaiden ominaisuudet ovat `TYRES`-taulukossa ja värit `COLORS`-listassa.
- `halko.js`: Halkolaiturin areena (Pohjoisrannan talot, Jan Mayen, Valborg, Anny von Hamburg ja Kathrina)
- `pwa.js`, `sw.js`, `manifest.json`: asennus Koti-valikkoon ja offline-tuki
- `logo.png`: hallin logo (Käpylä Maanantai)
- `pond-hockey.png`: Halkolaiturin logo (Save Pond Hockey)

Aikaennätys säilyy selainistunnon ajan (`sessionStorage`).

Ei asennusta eikä riippuvuuksia. Tietokoneella voi ajaa myös nuolinäppäimillä: ylös kaasu, alas jarru, vasen ja oikea kääntävät.

Asennusohjeen saa auki suoraan lisäämällä osoitteen perään `#asenna`. Kun muutat tiedostoja, kasvata versionumeroa (`v=8`) tiedostoissa `index.html` ja `sw.js`.
