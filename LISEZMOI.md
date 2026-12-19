# Nour — Coran · Tajweed · Tafsir

## Lancer en local avec VS Code
1. Ouvre ce dossier dans VS Code (Fichier > Ouvrir le dossier…).
2. Installe l'extension **Live Server** (Ritwick Dey).
3. Clic droit sur `index.html` > **Open with Live Server**.
4. Ouvre l'adresse (http://127.0.0.1:5500) dans **Google Chrome** (indispensable pour le micro).

## Fichiers
- `index.html` : structure de la page (version de développement)
- `styles.css` : design (thèmes, arabe/RTL)
- `data.js` : règles de tajweed, leçons FR/AR, récitateurs, tafsirs, traductions, riwâyât
- `core.js` : stockage, cache, accès aux API, lecteur audio
- `engine.js` : moteur de récitation (reconnaissance vocale, fautes, sons, enregistrement, « pas une faute »)
- `practice.js` : atelier pratique du tajweed, carte de maîtrise
- `views.js` : les écrans
- `shell.html` + `build.py` : génèrent `index.html` et `Nour.html` (version en un seul fichier) — `python3 build.py`
- `manifest.webmanifest`, `sw.js`, `icons/` : application installable et hors ligne

## Sources des données
- Texte Hafs + tajweed, traductions, audio : Al Quran Cloud
- Autres riwâyât (Warsh, Qâlûn, Ad-Dûrî, As-Sûsî, Shu'ba, Al-Bazzî, Qunbul) : Complexe du Roi Fahd via fawazahmed0/quran-api
- Audio Warsh verset par verset : everyayah.com · audio par sourate : mp3quran.net
- Mot à mot : Quran.com · Tafsirs : spa5k/tafsir_api

## Mot à mot en français (optionnel)
Réglages > « Mot à mot en français (fichier) » accepte un JSON :
`{"1:1": ["Au nom", "d'Allah", "le Tout Miséricordieux", "le Très Miséricordieux"], ...}`

## Version en ligne (GitHub Pages) et installation sur téléphone
Le fichier `.github/workflows/pages.yml` publie automatiquement l'application à chaque `git push` sur `main`.
1. Sur GitHub : **Settings → Pages → Build and deployment → Source : « GitHub Actions »**.
2. L'adresse sera `https://<pseudo>.github.io/nour/`.
3. Sur téléphone (Chrome Android) : menu ⋮ → **Installer l'application**. Sur iPhone (Safari) : Partager → **Sur l'écran d'accueil**.
GitHub Pages sur un dépôt **privé** demande un compte GitHub Pro ; sinon, rendre le dépôt public (ta progression reste dans ton navigateur, elle n'est jamais publiée).

## Correcteur de tajweed par IA (bêta) — `tajweed-ai.js`
Écran séparé (« Tajweed IA ») : entraînement verset par verset, révision des versets à perfectionner, lien depuis chaque exemple des leçons.
- Modèle : [HisnLabs Tajweed v2](https://huggingface.co/HisnLabs/tajweed-v2) (Apache-2.0), 23 Mo, exécuté dans le navigateur avec onnxruntime-web.
- Moteur de règles : traduction JavaScript de `imam.py` (HisnLabs), vérifiée identique à l'original sur 438 récitations simulées.
- Références phonétiques : `tajweed-ref/{sourate}.json`, générées avec [quran-transcript](https://github.com/obadx/quran-transcript) 0.6.4 (MIT) pour les 6 236 versets (Hafs).
- Tout reste sur l'appareil : la voix n'est jamais envoyée.

## Mushaf (lecture en pages)
- « Lire » ouvre le Coran en pages de Mushaf (pagination de Médine, 604 pages). Le bouton liste revient à l'affichage verset par verset.
- Deux modes : **Tourner les pages** (glisser vers la droite = page suivante, flèches, curseur ; deux pages côte à côte sur grand écran) ou **Défiler** (pages à la suite, chargées au fil de la lecture).
- **Aa** : couleur de la page (8 thèmes + couleurs personnalisées), cadre, police, taille, interligne, couleurs du tajweed, en-tête, animation.
- Toucher le numéro d'un verset ouvre ses actions (écouter, répéter, tafsir, favori, mémoriser, réciter, Tajweed IA, copier). L'audio tourne les pages tout seul.
- Découpage des pages : `info.json` de fawazahmed0/quran-api. Le texte est celui d'Al Quran Cloud (ou de la riwaya choisie, sur la pagination de Hafs).

## Hifz : objectif quotidien et flashcards
- **Objectif quotidien** : page de départ, sens (vers la fin ou vers le début, ex. Juz ʿAmma), rythme (½ à 20 pages par jour). Chaque jour, la portion est préparée, apprise par morceaux de 8 versets maximum, puis mise en révision. Série de jours, historique sur 14 jours, date de fin estimée, bonus « apprendre la suite ». Les pages déjà connues peuvent être ajoutées aux révisions, réparties sur deux semaines.
- **Cartes de récitation** (répétition espacée propre) : la carte donne un début (premiers mots du verset, verset précédent, ou numéro de page) et on complète à voix haute ; le micro vérifie mot à mot et propose une note. Types et nouvelles cartes par jour réglables.

## Révision libre sur le Mushaf
Hifz → « Révision libre sur le Mushaf » (ou le micro dans la barre du Mushaf). Page vide avec seulement les numéros de versets : on commence à réciter n'importe où, la page retrouve l'endroit à partir des 3 premiers mots (ou on touche un mot pour partir de là), écrit les mots au fil de la voix, signale les fautes (enregistrées dans « Mes erreurs ») et passe à la page suivante sans couper le micro. Affichage masqué / estompé / visible, numéro de verset pour afficher un verset, mot suivant, repartir ailleurs, chronomètre.

## I'jâz et récits du Coran (مظاهر الإعجاز وقصص القرآن)
Menu « I'jâz & récits » (et bouton dans Tafsir). 7 thèmes d'i'jâz (défi, éloquence, annonces réalisées, nouvelles du passé, législation, signes dans la création, préservation) et 37 récits (prophètes, peuples, sîra) avec leurs passages. Aucun commentaire n'est rédigé par l'application : versets (Al Quran Cloud) et 16 tafsirs reconnus (spa5k/tafsir_api) affichés tels quels, comparables verset par verset (« Toutes les sources »). Les 128 références de versets ont été vérifiées sur le texte du Coran.
