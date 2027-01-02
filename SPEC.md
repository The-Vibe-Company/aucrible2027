# Décrypte 2027 — cadrage produit

Web app ludique et neutre pour savoir où l'on se situe politiquement et de quel·le candidat·e on est le plus proche à la présidentielle 2027 (1er tour 18 avril, 2nd tour 2 mai 2027), à travers une question approfondie par jour, avec de vrais chiffres.

Nom : **Décrypte 2027** — domaine `decrypte2027.com` (acheté le 12/11/2026 ; pas de .fr), comptes `@decrypte2027` partout (Insta, TikTok, YouTube ; pas de Facebook, décision du 12/11/2026).
Décision de l'auteur du 12/11/2026 : « Décrypte 2027 » remplace « Au crible 2027 », nom déjà pris par un autre site
(aucrible2027.com). Le dépôt GitHub et les clés internes (stockage du navigateur, cookies, base) gardent « aucrible ».

## Principes non négociables

- **Neutralité vérifiable, pas déclarée.** Chaque position de candidat est sourcée (lien + date), la méthode de calcul est publique, l'ordre d'affichage des candidats est aléatoire, toute erreur signalée est corrigée publiquement.
- **Meilleur argument de chaque camp.** Chaque option est présentée avec l'argument que ses propres défenseurs signeraient. Jamais d'ironie, de mépris ni de « en réalité… ». Un électeur RN doit se sentir aussi respecté qu'un électeur LFI.
- **On ne sait pas qui tu es.** Aucun compte, réponses stockées sur l'appareil (opinions politiques = données sensibles, RGPD art. 9). *Amendé le 25/10/2026 : l'électeur peut partager ses réponses, anonymement, s'il coche une case décochée par défaut ; sans adresse IP ni identifiant, seulement les réponses et leur jour, pour des totaux dans /admin.* *Amendé le 10/11/2026 (remplace la case) : chaque réponse validée part au serveur, pour tout le monde, sans case à cocher : la question, l'option, l'importance, le jour et le numéro de session de l'onglet (tiré au hasard, oublié quand l'onglet se ferme), qui relie les réponses d'une même session. Ni adresse IP, ni cookie, ni identifiant de l'appareil. Dans /admin : la répartition des options question par question, et l'export CSV d'une ligne par réponse.* *Amendé le 12/11/2026 : le numéro de session est gardé sur l'appareil avec les réponses, et non plus dans l'onglet ; fermer l'onglet ne coupe plus un parcours en plusieurs sessions, et « Recommencer le questionnaire » en tire un nouveau. Chaque réponse garde aussi son heure, à la minute, pour dater les sessions dans /admin.* *Amendé le 12/11/2026 (PostHog, choix d'Antoine : « PostHog complet ») : le site mesure son audience avec PostHog, cookies, clics et enregistrements de session compris, après un bandeau où accepter et refuser pèsent pareil ; rien ne part avant le choix, et un refus laisse une mesure sans cookie. « Cookies », dans le pied de page, rouvre le bandeau. Les appareils de l'auteur ne sont pas mesurés.* *Amendé le 12/11/2026, au soir : le bandeau ne cache jamais de quoi répondre (il couvrait ×1, ×2 et ×3 sur iPad) : sur la fiche, il se pose au-dessus de « Répondre » ; pendant la réponse, il s'efface, et revient à la révélation.*
- **Pas un sondage.** Aucune statistique agrégée sur les utilisateurs n'est publiée (l'auteur seul voit les totaux, dans /admin), rien n'est jamais présenté comme un sondage ; la mention « Ce n'est pas un sondage » accompagne les résultats.
- **Aucun candidat codé par la couleur de son parti** (contrainte de DA).

## Projet

- Side project perso, non lucratif, sans pub. Auteur affiché publiquement.
- Page « À propos » honnête : relu par l'auteur + contrôle automatique de neutralité par IA + journal public des corrections. Ne jamais prétendre à une relecture externe.
- Cible : tout public, tous âges. Pour les jeunes, l'angle est « pas convaincus par la politique classique », pas « peu politisés ». Mobile d'abord.

## Boucle principale

**Décision du 25/10/2026 (remplace « une question par jour ») :**

- **Toutes les questions sont jouables d'un coup**, dès l'ouverture : plus de question du jour ni de parution au jour le jour dans l'app.
- L'électeur enchaîne : **réponse, révélation, « Question suivante »**.
- Les questions viennent dans un **ordre tiré au hasard pour chaque électeur**, gardé sur son appareil.
- **Paliers** : toutes les 5 réponses, une étape « gagnée » (à 10, le classement se débloque) ; et chaque part du camembert gagnée (3 réponses dans un thème) est une petite victoire. ~~Sur la révélation de la 5e, 10e, 15e… réponse : le nombre, une phrase courte (« Encore 5 pour ton classement. », « Ton classement est prêt. », « Ton classement s'affine. ») et des confettis aux couleurs des thèmes.~~ Retiré le 12/11/2026 : la jauge compte déjà les réponses, et la révélation ne mène plus à « Résultats en cours », pour ne pas pousser à sortir. ~~Sur ordinateur, le bas du menu compte les réponses et ses crans vers le prochain palier.~~ Remplacé le 27/10/2026 par la jauge des questions.
- **Plus de série de jours d'affilée**, nulle part.
- La liste de toutes les questions reste là pour en choisir une.
- **Jauge des questions (27/10/2026)** : en haut de chaque page, « X sur N questions » (N : les questions publiées) et une barre d'une seule couleur. Le détail par thème (réponses sur questions du thème) ne s'ouvre qu'au survol, ou d'une touche au téléphone.
- **Répondre thème par thème (27/10/2026)** : depuis ce détail, un thème qui a encore des questions sans réponse les enchaîne, dans l'ordre de l'appareil ; le thème fini, l'ordre de toutes les questions reprend.
- **Accueil et questionnaire (02/11/2026)** : l'accueil ne pose plus de question. Il propose de commencer le questionnaire, ou de le continuer en disant où en est l'électeur ; le questionnaire a sa propre adresse, `/questionnaire`.
- **Landing (06/11/2026)** : un appareil sans réponse voit à l'accueil la landing, aussi à `/presentation`. Elle n'a pas de menu : la promesse, une vidéo constat verrouillée dans un téléphone, le bandeau des questions, trois étapes illustrées par une vraie fiche, les garanties et le bouton pour commencer. Aucun candidat n'y est nommé ; l'exemple et l'ordre des questions sont tirés au hasard. Dès la première réponse, l'accueil redevient celui du questionnaire. *Amendé le 09/11/2026 : la landing parle de ce que les programmes changent pour chacun. En haut, en très grand et chacun dans la couleur de son thème, « L'âge de ta retraite. Ton SMIC. Ton loyer. Ton médecin. Ton entrée à la fac. », puis « Tout ça est dans les programmes. » ; la vidéo constat passe dans la première étape. Les étapes : comprendre le sujet, comparer les propositions (l'une ouverte, chiffrée, avec un argument de chaque camp), voir qui propose quoi.*
- **Recommencer (06/11/2026)** : sous les thèmes de l'accueil et au pied de « Mes résultats », « Recommencer le questionnaire » demande sur place « Effacer tes N réponses ? ». Effacer vide l'appareil de ses réponses et tire un nouvel ordre des questions ; la première question s'ouvre.

Avant cette décision :

- ~~**Une nouvelle question par jour, 7j/7.** Pas de mode express séparé.~~
- ~~On peut répondre à **toutes les questions déjà publiées**. Le rattrapage présente d'abord celles qui départagent le plus les candidats, pour qu'un nouveau venu ait un match fiable en 10–15 réponses.~~
- Lancement quand la v1 est prête **et** que 14 fiches d'avance sont écrites. Pas de date fixe.
- Pas de phase de fin planifiée : on arrête quand on arrête.
- **Silence électoral (légal) :** rien de nouveau publié (app et réseaux) à partir du vendredi 0h avant chaque tour (16 avril et 30 avril 2027), par prudence car l'outre-mer vote le samedi. Depuis le 25/10/2026, l'app ne publie plus au jour le jour : la règle vaut pour une fiche ajoutée pendant le silence, et pour les réseaux.

## Une fiche

Lecture en 3 minutes maximum.

1. **La question** — ex. « À quel âge devrait-on pouvoir partir à la retraite ? »
2. **Le contexte** en 3 phrases.
3. **2 à 4 chiffres clés**, chacun avec source et date (INSEE, Cour des comptes, COR, DREES, Eurostat…).
4. **3 à 5 options concrètes et chiffrées**, présentées **sans nom de candidat**. Pour chacune : ce que ça implique, ce qu'en disent ses défenseurs, ce que lui reprochent ses critiques.
5. **Réponse** : une option, ou « je ne sais pas » ; plus l'importance du sujet pour soi (×1 / ×2 / ×3).
6. **Révélation** : ~~qui défend quelle option (avec sources et badge « position déduite » ou « position officielle »), alignement sur cette question, classement mis à jour.~~ Remplacé le 06/11/2026 : un tableau en colonnes, une par option, qui dit qui défend quoi ; la colonne de l'électeur est marquée « Ta réponse » (elle remplace « aligné·e avec », « proche de » et « opposé·e à ») ; dans chaque option, les candidats du plus sûr au moins sûr, avec au bout de leur ligne une pastille de couleur pour le statut de leur position (officielle, déduite, estimée), dont le survol ou le toucher ouvre la phrase exacte qui la fonde, sa source et le lien pour la lire ; « Pour aller plus loin » s'ouvre par « Voir les sources ».
7. **Pour aller plus loin** : 2–3 liens.

Bouton « Signaler une erreur » sur chaque fiche.

## Thèmes (11, en rotation)

Économie & impôts · Travail & retraites · Écologie & énergie · Immigration · Sécurité & justice · Santé · Éducation & jeunesse · Logement · Europe & international · Institutions & démocratie · Société (laïcité, fin de vie…).

- Environ 150 sujets listés en amont (~13 par thème).
- Critères d'un sujet : les candidats ne sont pas d'accord, c'est chiffrable, c'est concret.
- ~~Publication en rotation des thèmes (jamais trois jours de suite sur le même), les sujets les plus départageants d'abord.~~ Depuis le 25/10/2026, l'ordre est tiré au hasard pour chaque électeur ; la rotation ne vaut plus que pour les réseaux.

## Résultats

- **Après chaque réponse** : « sur ce sujet tu es aligné·e avec X, Y ; opposé·e à Z ».
- **À partir d'environ 10 réponses** : classement des candidats en % avec indicateur de fiabilité (faible / moyenne / forte), ~~et **carte politique à 2 axes** :~~
  - ~~Économie : plus de redistribution ↔ plus de marché~~
  - ~~Société : progressiste ↔ conservateur~~
- ~~**À partir de 3 réponses dans un thème** : détail par thème (« sur l'écologie tu es proche de A, sur l'économie de B »).~~
- **La grille (09/11/2026)** : sur « Mes résultats », le classement devient une grille, une ligne par candidat et une colonne par thème. Chaque case est une part de camembert remplie de la proximité avec le candidat sur les seules questions de ce thème, dès 3 réponses dans le thème ; au bout de la ligne, la proximité sur tout. Toucher la tête d'une colonne range les lignes par elle, « Tout » revient au classement (09/11/2026). Elle remplace le plateau à deux axes et la liste des thèmes de la page : sur les 56 fiches, les candidats d'un même bloc font le même choix à 75–90 %, ceux de deux blocs à 25–50 %, donc toute carte à deux axes montre deux tas, et un électeur aux réponses mêlées tombe seul dans un coin vide (décision d'Antoine, 09/11/2026).
- **Face-à-face** (dès la v1) : 2 candidats au choix, question par question, options et sources côte à côte. Mode **« Moi vs X »**. L'entre-deux-tours = face-à-face pré-rempli avec les deux finalistes.

## Ludique

- ~~Série (jours d'affilée).~~ Supprimée le 25/10/2026.
- **Paliers** : une étape gagnée toutes les 5 réponses, et une petite victoire à chaque part du camembert.
- Progression par thème (« 4 thèmes explorés sur 11 »).
- **Carte de résultat partageable** au format story (« Je suis à 74 % proche de X, et toi ? »). C'est le principal moteur de croissance, puisque la pub est impossible.
- Pas de classement entre utilisateurs, pas de badges gadgets.

## Méthode de calcul (publiée)

- **Score par question** : options ordonnées sur une échelle → `1 − écart / écart max` ; options non ordonnées → 1 si identique, 0 sinon. Multiplié par l'importance (×1/×2/×3).
- **Positions inconnues** : exclues du calcul pour ce candidat.
- **Score global** : % du maximum possible.
- ~~**Carte** : chaque option reçoit une note de −2 à +2 sur l'axe économique, l'axe sociétal, ou aucun, à l'aveugle, d'après son seul texte (0 = règle actuelle, ±2 = rupture nette). Position de l'utilisateur = moyenne pondérée de ses options, chaque thème pesant autant ; même formule pour les candidats. Le plateau se cadre sur les candidats : sur chaque axe, il va du premier au dernier et son centre est le milieu entre eux, avec le même cadre pour l'électeur. Une option peut donc apparaître côté marché ou conservateur sans que sa note soit positive (décision d'Antoine, 30/10/2026).~~ Le plateau est retiré de tout le site le 09/11/2026 (résultats, carte à partager, accueil, Méthode) ; les notes restent dans les fiches, plus affichées. La page Méthode numérote ses règles de 1 à 6.

## Sources des positions des candidats

Ordre de priorité :

1. Programme officiel 2027
2. Déclaration publique du candidat (datée, moins de 12 mois)
3. Votes de son groupe à l'Assemblée nationale ou au Parlement européen
4. Programme 2022 du parti
5. Sa ligne sur un sujet voisin : son programme ou les votes de son groupe sur un texte proche (position « estimée », décision du 29/10/2026 : les cases vides doivent rester marginales)

Badges : 1–2 « officielle », 3–4 « déduite », 5 « estimée ». Une estimation cite toujours sa base et son raisonnement, jamais un stéréotype de camp.

Sans aucune base documentée : position « inconnue », exclue du calcul. On n'invente jamais. On ne sollicite pas les équipes de campagne.

## Candidats

**Règle d'entrée** (au moins un critère) :

- le parti du candidat **dirige** un groupe à l'Assemblée nationale ou au Parlement européen ;
- moyenne ≥ 2,0 % sur tous les sondages des 30 derniers jours (pour chaque sondage, moyenne des scénarios où le candidat est testé) ;
- le parti du candidat a obtenu les 500 parrainages en 2022 (le parti lui-même, pas ses scissions).

**Mise à jour** :

- Recalcul le 1er de chaque mois. Un candidat entré reste jusqu'à son retrait.
- À la publication de la liste officielle du Conseil constitutionnel (~16 mars 2027), bascule exacte sur les candidats officiels.
- **Retrait** : sortie du classement avec la mention « X s'est retiré·e le JJ/MM et soutient Y ».
- **Remplacement dans le même parti** (ex. Bardella pour Le Pen) : fiche renommée, positions du parti gardées en « déduite » puis recodées au fil des déclarations.

**Liste au lancement (au 23/10/2026)** — 13 candidats :

- Le Pen (RN)
- Mélenchon (LFI)
- Philippe (Horizons)
- Glucksmann (Place publique / PS)
- Retailleau (LR)
- Lisnard (Nouvelle Énergie)
- Attal (Renaissance)
- Zemmour (Reconquête)
- Tondelier (Les Écologistes, vote des adhérents 10–13 déc.)
- Roussel (PCF)
- Dupont-Aignan (DLF)
- Ruffin (Debout!)
- Arthaud (LO)

Lassalle entre automatiquement s'il se déclare.

**Mise à jour du 08/12/2026** (recalcul de décembre) — 13 candidats en lice :

- Ruffin (Debout!) s'est retiré le 21/11/2026, sans soutenir personne : sa fiche reste consultable, il sort du classement.
- Villepin (La France humaniste), candidat depuis le 20/11/2026, entre : moyenne d'environ 2 % sur les sondages du mois (1,97 % au 1er décembre, 2,1 % au 8 décembre), décision de l'auteur du 08/12/2026. Ses positions restent « inconnues » tant qu'elles ne sont pas codées.
- Tondelier (Les Écologistes) : accord de coalition avec LFI ; les adhérents votent du 10 au 13 décembre entre sa candidature et le ralliement à Mélenchon.
- 14/12/2026 : Tondelier (Les Écologistes) s'est retirée le 13/12/2026 et soutient Mélenchon : les adhérents ont approuvé l'accord de coalition avec LFI à 67 % (participation 75 %, vote du 10 au 13 décembre). Sa fiche reste consultable, elle sort du classement.
- Riner (candidat depuis le 9/11/2026, environ 2,8 % au 1er décembre) n'entre pas : décision de l'auteur du 08/12/2026, à revoir au recalcul du 1er janvier.

Photos des candidats : portraits officiels sous licence libre uniquement.

## Production du contenu

- **Chaque question part d'une étude des enjeux** (`docs/etudes/NNN-*.md`, sur le modèle de `docs/etudes/MODELE.md`). Elle couvre tous les angles du sujet, avec des chiffres officiels sourcés, le meilleur argument de chaque camp, et ce qui fait consensus ou débat. La fiche et son reportage vidéo ne disent rien qui ne soit dans l'étude.

- L'IA rédige un premier jet à partir de sources officielles.
- L'auteur vérifie chaque chiffre et chaque position de candidat.
- **Contrôle automatique de neutralité par IA** avant publication, avec 3 points de vue (droite, centre, gauche) : formulations orientées, arguments manquants, chiffres sans source, options caricaturées. L'auteur tranche sur chaque remarque. Le même contrôle s'applique à la liste des sujets et aux notes de la carte.
- Toujours 14 fiches d'avance.
- Contenu stocké en fichiers structurés (MDX/YAML) dans le repo Git : l'historique Git sert de base au journal des corrections.

## Corrections

- « Signaler une erreur » arrive dans une boîte privée (pas publique, pour éviter les raids).
- Réponse sous 72 h.
- Page publique **« Journal des corrections »** : date, fiche, avant/après, raison.

## Données

- Aucun compte. Réponses stockées localement dans le navigateur ; une copie anonyme de chacune part au serveur (10/11/2026, voir « Principes »).
- Changement d'appareil par export/import (QR code ou lien).
- Statistiques de visite anonymes, sans les réponses. *Amendé le 12/11/2026 : chaque jour, le nombre d'appareils et leur genre (téléphone, tablette, ordinateur), lu dans le User-Agent puis oublié ; les robots et les navigateurs pilotés par un programme sont comptés à part, hors des visites ; les déploiements de prévisualisation et les appareils où l'auteur est entré ne comptent pas.*
- Pas de notifications en v1.

## Réseaux sociaux

- Chaque jour, depuis la même fiche :
  - un **carrousel** (enjeu, 2–3 chiffres, argument pour, argument contre, « réponds sur l'app ») ;
  - une **story** avec sondage « Et toi ? » ;
  - une **vidéo verticale** de 45–90 s.
- Vidéos générées avec **Remotion** : texte animé, compteurs, graphiques, musique libre de droits, **sans voix**, lisibles sans le son. Les chiffres affichés viennent de la fiche vérifiée, jamais d'une IA générative vidéo.
- **Lignes rouges IA** : jamais de visage ni de voix de personnes réelles générés par IA. Mention « Animation générée avec IA, contenu vérifié par un humain ».
- Plateformes : Instagram, TikTok, YouTube Shorts (pas de Facebook, décision de l'auteur du 12/11/2026). Croissance organique uniquement : la publicité politique est interdite (L52-1) et Meta ne diffuse plus de pub « sujets de société » dans l'UE.
- Publication : gérée par l'auteur, hors périmètre technique.

## Technique

- Next.js (App Router) sur Vercel.
- Contenu en MDX/YAML dans le repo.
- Visuels des carrousels générés avec `@vercel/og`.
- Vidéos générées avec Remotion.
- Stockage local côté navigateur.
- Code open source sur GitHub.

## Règles validées sur les maquettes (23/10/2026)

- ~~**Silence électoral** : la série de jours d'affilée est mise en pause, pas perdue.~~ (la série n'existe plus)
- **Badges** : « position officielle » = programme 2027 ou déclaration du candidat ; « position déduite » = votes de son groupe ou programme 2022.
- **Face-à-face** : il ne montre que les questions auxquelles l'électeur a déjà répondu, pour ne rien révéler avant sa réponse.
- **Carte partageable** : l'électeur choisit de montrer son candidat le plus proche ou ~~seulement son pion~~ seulement son camembert, sans nom de candidat (09/11/2026).

## Décisions de l'auteur du 25/10/2026

- **Signalements** : ils arrivent dans **/admin**, une partie privée du site, gardés dans une base **Postgres** (site sur **Vercel**).
- **/admin** : on y entre avec **son compte GitHub** ; seuls les comptes autorisés (celui de l'auteur, Zewed) passent. *Amendé le 12/11/2026 : plus de GitHub, on y entre en tapant le mot de passe de l'auteur.* On y trouve les signalements, les outils de l'auteur (refus d'une fiche dont un chiffre ou une position n'a pas de source, fiches d'avance, correction d'une fiche publiée, contrôle de neutralité), et les totaux des réponses partagées. *Amendé le 12/11/2026 : un tableau de bord des réponses partagées : la proximité moyenne avec chaque candidat et la part des sessions où il arrive en tête (sur toutes les sessions, ou celles d'au moins 3 ou 10 réponses), les visites jour par jour, et chaque session, cliquable, avec ses réponses et son classement.*
- **Corriger une fiche** depuis /admin fait **un commit sur GitHub**, avec la raison : le contenu reste en YAML dans le dépôt, et l'historique Git nourrit le journal.
- **Contrôle de neutralité** : avec Claude (API Anthropic) ; **conseillé, pas obligatoire** pour publier.
- **Vidéo** : Remotion (licence gratuite, structure de 3 personnes au plus), rendue par une commande locale, avec une musique libre de droits fournie par l'auteur.
- **Code public** : github.com/Zewed/aucrible2027.
- **Changer d'appareil** : les réponses voyagent après le `#` du lien et dans le QR code, jamais vers un serveur ; le lien prend l'adresse où le site tourne (le domaine n'est pas encore choisi).
- ~~**Partage des réponses** : seulement avec accord explicite (voir « Principes »).~~ Pour tout le monde, anonyme, depuis le 10/11/2026.
- **Carrousel et story** : l'auteur écrit dans la fiche les deux côtés de l'image 5 (titre et meilleur argument de chacun) et les deux choix de l'autocollant « Et toi ? ».
- **Pouvoir de départage** : abandonné (l'ordre est tiré au hasard).
- **Fiabilité du classement** : faible de 10 à 19 réponses, moyenne de 20 à 29, forte à partir de 30.
- ~~**Plateau** : au téléphone, des pions qui se recouvrent s'écartent juste assez pour rester lisibles ; un candidat sans aucune note n'a pas de pion.~~ Sans objet depuis la grille (09/11/2026).
- **Camembert complet** (11/11) : un palier spécial sur la révélation, avec confettis.
- **Navigation privée** : pas d'avertissement.
- **Dates des fiches** : une fiche se joue à partir de sa date ; l'auteur la date du jour où il l'ajoute.
- **Face-à-face** depuis une fiche ou « Moi contre » : ce candidat à gauche, l'autre au choix.
- **E-mail d'un signalement** : gardé trois mois, le temps de répondre, puis effacé ; le signalement reste. Il n'apparaît que dans /admin.

## Écrans de la v1

**Navigation (25/10/2026)** : sur ordinateur, une colonne d'icônes à gauche (Répondre, Mes résultats, Toutes les questions, Méthode) avec le compte à rebours en bas ; au-dessus des pages, seulement la jauge des questions (27/10/2026) ; au téléphone, les mêmes icônes dans la barre du haut. Peu de mots : un écran qui a besoin d'être expliqué est à revoir. Ce n'est pas un jeu : ni « jouer », ni « partie », ni « le jeu » dans les textes.

**Mode clair (02/11/2026)** : le site s'ouvre en clair pour tout le monde, quel que soit le réglage de l'appareil : la même DA, une table lavande et des couleurs de thème adoucies. Un bouton passe en sombre, et l'appareil garde ce choix : une icône en bas de la colonne sur ordinateur, une ligne du pied de page au téléphone, où la barre du haut est pleine. Les vidéos et ce qui part sur les réseaux restent sombres.

Maquettes statiques de tous les écrans, dans la direction « Jeu de société » : `maquettes/` (ouvrir `maquettes/index.html`).

1. **Accueil** (02/11/2026) : l'écran partagé de la fiche. À gauche, dans la couleur de son thème, la prochaine question et « Continuer le questionnaire » ; à droite, le nombre de réponses et les 11 thèmes, écrits en entier, chacun menant à ses questions. ~~Pour un nouveau venu, « De quels candidats es-tu proche ? » et « Commencer le questionnaire »~~ un nouveau venu voit la landing (06/11/2026) ; quand tout a une réponse, « Voir mes résultats ». Compte à rebours avant le 1er tour. La jauge des questions ne s'y répète pas.
   **Questionnaire** : la prochaine question de l'électeur, jauge des questions (c'était l'accueil jusqu'au 02/11/2026 ; progression vers le prochain palier jusqu'au 27/10/2026 ; avant le 25/10/2026 : question du jour et série).
2. **Fiche** : question, contexte, chiffres, options (sans noms), réponse + importance. Un seul point fort (27/10/2026) : ~~la question et la vidéo ; à droite, le contexte et les chiffres clés restent au calme, en lignes, sans fond de couleur~~ la question, puis les chiffres clés (09/11/2026, « la une ») : la question en bandeau, les chiffres clés côte à côte dessous, en grand mais sans fond de couleur, puis le contexte ; la vidéo n'est plus qu'une petite carte « Pour aller plus loin », qui s'ouvre par-dessus la fiche. *Amendé le 12/11/2026 : au téléphone et sur tablette, pour répondre, les options s'empilent l'une sous l'autre, tout leur texte visible ; la barre du site, la jauge et le bandeau du numéro s'effacent, et la question revient en petit en haut quand on descend. L'importance monte du bas une fois une option touchée : ~~toucher ×1, ×2 ou ×3 valide aussitôt ; « Je ne sais pas » garde « Valider ma réponse »~~ on marque ×1, ×2 ou ×3, puis on touche « Valider ma réponse » (12/11/2026, au soir, Antoine : « je veux pas que ça valide au premier toucher ») ; « Je ne sais pas » n'a que « Valider ma réponse ». Le grand écran ne change pas.*
3. **Révélation** : qui défend quoi, ~~alignement~~ dans un tableau en colonnes où la colonne de l'électeur est marquée « Ta réponse » (06/11/2026), classement mis à jour.
4. **Toutes les questions** : la liste, pour en choisir une (avant le 25/10/2026 : rattrapage, trié par pouvoir de départage).
5. **Mes résultats** : classement en %, fiabilité, ~~carte 2 axes, détail par thème~~ en grille, thème par thème (09/11/2026).
6. **Face-à-face** et **Moi vs X**.
7. **Fiche candidat** : positions sourcées par thème, badges déduite / officielle.
8. **Méthodo & sources**, **Journal des corrections**, **À propos**.
9. **Carte de résultat partageable** (format story 9:16).
10. **Visuels réseaux** : carrousel Insta (1:1 ou 4:5), story, gabarit vidéo 9:16.

## Hors périmètre pour l'instant

- Direction artistique : à définir avec AEOM. Seule contrainte imposée : aucun candidat codé par la couleur de son parti.
- Outillage de publication sur les réseaux.
- Notifications.
- ~~Statistiques agrégées.~~ Les totaux des réponses partagées sont dans /admin (10/11/2026) ; rien n'est publié.
