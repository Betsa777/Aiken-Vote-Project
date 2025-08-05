# onchain
Le dossier onchain contient le validateur ou smart contract qui contient la logique de validation de l'élection.
<br>
Il existe 3 possiblités pour l'election:
1. Lancer l'election
2. Ajouter des candidats
3. Voter<br>
Le dossier principal est le dossier `validators` dans lequel vous trouverez le script Aiken `vote.ak`.
Aiken est un langage d'écriture des smarts contracts comme Haskell.

# Offchain
Le dossier offchain contient les fonctions permettant l'interaction avec la blockhain.
Pour l'interaction avec la blockhain j'utilise BlockFrost et Mesh.js.

Le fichier principal est le fichier `main.ts`.
<br>
Pour lancer l'exection du script tapez la commande ```npm run start``` .<br>
Dans le fichier `main.ts` vous devez decommentez les lignes une par une puis les recommentez après leurs executions pour eviter les erreurs.<br>
Pour installer les packages veuillez saisir la commande `npm install`.