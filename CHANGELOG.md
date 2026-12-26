# Changelog

## Unreleased

- Korte gouden Force-feedback bij een poging zonder geselecteerd doel of buiten bereik, zowel in de wereld als in de Chamber.
- Awakening krijgt een nieuwe opstaananimatie met steun op hand en voet, gewichtsverplaatsing en een geleidelijke overgang naar het spelbeeld.
- Het bestaande personage krijgt stabielere voeten bij het lopen, afzonderlijke sprong- en landingshoudingen, Force-houdingen voor Push, Pull en Lift en een cape die vertraagd reageert op beweging.
- Vier SoundGen-muziekstukken voor Awakening, het bos, de ruïnes en Balance. De speelgebieden hebben doorlopende lussen en wisselen van stuk met een crossfade.
- De muziek klinkt zachter bij actieve Force, tijdens de Force-outro en bij luide effecten. M en N blijven afzonderlijk werken.
- De soundtrack en Force-samples laden ook bij rechtstreeks openen van `index.html` vanaf schijf.
- De Force-lus, outro en procedurele terugval spelen op halve signaalsterkte.
- De modulaire build gebruikt een doorlopende SoundGen-resonantie voor actieve Force en een korte outro zodra de laatste toepasselijke Force-toets wordt losgelaten.
- De procedurele Force-effecten blijven beschikbaar als de samples niet kunnen worden geladen. De volumebalans met gamemuziek en omgevingsgeluid staat nog open voor een luistertest.

## v0.56-dev — 2026-12-24

- Original standalone game imported as `Game.html` on main (commit `433eaafa390356e206ce2eb89b7d2b58c98e84f4`).
- Internal HTML title still says v0.54 DEV; retained to preserve the baseline.
- Synchronized unchanged into develop via PR #2.
- Design documentation proposed in PR #1; no gameplay changes.
- Browser regression tests pending.
