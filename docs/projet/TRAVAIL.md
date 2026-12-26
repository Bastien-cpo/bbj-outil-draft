# Travailler avec Bastien

Règles venues de Bastien au fil des séances, et façon de travailler dans Claude Code depuis le 26/12/2026.

## Avancer par lots (ce qui l'agaçait avant)
Avant : trop de petites retouches, une mise en ligne par détail, des priorités floues, trop de crédits.
1. Rassembler les retours et les tâches voisines en **un lot**, écrit dans `TACHES.md` avec son ordre.
2. Poser **toutes les questions du lot d'un coup**, avant de coder. Jamais une question et une demande de publication ensemble.
3. Coder tout le lot, tester une fois.
4. Montrer un seul résultat : maquettes ou captures, notes qui bougent, limites.
5. **Une seule validation, une seule version.**

Exception : un lien multi op.gg = match confirmé, parfois 30 minutes avant. Publier la prépa tout de suite sans demander, répondre « C'est en ligne ».

## Le projet Claude Code : une conversation, plusieurs fils
- **La conversation du projet** découpe le travail, garde les priorités et parle avec Bastien. Elle propose les fils et attend son accord ; **2 fils à la fois au plus**, sauf demande.
- Petite question : y répondre sans ouvrir de fil. Suite d'un sujet : reprendre le fil qui le connaît.
- **Un fil = une tâche de `TACHES.md` = une branche = une pull request.** Deux fils ne touchent jamais la même zone en même temps : moteur (`src/engine.js`, `src/compos.js`), affichage (`src/ui.js`, `src/template.html`, `src/histo.js`), données (`src/gen*.js`, `src/data.js`), prépa (`team.json`).
- Un bug trouvé hors de sa tâche : le signaler à la conversation, ne pas le corriger dans son coin.
- **Dans un fil** : `NOPUSH=1 tools/release.sh "…"` pour tester et enregistrer, puis envoyer sa branche. Ni numéro de version, ni `CHANGELOG.md`, ni `notes.json`.
- **Publier** : un seul fil, après la validation de Bastien. Il réunit les branches du lot, reconstruit `index.html` (`build.py`, ne jamais régler un conflit à la main dedans), met la version et le changelog, relance tous les tests, puis passe sur `main`. Le site suit `main`.
- **Fil en ligne** : code, tests, calculs, documents. **Fil sur le PC** : ce qui demande le dossier d'import ou le navigateur (op.gg, lolalytics, vraie room Drafter). Un fil sur le PC ne reçoit pas la mémoire du projet : tout ce qui compte est dans ce dossier.

## Mémoire
- Une décision s'écrit dans `DECISIONS.md` dans le même tour : date · décision · Pourquoi · [Bastien] ou [proposé par Claude]. Une idée de Claude n'est une règle qu'une fois validée.
- Le dépôt fait foi. La mémoire du projet Claude Code est un confort : une règle qui compte va ici ou dans `CLAUDE.md`.

## Comment il décide
- **Un résultat le surprend** : ce n'est pas une demande de changement. Rejouer la draft au harnais, montrer le calcul, confronter les deux avis. Il décide ensuite.
- **Idée floue** : une fois le concept compris, remplacer son avis par des statistiques (pro, solo Q sur plusieurs patchs). Entre son ressenti et une stat bien analysée, il suit la stat.
- **Il n'a plus en tête toutes les variables du score** : Claude fait lui-même le contrôle qualité (doublons, calcul à adapter) et propose, il valide ou non.
- **Chaque proposition sur le score** : rappeler les priorités de `PHILOSOPHIE.md`, situer la balance, le prévenir s'il dévie. Toujours donner l'origine et les chiffres.
- **Ancienne règle** : d'abord sa rétrospective (utile, doublon ou erreur ?), puis garder, modifier ou supprimer. Avant de retirer un critère, prouver avec toutes les données que l'outil n'y perd rien ; dire où l'information est encore comptée.
- **Seuils** : s'en méfier, préférer une pente. Compter aussi les stats neutres ou proches de 50 %.
- Dire les limites d'une solution AVANT de la lancer. Un audit par ChatGPT est possible quand un œil extérieur aide : lui préparer le prompt.

- **Priorité n'est pas calendrier** : à « qu'est-ce qu'on fait maintenant ? », proposer seulement ce qui peut se faire aujourd'hui (partie 1 de `TACHES.md`). Le calendrier se rappelle quand la date approche.
- **Ses idées de règles** : mesurer d'abord, chiffres pour et contre, puis décider.
- Parler de l'outil avec ce qu'il voit à l'écran, pas avec des noms de fiches ou de tâches.

## Moteur ou adversaire auto
Une remarque sur l'adversaire auto ne change pas nos conseils (réglages derrière `SIMW`). À chaque changement, dire s'il touche le moteur d'équipe, l'adversaire auto ou les deux.

## Ce que l'outil doit être
- Il propose, il n'impose jamais. Il propose les meilleurs picks parmi nos personnages, même hors de nos habitudes.
- Une fonction apporte quelque chose de nouveau, sans doublon.
- Pendant la draft, Bastien gère Drafter et ne change pas d'onglet. La Préparation se lit avant la série.
- Texte le plus court possible sur la draft, détail dans le tuto. Des mots précis : « counter » = vis-à-vis au même poste.
- Une alerte seulement si elle sert, plutôt en fin de draft.
- Aucune phrase vague : une mesure, une règle de Bastien, ou rien.

## Charte visuelle
- Vert = nous, violet = eux, or = à retenir. Vignettes splash (`vig(nom)`, `splash/mini/`), coins de 4 px, titres Rajdhani en capitales centrés, trait vert → violet sous les noms.
- Tout cadre ou couleur a sa légende à l'écran. Ne jamais agrandir une image pour remplir : laisser de l'espace, 52 px libres en bas.
- Écran de Bastien : 1914 × 966. Vérifier aussi 1536 × 864, 1280 × 720 et le téléphone.
- Déjà refusés : couleurs intenses, halos, marron, bans en hexagone ou grisés.
- Charte d'équipe : https://claude.ai/artifact/2XJuS53nNmPL8Kt542RzMc

## Pièges
- Nouvelle classe CSS : vérifier que le nom est libre, regarder la page entière et le téléphone.
- Tester les notes sans `tests/harnais.js` : elles sont fausses.
- Or par minute (`tl.g`) : suit l'ordre de `tl.p`, pas des rôles.
- Régler les poids sur nos drafts : trop peu de games.
- Clé Riot : secret GitHub seulement. Ne pas vider `db/riot/`.
- Aucun script en boucle ou en arrière-plan sur le PC de Bastien : lancement à la main ou au clic.
- Déplacer un fichier sans chercher qui le charge : le favori casse.
- Patch : un simple rappel, pas de mise à jour automatique.
