'use strict';
// On double-click, the browser cannot fetch arbitrary text files via file://.
// Publish a single static data script only after checking every source file.
const fs=require('node:fs'),path=require('node:path');
const rubriques={
 rodsF:"Cannes de Fabien",
 appF:"Aquapedia",
 whoF:"Qui est Fabien",
 tipsF:"Conseils du lac",
 buyF:"Installer Aquapedia",
 ownedF:"Aquapedia installée",
 shortF:"Aquapedia trop chère",
 backF:"Retour à Fabien",
 byeF:"Au revoir Fabien",
 readyF:"Carnet du lac",
 greeting:"Première rencontre",
 tirelire:"La tirelire",
 offers:"Les offres de Banque",
 choice:"Les options de Banque",
 promise:"Objectif de la lueur",
 returned:"Retour de la lueur",
 ready:"Objectif déjà atteint",
 familiar:"Village déjà exploré",
 tourShop:"Visite de la boutique",
 tourGarden:"Visite du jardin",
 tourCasino:"Visite du casino",
 tourMarket:"Visite de la Bourse",
 tourVilla:"Visite de la villa",
 tourCave:"Visite de la grotte",
 tourTent:"Visite du campement",
 farewell:"Départ de l’esprit",
 whoC:"Qui est César",
 taleC:"Le campement",
 jobC:"Quêtes du jour",
 appC:"Appli Quêtes",
 byeC:"Au revoir César",
 acceptC:"Accepter le carnet",
 backC:"Retour à César",
 installC:"Installer Quêtes",
 installedC:"Carnet installé",
 ownedC:"Carnet déjà installé",
 poorC:"Solde insuffisant",
 activeC:"Carnet en cours",
 doneC:"Carnet terminé",
 errorC:"Échec du carnet",
 pcWaiting:"Réserve pleine",
 officeWho:"Présentation professionnelle",
 stations:"Les ordinateurs",
 inventory:"Les objets",
 bureau:"Application Bureau",
 bourse:"Application Bourse",
 trading:"Hausse et baisse",
 markets:"Les sociétés",
 headlines:"Les actualités",
 stops:"Les seuils automatiques",
 officeBack:"Retour au bureau",
 officeBye:"Quitter le bureau",
 officeInstall:"Installer mon appli",
 officeShort:"Solde du bureau",
 officeError:"Échec au bureau",
 officeCheck:"Appli du bureau installée",
 officeReady:"Nouvelle appli",
 pcTwo:"PC Standard",
 pcThree:"PC Prestige",
 pcOpen:"Poste débloqué",
 pcFull:"Tous les postes",
 pcRules:"Réserve et logiciels",
 tradingHelp:"Fonctionnement du marché",
 dividends:"Gains du village",
 guardianLoot:"Coffre et inventaire",
 "returnWon":"Au retour","returnInsured":"Clé protégée","returnLost":"Après une défaite","returnFive":"Les cinq trophées","returnSix":"La tablette des étoiles","returnSky":"Après une chute","cosmicKey":"La clé cosmique","returnPerfect":"Sans dégâts","guardian":"Le gardien","origins":"La grotte","keyring":"Les clés","trial":"Les duels","guardianBye":"Au revoir Arthur","idol":"Super Idol","tahmed":"Tahmed","hamta":"Hamta","victor":"Victor","allard":"Allard","ducasse":"Alain Ducasse",
 rock:"Le croupier",
 games:"Les tables",
 tables21:"Vingt-et-un",
 wheel:"La bille",
 reels:"Les rouleaux",
 box:"Les trouvailles",
 clubApp:"Application Casino",
 clubBye:"Au revoir Charles",
 clubReady:"Application installée",
 clubCheck:"Collection installée",
 clubShort:"Solde insuffisant",
 clubError:"Échec de la copie",
 clubBuy:"Confirmer Casino",
 clubBack:"Revenir au croupier",
 cocoa:"Le bar",
 seeds:"Graines",
 lendCan:"Emprunter l’arrosoir",
 giveBack:"Rendre l’arrosoir",
 gardenApp:"Application Jardin",
 gardenInstall:"Installer Jardin",
 gardenInfo:"Le jardinier",
 gardenWho:"Qui est Antoine",
 gardenHow:"Les plantations",
 gardenWater:"L’arrosage",
 gardenBye:"Au revoir Antoine",
 gardenBack:"Retour au jardinier",
 gardenCancel:"Refuser l’installation",
 gardenCheck:"Appli déjà installée",
 gardenShort:"Pièces manquantes",
 gardenError:"Installation impossible",
 playSport:"Prêter le ballon", endSport:"Rendre le ballon", sportWho:"Le joueur",
 sportBye:"Quitter le joueur", rules:"Règles", winnings:"Récompenses",
 hello: "Accueil",
 coins: "Gagner des pièces", tryOn: "Cabines", buy: "Acheter", store: "Boutique", shopBye: "Au revoir Jacobin",
 who: "Présentation",
 gift: "Cadeau",
 rude: "Tenue",
 sack: "Sac",
 phone: "Téléphone",
 joke: "Blague",
 bye: "Au revoir",
 again: "Continuer",
 quit: "Quitter",
 names: "Liste des participants",
 single: "Un seul participant",
 multiple: "Plusieurs participants",
 winner: "Annonce du gagnant",
 more: "Après un tirage",
 done: "Après le dernier cadeau"
};
const interfaceRoue={
 title: "Titre",
 names: "Question des prénoms",
 amounts: "Question des quantités",
 step1: "Étape des prénoms",
 step2: "Étape des cadeaux",
 guests: "Nombre de personnes",
 toOpen: "Nombre de cadeaux",
 addName: "Aide des prénoms",
 rule: "Règle de la roue",
 field: "Champ du prénom",
 missing: "Prénom absent",
 submit: "Envoi de la liste",
 back: "Retour",
 next: "Passage à la roue",
 launch: "Lancement",
 edit: "Modification des cadeaux",
 spinning: "Rotation",
 stop: "Arrêt",
 listen: "Écouter Porto",
 empty: "Fin de la distribution",
 one: "Total au singulier",
 many: "Total au pluriel"
};
const sport=['playSport','endSport','sportWho','rules','winnings'];
const sources={
 "Fabien":["hello","whoF","tipsF","rodsF","appF","ownedF","shortF","readyF","byeF"],
 "Esprit":["greeting","tirelire","offers","choice","promise","returned","ready","familiar","tourShop","tourGarden","tourCasino","tourMarket","tourVilla","tourCave","tourTent","farewell"],
 "César":["hello","whoC","taleC","jobC","appC","byeC","acceptC","installedC","ownedC","poorC","activeC","doneC","errorC"],
 "Alexandre":["pcWaiting","hello","officeWho","stations","inventory","pcRules","bureau","pcFull","pcOpen","officeCheck","officeReady","officeError","officeShort","officeBye"],
 "Dorothée":["hello","officeWho","markets","trading","headlines","dividends","stops","bourse","officeReady","officeCheck","officeError","officeShort","officeBye"],
 "Arthur":["guardianLoot","hello","returnWon","returnInsured","returnLost","returnFive","returnSix","returnSky","cosmicKey","returnPerfect","guardian","origins","keyring","trial","guardianBye"],
 "Gardiens":["idol","tahmed","hamta","victor","allard","ducasse"],
 "Conseils":["idol","tahmed","hamta","victor","allard","ducasse"],
 "Charles":["hello","rock","games","tables21","wheel","reels","box","clubApp","clubBye","clubReady","clubCheck","clubShort","clubError","cocoa"],
 "Antoine":["hello","seeds","lendCan","giveBack","gardenApp","gardenInstall","gardenCheck","gardenShort","gardenError","gardenWho","gardenHow","gardenWater","gardenBye"],
 "Aboubakar":["hello",...sport,"sportBye"],
 "Kevin Garnett":["hello",...sport,"sportBye"],
 "Jacobin": ["hello","coins","tryOn","buy","store","shopBye"],
 "Amber": ["rodsF","appF","whoF","tipsF","byeF","whoC","taleC","jobC","appC","byeC","officeWho","stations","inventory","bureau","bourse","trading","markets","headlines","stops","officeBye","pcRules","dividends","guardianLoot","guardian","origins","keyring","trial","guardianBye","rock","games","tables21","wheel","reels","box","clubApp","clubBye","cocoa",...["seeds","lendCan","giveBack","gardenApp","gardenWho","gardenHow","gardenWater","gardenBye"],...sport,"sportBye","coins","tryOn","buy","store","shopBye","who","gift","rude","sack","phone","joke","bye"],
 "Porto": ["hello","who","rude","sack","phone","joke","bye","names","single","multiple","winner","more","done"],
 "Choix": ["rodsF","appF","tipsF","whoF","buyF","backF","whoC","taleC","jobC","appC","acceptC","backC","installC","officeWho","stations","inventory","bureau","bourse","trading","markets","headlines","stops","officeBack","officeInstall","pcTwo","pcThree","pcRules","tradingHelp","dividends","guardianLoot","guardian","origins","keyring","trial","rock","games","tables21","wheel","reels","box","clubApp","clubBuy","clubBack","cocoa",...["seeds","lendCan","giveBack","gardenApp","gardenInfo","gardenWho","gardenHow","gardenWater","gardenBack","gardenInstall","gardenCancel"],...sport,"coins","tryOn","buy","store","who","gift","rude","sack","phone","joke","bye","again","quit"]
};
function lire(fichier){
 const file=path.join(__dirname,'Dialogues',fichier+'.txt');
 const contenu=fs.readFileSync(file,'utf8');
 if(contenu.includes('\uFFFD'))throw Error(fichier+'.txt doit être enregistré en UTF-8.');
 return contenu.split(/\r?\n|\r/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
}
function extraire(fichier,cles){
 const champs=new Map();
 let section;
 for(const ligne of lire(fichier)){
   const titre=ligne.match(/^\[(.+)\]$/);
   if(titre){
     const nom=titre[1].trim().normalize('NFC');
     if(champs.has(nom))throw Error(fichier+'.txt — rubrique en double '+ligne);
     section=[];champs.set(nom,section);
   }else{
     if(!section)throw Error(fichier+'.txt — phrase sans rubrique');
     section.push(ligne);
   }
 }
 const result={};
 for(const cle of cles){
   const titre=rubriques[cle],lignes=champs.get(titre);
   if(!lignes?.length)throw Error(fichier+'.txt — rubrique absente ou vide ['+titre+']');
   if(fichier==='Choix'&&lignes.length!==1)throw Error('Choix.txt — un seul bouton sous ['+titre+']');
   result[cle]=fichier==='Choix'?lignes[0]:lignes;
   champs.delete(titre);
 }
 if(champs.size)throw Error(fichier+'.txt — rubrique inconnue ['+champs.keys().next().value+']');
 return result;
}
function lireInterface(){
 const champs=new Map();
 for(const ligne of lire('Cadeaux')){
   const pos=ligne.indexOf('='),nom=ligne.slice(0,pos).trim().normalize('NFC');
   if(pos<1||champs.has(nom))throw Error('Cadeaux.txt — ligne incorrecte ou en double '+ligne);
   champs.set(nom,ligne.slice(pos+1).trim());
 }
 const result={};
 for(const [cle,nom] of Object.entries(interfaceRoue)){
   if(!champs.get(nom))throw Error('Cadeaux.txt — texte absent ou vide pour '+nom);
   result[cle]=champs.get(nom);
 }
 return result;
}
try{
 const textes={};
 for(const [nom,cles] of Object.entries(sources))textes[nom]=extraire(nom,cles);
 textes.Cadeaux=lireInterface();
 const fichier=path.join(__dirname,'repliques.js');
 const entete='// Fichier automatique. Pour écrire les dialogues, ouvre le dossier Dialogues.\n';
 const contenu=entete+'const AmberDialogues='+JSON.stringify(textes,null,1)+';\n';
 let ancien='';
 if(fs.existsSync(fichier)){
   if(!fs.lstatSync(fichier).isFile())throw Error('Chemin inattendu pour repliques.js');
   ancien=fs.readFileSync(fichier,'utf8');
   if(!ancien.startsWith(entete))throw Error('Fichier repliques.js non reconnu.');
 }
 if(ancien!==contenu){
   const brouillon=fichier+'.'+process.pid+'.tmp';
   fs.writeFileSync(brouillon,contenu,{flag:'wx'});
   fs.renameSync(brouillon,fichier);
 }
}catch(e){
 console.error('AMBER — '+e.message);process.exitCode=1;
}
