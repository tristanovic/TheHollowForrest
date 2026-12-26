# The Hollow Forest

Atmosferische Jedi Metroidvania met Force-mechanics, ontdekking en omgevingspuzzels.

## Spelen

Open `index.html` in een moderne desktopbrowser en klik op **Start Game** om het geluid te starten. Je kunt ook vanuit de projectmap `python -m http.server 8000` draaien en [de modulaire build](http://localhost:8000/index.html) openen. F2 opent de DEV-navigatie. De originele v56-build staat in `Game.html` en is geïmporteerd op main in commit `433eaafa390356e206ce2eb89b7d2b58c98e84f4`. De interne titel v0.54 DEV is historisch behouden.

## Documentatie

- [Game Design Document](docs/GAME_DESIGN.md): visie, mechanics en ontwerpgrenzen.
- [AGENTS.md](AGENTS.md): ontwikkelrichtlijnen voor AI en mensen.
- [Changelog](CHANGELOG.md): versiegeschiedenis.

## Workflow

`main` bewaart geaccepteerde builds; `develop` is de integratiebranch. Werk op featurebranches en gebruik pull requests. Beoordeel ontwerpwijzigingen expliciet. De eerstvolgende technische stap is een gedragsneutrale refactor met regressietests. Geen buildstap vereist voor de originele HTML.
