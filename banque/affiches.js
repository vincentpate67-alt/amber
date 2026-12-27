'use strict';
// L'album et les fenêtres utilisent les mêmes cadrages. Une planche n'est lue
// qu'au moment où une de ses cases apparaît.
const AmberAffiches=(()=>{
 const series=['clefs','voltige','noel','peche','paquets','flocon','arcade'];
 const mascotte=['tirelire','village'];
 const cartes=[
  [
   ['Encore un refrain ?', 'Elle est dans ma note la plus haute.'],
   ['Le duo imprévu', 'Il a piqué ma clé. Il chante faux, en plus.'],
   ['En équilibre', 'Un faux pas et je passe en mineur.'],
   ['La pêche en solo', 'On m’avait dit de chanter dans le lac.'],
   ['Concert de poche', 'Le micro était vendu avec la boîte.'],
   ["Faux départ","On avait dit un pas à gauche !"],
   ["Tout en rythme","Sur le dernier temps… maintenant !"]
  ],[
   ['Sauvegarde rapide', 'Tu veux ta revanche ?'],
   ['Mode avion', 'Qui lui a donné la manette ?'],
   ['Plein écran', 'Ah, il était là, le bouton Continuer.'],
   ['Drôle de prise', 'J’ai débloqué la pêche à la clé !'],
   ['Prêt à jouer', 'Je rentre pile. Il reste même un port USB.'],
   ["Il a du lag ?","Il glisse sans bouger les pieds !"],
   ["Un pixel à droite","Silence, je passe en mode classé."]
  ],[
   ['La clé a germé !', 'Deux arrosages et beaucoup de patience.'],
   ['Voleur de radis !', 'La clé aussi ? Il exagère.'],
   ['Une pousse rare', 'Ça se bouture, une serrure ?'],
   ['Ça mord !', 'Je cherchais mon sécateur, moi.'],
   ['Livraison express', 'La plante, c’est pour toi. Le pot, je le garde.'],
   ["Carotte en fuite","Et mon potager, qui va le surveiller ?"],
   ["Un peu de doigté","Mes cisailles pincent mieux que ça."]
  ],[
   ['Marée de rubis', 'Pas un grain de sel dans la serrure.'],
   ['Avis de grand groin', 'Par vent arrière, il file à douze nœuds.'],
   ['Un glaçon breton', 'J’ai mis la clé au frais. Un peu trop.'],
   ['Belle prise !', 'Celle-là, je ne la remets pas à l’eau.'],
   ['Colis à la dérive', 'Ce bateau manque cruellement de rames.'],
   ["Cap au nord !","Ce type flotte mieux que moi."],
   ["Doucement…","Qui a mis de la houle dans ce truc ?"]
  ],[
   ['Contrôle surprise !', 'Révisons le chapitre sur la chute.'],
   ['La gravité en PLS', 'Ce cochon défie tous mes calculs.'],
   ['Force de levier', 'Ceci est une expérience très sérieuse.'],
   ['Objection !', 'Qui a changé la densité de l’or ?'],
   ['Hors programme', 'Qui a emballé le professeur ?'],
   ["Revenez ici !","On n’a pas fini les changements d’état !"],
   ["Angle parfait","J’avais prévu le frottement. Pas la sueur."]
  ],[
   ['Un double des clés ?', 'La ganache cache un secret.'],
   ['Plaît-il ?!', 'Mon dessert vient de s’envoler.'],
   ['Le dernier service', 'Une clé sur son lit de chocolat.'],
   ['Pêche du jour', 'À servir avec une pincée de sel de lune.'],
   ['Le coffret du chef', 'J’avais commandé une boîte de vingt-quatre.'],
   ["En neige ?","D’habitude je fais ça avec les blancs."],
   ["Le geste du chef","Comme une pince à dresser. En plus gros."]
  ],[
   ['Il reste un papillon…','La tirelire sonne creux.'],
   ['Vingt sur vingt !','J’ai retrouvé ta petite monnaie.'],
   ['J’ai vérifié deux fois.','Même sous le canapé, rien.'],
   ['En orbite à sec !','Je fais le tour de la planète pour une pièce.'],
   ['Une botte !','Fabien m’avait pourtant promis du gros.'],
   ['Le panier à vingt','Amuse-toi. Moi, je garde la monnaie.'],
   ['Ça pousse ?','Antoine dit qu’il faut de la patience.'],
   ['Une tirelire au frais','Mon collègue fond à vue d’œil.']
  ]
 ];
 // Le verso est la réplique prononcée à la confirmation du sauvetage.
 const reponses=[
  [
   'J’ai retrouvé ta clé de sol !',
   'Il me rend la clé. Je lui laisse le micro.',
   'On reste en majeur, finalement.',
   'Les truites réclament un rappel.',
   'Ta clé était dans la doublure.',
   'Voilà. Maintenant, tous à droite !',
   'Pile sur le temps fort !'
  ],[
   'Partie sauvegardée. Tu prends la manette ?',
   'Je lui ai échangé ta clé contre une pile.',
   'Continuer ? J’ai déjà appuyé.',
   'Même pas besoin de mettre un appât !',
   'Parfait. J’installe le deuxième écran.',
   'C’est bon, il a fini de charger.',
   'Bien joué. Et sans lâcher la pince !'
  ],[
   'Une pousse de clé. Première de la saison !',
   'On a négocié. Il garde les radis.',
   'Une serrure, non. Une clé, oui !',
   'Il était accroché à ta clé !',
   'Je t’ai mis du terreau en plus.',
   'Tipus est de garde au potager.',
   'Voilà. On n’a même pas abîmé la tige.'
  ],[
   'Un tour de clé et ça repart !',
   'Il a largué ta clé au-dessus du phare.',
   'Un peu de beurre, et ça glisse tout seul.',
   'Bon, d’accord. Elle est à toi.',
   'Ta clé fait une excellente pagaie.',
   'Je l’embauche comme bouée.',
   'On est à quai. Tout le monde descend !'
  ],[
   'Ta clé reste en haut. Exception admise.',
   'Je vais devoir refaire tout le cours.',
   'Expérience réussie. Note ça, Amber.',
   'J’ai vérifié. C’est bien de l’or.',
   'Déballez-moi avant la sonnerie !',
   'Très bien. La clé reste à l’état solide.',
   'La prochaine fois, je mets des gants.'
  ],[
   'Le cœur est coulant. La clé est à toi.',
   'Bien reçu. Une clé, sans supplément.',
   'À déguster avant que ça ne fonde.',
   'Le chef te laisse la plus belle part.',
   'Vingt-trois carrés et… une clé.',
   'La neige tient. Ta clé aussi.',
   'Dressage impeccable. Envoyez !'
  ],[
   'Vingt pièces et toujours un papillon !',
   'Je te les ai comptées deux fois.',
   'Elles étaient dans le coussin.',
   'Retour en orbite avec vingt pièces.',
   'La botte avait un double fond !',
   'Filet parfait. Je paie ma tournée.',
   'Une belle récolte pour la tirelire.',
   'Il m’a confié ses économies.'
  ]
 ];
 function lire(id,v){
  const [titre,phrase]=cartes[id][v],cochon=id===6;
  const fichier=cochon?mascotte[Math.floor(v/4)]:series[v];
  const col=cochon?v%2:id%3,ligne=cochon?Math.floor(v%4/2):Math.floor(id/3);
  const reponse='«\u00a0'+reponses[id][v].replace(/ ([!?])/g,'\u00a0$1')+'\u00a0»';
  return {titre,reponse,phrase:cochon?phrase:'«\u00a0'+phrase.replace(/ ([!?])/g,'\u00a0$1')+'\u00a0»',fichier:'banque/'+fichier+'.png',
    taille:cochon?'200% 200%':'300% 200%',position:col*(cochon?100:50)+'% '+ligne*100+'%'}
 }
 function poser(image,carte){
  image.style.backgroundImage='url("'+carte.fichier+'")';
  image.style.backgroundSize=carte.taille;
  image.style.backgroundPosition=carte.position
 }
 return {lire,poser,total:id=>cartes[id].length,series:series.length}
})();
