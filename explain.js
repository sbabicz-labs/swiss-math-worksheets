'use strict';

// All three pictures in a lesson show the same idea in different ways.
const teachingSources = {
  fractions: ['IES · WWC 15', 'https://ies.ed.gov/ncee/wwc/PracticeGuide/15/Published'],
  decimal: ['NCETM · 1.24', 'https://ncetm.org.uk/classroom-resources/primm-124-composition-and-calculation-hundredths-and-thousandths/'],
  line: ['IES · WWC 26', 'https://ies.ed.gov/ncee/wwc/PracticeGuide/26/Published'],
  shift: ['NCETM · × 10', 'https://ncetm.org.uk/features/multiplying-by-10-is-it-ok-to-just-put-a-zero/'],
  ten: ['NCETM · 3.1', 'https://ncetm.org.uk/classroom-resources/cp-year-3-unit-1-adding-and-subtracting-across-10/'],
  groups: ['NCETM · 2.06', 'https://www.ncetm.org.uk/classroom-resources/primm-206-structures-quotitive-and-partitive-division/'],
  percent: ['NCETM · 3.10', 'https://www.ncetm.org.uk/classroom-resources/primm-310-linking-fractions-decimals-and-percentages/'],
  rectangle: ['NCETM · 2.16', 'https://www.ncetm.org.uk/classroom-resources/primm-216-multiplicative-contexts-area-and-perimeter-1/'],
};

const guideLessons = {
  pieces: {
    source: 'fractions',
    topics: ['fracbar', 'fracsimp', 'mixed', 'fracopen'],
    diagrams: [
      bars([3, 4], [6, 8]),
      numberLine(['0', '', '1/4', '', '1/2', '', '3/4', '', '1'], 6),
      svgGuide(diagramLabel('3 × 2', 88, 49, 24) + diagramLabel('4 × 2', 88, 94, 24) +
        '<path d="M40 64h96m48 0h42" stroke="#205063" stroke-width="2"/>' +
        diagramLabel('=', 160, 71, 24) + diagramLabel('6', 205, 49, 24) + diagramLabel('8', 205, 94, 24)),
    ],
    en: ['Equivalent fractions', 'Why is 3/4 the same as 6/8?',
      'Fold a strip', 'Fold paper into four equal parts and colour three. Fold each part in half again. Count the coloured pieces. Has the coloured length changed?',
      'Point to the same spot', 'Walk three quarters of a metre. Now mark eighths between the quarter marks. Count six small steps to the same spot.',
      'Double both numbers', 'Each quarter becomes two eighths. Twice as many pieces make a whole, and twice as many are coloured. Multiply both numbers by two.',
      'What is 2/3 in sixths?', '4/6',
      'If 6/8 looks bigger, place the strips on top of each other. Where does the colour stop?'],
    de: ['Gleichwertige Brüche', 'Warum ist 3/4 gleich viel wie 6/8?',
      'Papier falten', 'Faltet einen Streifen in vier gleiche Teile und färbt drei davon. Halbiert jeden Teil nochmals. Zählt die farbigen Teile. Hat sich die gefärbte Länge verändert?',
      'Auf denselben Punkt zeigen', 'Geht drei Viertel eines Meters. Markiert zwischen den Vierteln die Achtel. Zählt sechs kleine Schritte bis zum selben Punkt.',
      'Beide Zahlen verdoppeln', 'Aus jedem Viertel werden zwei Achtel. Das Ganze hat doppelt so viele Teile. Auch die farbigen Teile verdoppeln sich. Multipliziert beide Zahlen mit zwei.',
      'Wie viel sind 2/3 in Sechsteln?', '4/6',
      'Wirkt 6/8 grösser? Legt die Streifen aufeinander. Wo endet die Farbe?'],
    fr: ['Fractions équivalentes', 'Pourquoi 3/4 et 6/8 sont-ils égaux ?',
      'Plier une bande', 'Pliez une bande en quatre parts égales et coloriez-en trois. Pliez à nouveau chaque part en deux. Comptez les parts coloriées. La longueur coloriée a-t-elle changé ?',
      'Montrer le même point', 'Avancez de trois quarts de mètre. Marquez les huitièmes entre les quarts. Comptez six petits pas pour arriver au même point.',
      'Doubler les deux nombres', 'Chaque quart devient deux huitièmes. Le tout a deux fois plus de parts et le nombre de parts coloriées double aussi. Multipliez les deux nombres par deux.',
      'Combien de sixièmes valent 2/3 ?', '4/6',
      'Si 6/8 semble plus grand, superposez les bandes. Où s’arrête la couleur ?'],
    it: ['Frazioni equivalenti', 'Perché 3/4 e 6/8 hanno lo stesso valore?',
      'Piegare una striscia', 'Piegate la carta in quattro parti uguali e coloratene tre. Piegate ogni parte di nuovo a metà. Contate le parti colorate. La lunghezza colorata è cambiata?',
      'Indicare lo stesso punto', 'Percorrete tre quarti di metro. Segnate gli ottavi fra i quarti. Contate sei piccoli passi per arrivare allo stesso punto.',
      'Raddoppiare i due numeri', 'Ogni quarto diventa due ottavi. Il numero di parti dell’intero raddoppia e anche le parti colorate raddoppiano. Moltiplicate entrambi i numeri per due.',
      'Quanti sesti sono 2/3?', '4/6',
      'Se 6/8 sembra maggiore, sovrapponete le strisce. Dove finisce il colore?'],
  },
  compareFractions: {
    source: 'fractions',
    topics: ['fraccmp'],
    diagrams: [
      bars([1, 3], [1, 5]),
      numberLine(['0', '', '', '1/5', '', '1/3', '', '', '', '', '', '', '', '', '', '1'], 5),
      bars([5, 15], [3, 15]),
    ],
    en: ['Comparing fractions', 'Which is bigger, 1/3 or 1/5?',
      'Share the same bar', 'Draw two bars of the same length. Split one equally among three people and the other among five. Which group gives each person more?',
      'Start at zero', 'Put both fractions on one line. Trace a fifth from zero, then a third from zero. The point further to the right is the larger number.',
      'Make matching pieces', 'Split each third into five and each fifth into three. Both bars now have 15 equal pieces. Compare five pieces with three.',
      'Which is bigger, 1/6 or 1/4?', '1/4 > 1/6',
      'If five sounds bigger, compare one piece from each bar. Are the two whole bars the same length?'],
    de: ['Brüche vergleichen', 'Was ist grösser, 1/3 oder 1/5?',
      'Gleich viel verteilen', 'Zeichnet zwei gleich lange Streifen. Teilt einen gerecht unter drei Kindern auf, den anderen unter fünf. Wo bekommt jedes Kind mehr?',
      'Bei null starten', 'Markiert beide Brüche am gleichen Zahlenstrahl. Geht von null aus erst ein Fünftel, dann wieder von null aus ein Drittel weit. Weiter rechts liegt die grössere Zahl.',
      'Gleiche Stücke bilden', 'Teilt jedes Drittel in fünf und jedes Fünftel in drei gleiche Stücke. Beide Streifen haben nun 15 Teile. Vergleicht fünf Teile mit drei.',
      'Was ist grösser, 1/6 oder 1/4?', '1/4 > 1/6',
      'Klingt fünf grösser? Vergleicht je ein Stück. Sind die beiden ganzen Streifen gleich lang?'],
    fr: ['Comparer des fractions', 'Quelle fraction est la plus grande, 1/3 ou 1/5 ?',
      'Partager une bande', 'Dessinez deux bandes de même longueur. Partagez la première équitablement entre trois enfants et la seconde entre cinq. Qui reçoit la plus grande part ?',
      'Partir de zéro', 'Placez les deux fractions sur la même droite. Avancez d’un cinquième depuis zéro, puis d’un tiers en repartant de zéro. Le nombre le plus à droite est le plus grand.',
      'Former les mêmes parts', 'Divisez chaque tiers en cinq et chaque cinquième en trois parts égales. Les deux bandes ont maintenant 15 parts. Comparez cinq parts à trois.',
      'Quelle fraction est la plus grande, 1/6 ou 1/4 ?', '1/4 > 1/6',
      'Si cinq semble plus grand, comparez une part de chaque bande. Les deux bandes entières ont-elles la même longueur ?'],
    it: ['Confrontare frazioni', 'Qual è la frazione maggiore, 1/3 o 1/5?',
      'Dividere una striscia', 'Disegnate due strisce della stessa lunghezza. Dividete la prima in parti uguali tra tre bambini e la seconda tra cinque. Chi riceve di più?',
      'Partire da zero', 'Segnate le due frazioni sulla stessa retta. Percorrete un quinto da zero, poi un terzo ripartendo da zero. Il numero più a destra è il maggiore.',
      'Creare parti uguali', 'Dividete ogni terzo in cinque e ogni quinto in tre parti uguali. Ora entrambe le strisce hanno 15 parti. Confrontate cinque parti con tre.',
      'Qual è la frazione maggiore, 1/6 o 1/4?', '1/4 > 1/6',
      'Se cinque sembra maggiore, confrontate una parte di ciascuna striscia. Le due strisce intere sono lunghe uguali?'],
  },
  rectangle: {
    source: 'rectangle',
    topics: ['rect'],
    diagrams: [tileRectangle(4, true), tileRectangle(4), tileRectangle(6)],
    en: ['Area and perimeter', 'What can a 4 cm by 3 cm rectangle tell us?',
      'Trace the edge', 'Run a finger around the four sides. Start at a corner and return to it. The perimeter is how far you travel. Add 4 + 3 + 4 + 3 to get 14 cm.',
      'Cover the inside', 'Fill the rectangle with squares that each measure 1 cm by 1 cm. There are three rows of four. The area is 12 square centimetres (12 cm²).',
      'Rearrange the tiles', 'Make two rows of six with the same 12 squares. The area stays the same. Trace the new edge. Why is the perimeter now 16 cm?',
      'A square has sides of 3 cm. Find its perimeter and area.', '12 cm · 9 cm²',
      'Ask what you would buy for each job. Would you use string for the border or tiles for the floor?'],
    de: ['Umfang und Fläche', 'Was verrät ein Rechteck von 4 cm mal 3 cm?',
      'Den Rand nachfahren', 'Fahrt mit dem Finger von einer Ecke aus an allen vier Seiten entlang bis zum Start. Der Weg ist der Umfang. 4 + 3 + 4 + 3 ergibt 14 cm.',
      'Das Innere auslegen', 'Legt das Rechteck mit Quadraten von 1 cm mal 1 cm aus. Drei Reihen mit je vier Quadraten ergeben eine Fläche von 12 Quadratzentimetern (12 cm²).',
      'Die Plättchen umlegen', 'Legt dieselben 12 Quadrate in zwei Reihen zu je sechs. Die Fläche bleibt gleich. Fahrt den neuen Rand nach. Warum ist der Umfang jetzt 16 cm?',
      'Ein Quadrat hat 3 cm Seitenlänge. Wie gross sind Umfang und Fläche?', '12 cm · 9 cm²',
      'Was würdet ihr dafür kaufen? Braucht ihr Schnur für den Rand oder Platten für den Boden?'],
    fr: ['Aire et périmètre', 'Que mesure-t-on sur un rectangle de 4 cm sur 3 cm ?',
      'Suivre le bord', 'Faites le tour des quatre côtés avec le doigt. Partez d’un sommet et revenez au même point. Le périmètre est la distance parcourue. 4 + 3 + 4 + 3 donne 14 cm.',
      'Couvrir l’intérieur', 'Couvrez le rectangle de carrés de 1 cm de côté. Il y a trois rangées de quatre carrés. L’aire est de 12 centimètres carrés (12 cm²).',
      'Déplacer les carrés', 'Formez deux rangées de six avec les mêmes 12 carrés. L’aire reste la même. Suivez le nouveau bord. Pourquoi le périmètre est-il maintenant de 16 cm ?',
      'Un carré mesure 3 cm de côté. Trouvez son périmètre et son aire.', '12 cm · 9 cm²',
      'Que faudrait-il acheter ? De la ficelle pour le bord ou des carreaux pour le sol ?'],
    it: ['Area e perimetro', 'Cosa misura un rettangolo di 4 cm per 3 cm?',
      'Seguire il bordo', 'Seguite i quattro lati con un dito partendo da un vertice e tornando al punto di partenza. Il percorso è il perimetro. Sommando 4 + 3 + 4 + 3 si ottengono 14 cm.',
      'Coprire l’interno', 'Coprite il rettangolo con quadrati di 1 cm di lato. Ci sono tre righe di quattro quadrati. L’area è di 12 centimetri quadrati (12 cm²).',
      'Spostare i quadrati', 'Formate due righe da sei con gli stessi 12 quadrati. L’area resta uguale. Seguite il nuovo bordo. Perché ora il perimetro è di 16 cm?',
      'Un quadrato ha il lato di 3 cm. Trova il perimetro e l’area.', '12 cm · 9 cm²',
      'Cosa comprereste? Uno spago per il bordo o delle piastrelle per il pavimento?'],
  },
  fractions: {
    source: 'fractions',
    topics: ['fracadd'],
    diagrams: [
      bars([1, 4], [3, 4, 1]),
      numberLine(['0', '1/4', '1/2', '3/4', '1'], 3, [[0, 1, '+1/4'], [1, 3, '+2/4']]),
      equations('1/4 + 2/4 = 3/4', '3/4 − 2/4 = 1/4'),
    ],
    en: ['Adding and subtracting fractions', 'How much is 1/4 + 2/4?',
      'Build the whole', 'Cut a sandwich into four equal strips. Put one strip down, then two more. What size is each piece? Count the three quarters on the plate.',
      'Walk in quarters', 'Start at zero. Move one quarter, then another two. Say each landing aloud. A step backwards takes a quarter away.',
      'Undo the operation', 'The bottom number names the size of each piece. Add only the top numbers. Check by taking two quarters away from three quarters.',
      'What is 4/5 − 2/5?', '2/5',
      'If you hear 3/8, point to one piece. Did it shrink to an eighth when you moved it?'],
    de: ['Brüche addieren und subtrahieren', 'Wie viel ist 1/4 + 2/4?',
      'Das Ganze legen', 'Schneidet ein Sandwich in vier gleiche Streifen. Legt zuerst einen hin und dann zwei dazu. Wie gross ist jedes Stück? Zählt die drei Viertel auf dem Teller.',
      'In Vierteln gehen', 'Startet bei null. Geht ein Viertel vor und dann zwei weitere. Nennt jeden Landepunkt. Ein Schritt zurück nimmt ein Viertel weg.',
      'Rückwärts prüfen', 'Der Nenner benennt die Grösse der Teile. Addiert nur die Zähler. Nehmt zur Probe von drei Vierteln wieder zwei Viertel weg.',
      'Wie viel ist 4/5 − 2/5?', '2/5',
      'Kommt 3/8 heraus? Zeige auf ein Stück. Ist es beim Verschieben zu einem Achtel geworden?'],
    fr: ['Additionner et soustraire des fractions', 'Combien font 1/4 + 2/4 ?',
      'Composer le tout', 'Coupez une tartine en quatre bandes égales. Posez une bande puis deux autres. Quelle est la taille de chaque morceau ? Comptez les trois quarts dans l’assiette.',
      'Avancer par quarts', 'Partez de zéro. Avancez d’un quart puis de deux autres. Nommez chaque point atteint. Un pas en arrière enlève un quart.',
      'Vérifier à l’envers', 'Le dénominateur indique la taille des parts. Additionnez seulement les numérateurs. Vérifiez en retirant deux quarts de trois quarts.',
      'Combien font 4/5 − 2/5 ?', '2/5',
      'Si tu entends 3/8, montre une part. Est-elle devenue un huitième en la déplaçant ?'],
    it: ['Sommare e sottrarre frazioni', 'Quanto fa 1/4 + 2/4?',
      'Costruire l’intero', 'Tagliate un panino in quattro strisce uguali. Mettetene una sul piatto, poi altre due. Quanto è grande ogni pezzo? Contate i tre quarti.',
      'Avanzare a quarti', 'Partite da zero. Avanzate di un quarto e poi di altri due. Dite dove arrivate a ogni passo. Un passo indietro toglie un quarto.',
      'Verificare al contrario', 'Il denominatore indica la grandezza delle parti. Sommate solo i numeratori. Verificate togliendo due quarti da tre quarti.',
      'Quanto fa 4/5 − 2/5?', '2/5',
      'Se senti 3/8, indica una parte. È diventata un ottavo spostandola?'],
  },
  share: {
    source: 'fractions',
    topics: ['fracof', 'fracstory', 'prop'],
    diagrams: [
      counters(4, 5, 3),
      numberLine(['0', '5', '10', '15', '20'], 3, [[0, 1, '+5'], [1, 2, '+5'], [2, 3, '+5']]),
      equations('20 ÷ 4 = 5', '3 × 5 = 15'),
    ],
    en: ['A fraction of a quantity', 'What is 3/4 of 20?',
      'Share out twenty objects', 'Deal twenty buttons into four equal rows. Cover one row. Count the buttons in the three visible rows. How many are hidden?',
      'Take equal jumps', 'Mark 0 and 20 on a strip. Fold it into quarters. Each jump is five. Make three jumps and read the number you land on.',
      'Find one part first', 'The bottom number tells how many groups to make. Divide 20 by four. The top number tells how many groups to take. Multiply five by three.',
      'What is 2/3 of 18?', '12',
      'If the answer is five, ask which fraction one row represents. How many rows do we want?'],
    de: ['Bruchteil einer Menge', 'Wie viel sind 3/4 von 20?',
      'Zwanzig Dinge verteilen', 'Verteilt zwanzig Knöpfe auf vier gleich lange Reihen. Deckt eine Reihe ab. Zählt die Knöpfe in den drei sichtbaren Reihen. Wie viele sind versteckt?',
      'Gleich grosse Sprünge machen', 'Schreibt 0 und 20 an die Enden eines Streifens. Faltet ihn in Viertel. Jeder Sprung zählt fünf. Springt dreimal und lest den Wert ab.',
      'Zuerst einen Teil finden', 'Der Nenner sagt, wie viele Gruppen es gibt. Teilt 20 durch vier. Der Zähler sagt, wie viele Gruppen ihr nehmt. Multipliziert fünf mit drei.',
      'Wie viel sind 2/3 von 18?', '12',
      'Lautet die Antwort fünf? Frage, für welchen Bruch eine Reihe steht. Wie viele Reihen suchen wir?'],
    fr: ['Fraction d’une quantité', 'Combien font les 3/4 de 20 ?',
      'Répartir vingt objets', 'Répartissez vingt boutons en quatre rangées égales. Cachez une rangée. Comptez les boutons des trois rangées visibles. Combien sont cachés ?',
      'Faire des sauts égaux', 'Écrivez 0 et 20 aux bouts d’une bande. Pliez-la en quatre. Chaque saut vaut cinq. Faites trois sauts et lisez le nombre atteint.',
      'Trouver une part', 'Le dénominateur donne le nombre de groupes. Divisez 20 par quatre. Le numérateur indique combien de groupes prendre. Multipliez cinq par trois.',
      'Combien font les 2/3 de 18 ?', '12',
      'Si la réponse est cinq, demande quelle fraction représente une rangée. Combien de rangées cherche-t-on ?'],
    it: ['Frazione di una quantità', 'Quanto sono i 3/4 di 20?',
      'Distribuire venti oggetti', 'Distribuite venti bottoni in quattro file uguali. Coprite una fila. Contate i bottoni delle tre file visibili. Quanti sono nascosti?',
      'Fare salti uguali', 'Scrivete 0 e 20 agli estremi di una striscia. Piegatela in quattro. Ogni salto vale cinque. Fate tre salti e leggete il numero di arrivo.',
      'Trovare prima una parte', 'Il denominatore indica il numero di gruppi. Dividete 20 per quattro. Il numeratore dice quanti gruppi prendere. Moltiplicate cinque per tre.',
      'Quanto sono i 2/3 di 18?', '12',
      'Se la risposta è cinque, chiedi quale frazione rappresenta una riga. Quante righe ci servono?'],
  },
  decimal: {
    source: 'decimal',
    topics: ['decplace', 'decforms', 'decfrac', 'fracdec'],
    diagrams: [
      hundredGrid(35),
      columns(['1', '1/10', '1/100', '1/1000'], ['0', '3', '5', '0']),
      numberLine(['0.30', '', '', '', '', '0.35', '', '', '', '', '0.40'], 5),
    ],
    en: ['Decimal place value', 'Why is 0.35 the same as 35/100?',
      'Colour a square', 'Draw a square with 100 little boxes. Shade three full rows and five more boxes. Each box is one hundredth. Count the 35 shaded boxes.',
      'Read the columns', 'Each place to the right is ten times smaller. Read three tenths and five hundredths. Write a zero in the thousandths column. The value stays the same.',
      'Zoom in on a line', 'Between 0.30 and 0.40 make ten equal steps. Five steps of 0.01 reach 0.35. Ask which end is closer.',
      'Write 0.7 in hundredths.', '70/100 = 0.70',
      'If 0.35 sounds larger than 0.5, shade 50 boxes on a second grid. Which has more colour?'],
    de: ['Stellenwerte bei Dezimalzahlen', 'Warum ist 0.35 gleich 35/100?',
      'Ein Quadrat färben', 'Zeichnet ein Quadrat mit 100 Kästchen. Färbt drei ganze Reihen und fünf weitere Kästchen. Jedes steht für ein Hundertstel. Zählt die 35 farbigen Kästchen.',
      'Die Spalten lesen', 'Nach rechts wird jeder Stellenwert zehnmal kleiner. Lest drei Zehntel und fünf Hundertstel. Schreibt bei den Tausendsteln eine Null dazu. Der Wert bleibt gleich.',
      'Den Zahlenstrahl vergrössern', 'Teilt den Abstand von 0.30 bis 0.40 in zehn gleiche Schritte. Fünf Schritte von je 0.01 führen zu 0.35. Welches Ende liegt näher?',
      'Schreibt 0.7 in Hundertsteln.', '70/100 = 0.70',
      'Scheint 0.35 grösser als 0.5? Färbt auf einem zweiten Feld 50 Kästchen. Wo ist mehr Farbe?'],
    fr: ['Valeur des chiffres décimaux', 'Pourquoi 0.35 est-il égal à 35/100 ?',
      'Colorier un carré', 'Dessinez un carré de 100 cases. Coloriez trois rangées puis cinq cases de plus. Chaque case vaut un centième. Comptez les 35 cases coloriées.',
      'Lire les colonnes', 'Chaque position vers la droite vaut dix fois moins. Lisez trois dixièmes et cinq centièmes. Ajoutez un zéro dans les millièmes. La valeur reste la même.',
      'Agrandir la droite', 'Entre 0.30 et 0.40, faites dix pas égaux. Cinq pas de 0.01 mènent à 0.35. Quelle extrémité est la plus proche ?',
      'Écrivez 0.7 en centièmes.', '70/100 = 0.70',
      'Si 0.35 semble plus grand que 0.5, coloriez 50 cases sur une autre grille. Laquelle est la plus remplie ?'],
    it: ['Valore delle cifre decimali', 'Perché 0.35 equivale a 35/100?',
      'Colorare un quadrato', 'Disegnate un quadrato con 100 caselle. Colorate tre file e altre cinque caselle. Ogni casella vale un centesimo. Contate le 35 caselle colorate.',
      'Leggere le colonne', 'Ogni posizione a destra vale dieci volte meno. Leggete tre decimi e cinque centesimi. Aggiungete uno zero nei millesimi. Il valore resta uguale.',
      'Ingrandire la retta', 'Tra 0.30 e 0.40 fate dieci passi uguali. Cinque passi da 0.01 portano a 0.35. Quale estremità è più vicina?',
      'Scrivete 0.7 in centesimi.', '70/100 = 0.70',
      'Se 0.35 sembra maggiore di 0.5, colorate 50 caselle su una seconda griglia. Qual è più piena?'],
  },
  line: {
    source: 'line',
    topics: ['decline', 'decseq'],
    diagrams: [
      numberLine(['0.140', '', '', '', '', '', '', '?', '', '', '0.150'], 7),
      equations('0.150 − 0.140 = 0.010', '0.010 ÷ 10 = 0.001', '0.140 + 0.007 = 0.147'),
      numberLine(['0.140', '', '', '', '', '', '', '0.147', '', '', '0.150'], 7, [[10, 7, '−0.003']]),
    ],
    en: ['Reading decimal number lines', 'What is the seventh step after 0.14?',
      'Count the gaps', 'Point to 0.14 and 0.15. Count the spaces between marks, including the last one. Eleven marks give ten equal spaces. Put a finger on the seventh step.',
      'Find the size of a step', 'Write both numbers with three decimal places. Subtract to find the whole gap. Divide by ten spaces. Each step is one thousandth. Add seven steps.',
      'Go backwards', 'Start at 0.150. The target is three small steps to the left. Say 0.149, 0.148, 0.147. Do the two directions agree?',
      'What is the fourth step after 0.140?', '0.144',
      'If the first mark counts as one, stand on the start. How many steps have we taken so far?'],
    de: ['Dezimalzahlen am Zahlenstrahl', 'Wo liegt der siebte Schritt nach 0.14?',
      'Abstände zählen', 'Zeigt auf 0.14 und 0.15. Zählt die Zwischenräume bis zum letzten Strich. Elf Striche ergeben zehn gleiche Abstände. Legt einen Finger auf den siebten Schritt.',
      'Schrittgrösse bestimmen', 'Schreibt beide Zahlen mit drei Nachkommastellen. Subtrahiert für den gesamten Abstand und teilt durch zehn. Jeder Schritt ist ein Tausendstel. Addiert sieben Schritte.',
      'Rückwärts gehen', 'Beginnt bei 0.150. Das Ziel liegt drei kleine Schritte links. Zählt 0.149, 0.148, 0.147. Kommt ihr von beiden Seiten am selben Punkt an?',
      'Wo liegt der vierte Schritt nach 0.140?', '0.144',
      'Wird der erste Strich mitgezählt? Stellt euch auf den Start. Wie viele Schritte seid ihr schon gegangen?'],
    fr: ['Lire une droite graduée', 'Où arrive-t-on sept pas après 0.14 ?',
      'Compter les intervalles', 'Montrez 0.14 et 0.15. Comptez les espaces jusqu’au dernier trait. Onze traits donnent dix intervalles égaux. Posez un doigt au bout du septième pas.',
      'Trouver le pas', 'Écrivez les deux nombres avec trois décimales. Calculez la différence et divisez-la par dix. Chaque pas vaut un millième. Ajoutez sept pas.',
      'Reculer', 'Partez de 0.150. La cible est trois petits pas à gauche. Dites 0.149, 0.148, 0.147. Les deux chemins donnent-ils le même résultat ?',
      'Où arrive-t-on quatre pas après 0.140 ?', '0.144',
      'Si le premier trait compte pour un, posez le doigt au départ. Combien de pas avez-vous déjà faits ?'],
    it: ['Leggere la retta dei decimali', 'Dove si arriva sette passi dopo 0.14?',
      'Contare gli intervalli', 'Indicate 0.14 e 0.15. Contate gli spazi fino all’ultima tacca. Undici tacche danno dieci intervalli uguali. Mettete un dito alla fine del settimo passo.',
      'Trovare il passo', 'Scrivete entrambi i numeri con tre cifre decimali. Calcolate la differenza e dividetela per dieci. Ogni passo vale un millesimo. Aggiungete sette passi.',
      'Tornare indietro', 'Partite da 0.150. La meta è tre piccoli passi a sinistra. Dite 0.149, 0.148, 0.147. I due percorsi danno lo stesso risultato?',
      'Dove si arriva quattro passi dopo 0.140?', '0.144',
      'Se il primo segno conta come uno, mettete il dito sulla partenza. Quanti passi avete già fatto?'],
  },
  shift: {
    source: 'shift',
    topics: ['dec10', 'mul10', 'tens', 'decmul'],
    diagrams: [
      columns(['10', '1', '1/10', '1/100'], ['', '3', '5', '0'], ['3', '5', '0', '']),
      equations('3.5 m = 35 dm', '1 m = 10 dm'),
      equations('3.5 × 10 = 35', '35 ÷ 10 = 3.5', '35 ÷ 100 = 0.35'),
    ],
    en: ['Multiplying and dividing by ten', 'Why does 3.5 × 10 give 35?',
      'Move digit cards', 'Write the digits on cards. For times ten, move every card one column left. Three ones become three tens. Five tenths become five ones.',
      'Measure in smaller units', 'Lay out three metres and half a metre. Count ten decimetres for each metre and five more for the half. The same length now reads 35 dm.',
      'Reverse the move', 'Divide 35 by ten. Move each digit one column right to return to 3.5. Divide by ten again. Add a zero in the empty ones column.',
      'What is 0.47 × 100?', '47',
      'If the answer is 3.50, compare it with 3.5 francs. Would adding that zero buy ten times as much?'],
    de: ['Mal und durch zehn', 'Warum ergibt 3.5 · 10 genau 35?',
      'Ziffernkarten verschieben', 'Schreibt die Ziffern auf Karten. Bei mal zehn wandert jede Karte eine Spalte nach links. Drei Einer werden zu drei Zehnern und fünf Zehntel zu fünf Einern.',
      'In kleineren Einheiten messen', 'Legt dreieinhalb Meter ab. Zählt für jeden Meter zehn Dezimeter und für den halben noch fünf. Dieselbe Länge misst jetzt 35 dm.',
      'Zurückschieben', 'Teilt 35 durch zehn. Schiebt jede Ziffer eine Spalte nach rechts, zurück zu 3.5. Teilt nochmals durch zehn. Setzt bei den Einern eine Null ein.',
      'Wie viel ist 0.47 · 100?', '47',
      'Ist das Ergebnis 3.50? Vergleicht es mit 3.5 Franken. Kann man mit der zusätzlichen Null zehnmal so viel kaufen?'],
    fr: ['Multiplier et diviser par dix', 'Pourquoi 3.5 × 10 donne-t-il 35 ?',
      'Déplacer les chiffres', 'Écrivez les chiffres sur des cartes. Pour multiplier par dix, déplacez chaque carte d’une colonne à gauche. Trois unités deviennent trois dizaines et cinq dixièmes deviennent cinq unités.',
      'Mesurer en petites unités', 'Mesurez trois mètres et demi. Comptez dix décimètres par mètre et cinq de plus pour le demi-mètre. La même longueur vaut 35 dm.',
      'Faire le chemin inverse', 'Divisez 35 par dix. Déplacez chaque chiffre d’une colonne à droite pour retrouver 3.5. Divisez encore par dix. Placez un zéro dans les unités.',
      'Combien font 0.47 × 100 ?', '47',
      'Si la réponse est 3.50, comparez avec 3.5 francs. Ce zéro permet-il d’acheter dix fois plus ?'],
    it: ['Moltiplicare e dividere per dieci', 'Perché 3.5 × 10 fa 35?',
      'Spostare le cifre', 'Scrivete le cifre su cartoncini. Per moltiplicare per dieci spostate ogni cifra di una colonna a sinistra. Tre unità diventano tre decine e cinque decimi diventano cinque unità.',
      'Misurare in unità più piccole', 'Misurate tre metri e mezzo. Contate dieci decimetri per ogni metro e cinque per il mezzo metro. La stessa lunghezza misura 35 dm.',
      'Tornare indietro', 'Dividete 35 per dieci. Spostate ogni cifra di una colonna a destra per tornare a 3.5. Dividete di nuovo per dieci e mettete uno zero nelle unità.',
      'Quanto fa 0.47 × 100?', '47',
      'Se il risultato è 3.50, confrontatelo con 3.5 franchi. Con quello zero si compra dieci volte tanto?'],
  },
  sums: {
    source: 'decimal',
    topics: ['decadd', 'decsum', 'decstory', 'money'],
    diagrams: [
      columns(['1', '1/10', '1/100'], ['1', '2', '0'], ['0', '3', '5'], ['1', '5', '5']),
      numberLine(['1.20', '', '', '', '', '', '1.50', '1.55'], 7, [[0, 6, '+0.30'], [6, 7, '+0.05']]),
      equations('120 + 35 = 155', '155 ÷ 100 = 1.55'),
    ],
    en: ['Adding decimals', 'How much is 1.2 + 0.35?',
      'Line up the places', 'Write 1.2 as 1.20. Align the decimal points. Add hundredths to hundredths, then tenths to tenths and ones to ones. Cover one column at a time.',
      'Make two jumps', 'Split 0.35 into 0.30 and 0.05. From 1.20 jump by three tenths to 1.50. One small step adds five hundredths.',
      'Pay in coins', 'Think in francs. Turn both amounts into centimes and add 120 and 35. Change 155 centimes back into francs. How much would you get back from two francs?',
      'What is 2 − 1.55?', '0.45',
      'If the 2 ends up over the 5, ask what each digit is worth. Where do 20 centimes belong?'],
    de: ['Dezimalzahlen addieren', 'Wie viel ist 1.2 + 0.35?',
      'Stellen untereinander schreiben', 'Schreibt 1.2 als 1.20. Die Dezimalpunkte stehen untereinander. Addiert zuerst die Hundertstel, dann die Zehntel und die Einer. Deckt die anderen Spalten ab.',
      'Zwei Sprünge machen', 'Zerlegt 0.35 in 0.30 und 0.05. Springt von 1.20 um drei Zehntel bis 1.50. Ein kleiner Schritt bringt euch fünf Hundertstel weiter.',
      'Mit Münzen bezahlen', 'Rechnet in Rappen. Addiert 120 und 35. Tauscht die 155 Rappen wieder in Franken um. Wie viel bekommt ihr bei zwei Franken zurück?',
      'Wie viel ist 2 − 1.55?', '0.45',
      'Steht die 2 über der 5? Fragt, wie viel jede Ziffer wert ist. Wohin gehören 20 Rappen?'],
    fr: ['Additionner des décimaux', 'Combien font 1.2 + 0.35 ?',
      'Aligner les positions', 'Écrivez 1.2 sous la forme 1.20. Alignez les séparateurs décimaux. Additionnez les centièmes puis les dixièmes puis les unités. Cachez les autres colonnes.',
      'Faire deux sauts', 'Décomposez 0.35 en 0.30 et 0.05. Depuis 1.20, avancez de trois dixièmes jusqu’à 1.50. Un petit pas ajoute cinq centièmes.',
      'Payer en pièces', 'Calculez en centimes. Additionnez 120 et 35. Changez 155 centimes en francs. Quelle monnaie recevrez-vous en donnant deux francs ?',
      'Combien font 2 − 1.55 ?', '0.45',
      'Si le 2 est au-dessus du 5, demande ce que vaut chaque chiffre. Où placer les 20 centimes ?'],
    it: ['Sommare numeri decimali', 'Quanto fa 1.2 + 0.35?',
      'Allineare le posizioni', 'Scrivete 1.2 come 1.20. Allineate i separatori decimali. Sommate i centesimi, poi i decimi e infine le unità. Coprite le altre colonne.',
      'Fare due salti', 'Scomponete 0.35 in 0.30 e 0.05. Partite da 1.20 e saltate di tre decimi fino a 1.50. Un piccolo passo aggiunge cinque centesimi.',
      'Pagare con monete', 'Calcolate in centesimi. Sommate 120 e 35. Convertite 155 centesimi in franchi. Quanto resto ricevete pagando con due franchi?',
      'Quanto fa 2 − 1.55?', '0.45',
      'Se il 2 è sopra il 5, chiedi quanto vale ogni cifra. Dove vanno i 20 centesimi?'],
  },
  ten: {
    source: 'ten',
    topics: ['add', 'sub', 'bonds', 'double', 'missing', 'chain', 'coladd', 'colsub'],
    diagrams: [
      tenFrame(),
      numberLine(['8', '9', '10', '11', '12', '13'], 5, [[0, 2, '+2'], [2, 5, '+3']]),
      equations('5 = 2 + 3', '8 + 2 + 3 = 13', '13 − 5 = 8'),
    ],
    en: ['Making ten', 'How can we add 8 + 5?',
      'Fill a ten-frame', 'Draw two rows of five spaces. Put eight buttons inside. Add five more in another colour. How many fill the frame and how many stay outside?',
      'Hop to ten', 'Stand on eight. Take two steps to reach ten. Now take the three steps left over. Say the numbers as you go.',
      'Split and check', 'Split five into two and three. Add the two to eight first. Count three more. Take five away from thirteen to check.',
      'Can you make ten to solve 7 + 6?', '7 + 3 + 3 = 13',
      'If the answer is 12, start on 8. Count the jumps, keeping the starting point at zero jumps.'],
    de: ['Über den Zehner rechnen', 'Wie können wir 8 + 5 rechnen?',
      'Das Zehnerfeld füllen', 'Zeichnet zwei Reihen mit je fünf Feldern. Legt acht Knöpfe hinein. Nehmt fünf weitere in einer anderen Farbe. Wie viele füllen das Feld und wie viele bleiben draussen?',
      'Zur Zehn hüpfen', 'Stellt euch auf die Acht. Geht zwei Schritte bis zur Zehn. Geht dann die übrigen drei Schritte. Zählt dabei laut.',
      'Zerlegen und prüfen', 'Zerlegt fünf in zwei und drei. Zählt zuerst zwei zur Acht und dann drei dazu. Nehmt zur Probe fünf von dreizehn weg.',
      'Wie rechnet ihr 7 + 6 über die Zehn?', '7 + 3 + 3 = 13',
      'Kommt 12 heraus? Startet auf der 8. Zählt die Sprünge. Am Start sind es noch null.'],
    fr: ['Passer par dix', 'Comment calculer 8 + 5 ?',
      'Remplir dix cases', 'Dessinez deux rangées de cinq cases et placez huit boutons. Ajoutez cinq boutons d’une autre couleur. Combien complètent la grille ? Combien restent dehors ?',
      'Sauter jusqu’à dix', 'Partez de huit. Faites deux pas jusqu’à dix, puis les trois pas restants. Dites les nombres à voix haute.',
      'Décomposer et vérifier', 'Décomposez cinq en deux et trois. Ajoutez deux à huit, puis encore trois. Retirez cinq de treize pour vérifier.',
      'Comment calculer 7 + 6 en passant par dix ?', '7 + 3 + 3 = 13',
      'Si le résultat est 12, partez du 8 et comptez les bonds. Au départ, on a fait zéro bond.'],
    it: ['Passare dal dieci', 'Come si calcola 8 + 5?',
      'Riempire dieci caselle', 'Disegnate due file di cinque caselle e mettete otto bottoni. Aggiungetene cinque di un altro colore. Quanti completano la griglia? Quanti restano fuori?',
      'Saltare fino a dieci', 'Partite da otto. Fate due passi fino a dieci, poi i tre passi rimasti. Dite i numeri ad alta voce.',
      'Scomporre e verificare', 'Scomponete cinque in due e tre. Aggiungete prima due a otto e poi tre. Togliete cinque da tredici per verificare.',
      'Come calcolate 7 + 6 passando da dieci?', '7 + 3 + 3 = 13',
      'Se il risultato è 12, partite da 8 e contate i salti. Alla partenza avete fatto zero salti.'],
  },
  groups: {
    source: 'groups',
    topics: ['times', 'divide', 'divrem', 'colmul', 'coldiv', 'divisors'],
    diagrams: [
      counters(4, 3, 4),
      numberLine(['0', '3', '6', '9', '12'], 4, [[0, 1, '+3'], [1, 2, '+3'], [2, 3, '+3'], [3, 4, '+3']]),
      equations('4 × 3 = 12', '12 ÷ 4 = 3', '12 ÷ 3 = 4'),
    ],
    en: ['Multiplication and division', 'How many are in four groups of three?',
      'Arrange counters', 'Lay out four rows of three buttons. Count the buttons, then turn the arrangement. What stays the same when you see three rows of four?',
      'Count in threes', 'Start at zero. Make four jumps of three. Count the jumps on your fingers while saying each landing aloud.',
      'Share back', 'Share twelve buttons equally among four people. Each gets three. Try groups of three instead and count how many groups you make.',
      'Divide 15 buttons into five groups. How many per group?', '15 ÷ 5 = 3',
      'If you hear seven, draw four circles. Ask for three dots in each circle. What does each number count?'],
    de: ['Malnehmen und teilen', 'Wie viel sind vier Gruppen mit je drei?',
      'Knöpfe anordnen', 'Legt vier Reihen mit je drei Knöpfen. Zählt die Knöpfe und dreht die Anordnung. Was bleibt gleich, wenn ihr drei Reihen mit je vier seht?',
      'In Dreierschritten zählen', 'Startet bei null. Macht vier Sprünge von je drei. Zählt die Sprünge an den Fingern und sagt laut, wo ihr landet.',
      'Zurückverteilen', 'Verteilt zwölf Knöpfe gleichmässig auf vier Personen. Jede erhält drei. Bildet nun Dreiergruppen und zählt die Gruppen.',
      'Verteilt 15 Knöpfe auf fünf Gruppen. Wie viele hat jede?', '15 ÷ 5 = 3',
      'Ist die Antwort sieben? Zeichnet vier Kreise mit je drei Punkten. Was zählt jede der beiden Zahlen?'],
    fr: ['Multiplication et division', 'Combien font quatre groupes de trois ?',
      'Ranger des jetons', 'Faites quatre rangées de trois jetons. Comptez les jetons puis tournez le dessin. Que remarquez-vous en voyant trois rangées de quatre ?',
      'Compter de trois en trois', 'Partez de zéro. Faites quatre sauts de trois. Comptez les sauts sur vos doigts en disant à voix haute les nombres atteints.',
      'Partager à nouveau', 'Partagez douze jetons entre quatre personnes. Chacune en reçoit trois. Faites ensuite des groupes de trois et comptez les groupes.',
      'Partagez 15 jetons en cinq groupes. Combien par groupe ?', '15 ÷ 5 = 3',
      'Si tu entends sept, dessinez quatre cercles avec trois points dans chacun. Que compte chaque nombre ?'],
    it: ['Moltiplicazione e divisione', 'Quanto fanno quattro gruppi di tre?',
      'Disporre i gettoni', 'Fate quattro file di tre gettoni. Contateli e girate il disegno. Che cosa resta uguale quando vedete tre file di quattro?',
      'Contare a tre a tre', 'Partite da zero. Fate quattro salti di tre. Contate i salti sulle dita e dite ad alta voce dove arrivate.',
      'Distribuire di nuovo', 'Dividete dodici gettoni tra quattro persone in parti uguali. Ognuna ne riceve tre. Provate poi a fare gruppi di tre e contate i gruppi.',
      'Dividete 15 gettoni in cinque gruppi. Quanti in ciascuno?', '15 ÷ 5 = 3',
      'Se senti sette, disegnate quattro cerchi con tre puntini ciascuno. Che cosa conta ciascun numero?'],
  },
  percent: {
    source: 'percent',
    topics: ['percent', 'pctof'],
    diagrams: [
      hundredGrid(25),
      numberLine(['0', '15', '30', '45', '60'], 1),
      equations('50 % → 30', '25 % → 15', '4 × 15 = 60'),
    ],
    en: ['Understanding percentages', 'How much is 25% of 60?',
      'Find a quarter', 'Shade 25 boxes on a hundred-square. Draw a line halfway across and another halfway down. Rearrange the shading into one of the four equal squares.',
      'Fold a strip', 'Write 60 at the right end and zero at the left. Fold the strip into four equal parts. Each part contains 15 and stands for 25%.',
      'Halve twice', 'Half of 60 is 30. Half of 30 is 15. Check by taking four groups of 15 to make the whole amount.',
      'How much is 25% of 80?', '20',
      'If the answer is 25, ask what 100% stands for here. Can four lots of 25 make 60?'],
    de: ['Prozente verstehen', 'Wie viel sind 25 % von 60?',
      'Ein Viertel finden', 'Färbt 25 Felder im Hunderterfeld. Halbiert das grosse Quadrat quer und längs. Ordnet die farbigen Felder so an, dass sie eines der vier Quadrate füllen.',
      'Einen Streifen falten', 'Schreibt rechts 60 und links null. Faltet den Streifen in vier gleich lange Teile. Jeder Teil enthält 15 und steht für 25 %.',
      'Zweimal halbieren', 'Die Hälfte von 60 ist 30. Die Hälfte von 30 ist 15. Prüft, ob vier Gruppen von 15 wieder das Ganze ergeben.',
      'Wie viel sind 25 % von 80?', '20',
      'Ist die Antwort 25? Wofür stehen hier 100 %? Ergibt viermal 25 wirklich 60?'],
    fr: ['Comprendre les pourcentages', 'Combien font 25 % de 60 ?',
      'Trouver un quart', 'Coloriez 25 cases sur 100. Partagez le grand carré en deux dans les deux sens. Regroupez les cases coloriées pour remplir un des quatre carrés.',
      'Plier une bande', 'Écrivez 60 à droite et zéro à gauche. Pliez la bande en quatre parts égales. Chaque part vaut 15 et représente 25 %.',
      'Prendre deux fois la moitié', 'La moitié de 60 est 30. La moitié de 30 est 15. Vérifiez en reformant le tout avec quatre groupes de 15.',
      'Combien font 25 % de 80 ?', '20',
      'Si la réponse est 25, que représentent ici les 100 % ? Quatre fois 25 donne-t-il 60 ?'],
    it: ['Capire le percentuali', 'Quanto è il 25% di 60?',
      'Trovare un quarto', 'Colorate 25 caselle su 100. Dividete a metà il quadrato in entrambe le direzioni. Raggruppate le caselle colorate per riempire uno dei quattro quadrati.',
      'Piegare una striscia', 'Scrivete 60 a destra e zero a sinistra. Piegate la striscia in quattro parti uguali. Ogni parte vale 15 e rappresenta il 25%.',
      'Dimezzare due volte', 'La metà di 60 è 30. La metà di 30 è 15. Verificate che quattro gruppi di 15 diano di nuovo il totale.',
      'Quanto è il 25% di 80?', '20',
      'Se la risposta è 25, quanto vale qui il 100%? Quattro volte 25 fa davvero 60?'],
  },
};

function svgGuide(body) {
  return `<svg viewBox="0 0 280 128" aria-hidden="true" fill="#182f4a" text-anchor="middle">${body}</svg>`;
}

function diagramLabel(text, x, y, size = 17) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="650">${text}</text>`;
}

function bars(...rows) {
  return svgGuide(rows.map(([n, d, first = n], i) => {
    const y = 21 + i * 54, width = 190 / d;
    return Array.from({ length: d }, (_, j) =>
      `<rect x="${19 + width * j}" y="${y}" width="${width}" height="33" fill="${j >= n ? 'white' : j < first ? '#7ad7bf' : '#ffcb65'}" stroke="#205063" stroke-width="1.4"/>`
    ).join('') + diagramLabel(n + '/' + d, 243, y + 23, 19);
  }).join(''));
}

function numberLine(labels, target, jumps = []) {
  const at = i => 27 + 226 * i / (labels.length - 1);
  let picture = '<path d="M27 72H253" stroke="#34465d" stroke-width="2"/>';
  labels.forEach((label, i) => {
    picture += `<path d="M${at(i)} 64v16" stroke="#34465d" stroke-width="2"/>`;
    if (label) picture += diagramLabel(label, at(i), i > 0 && labels[i - 1].length > 3 ? 118 : 100, label.length > 3 ? 14 : 16);
  });
  picture += `<circle cx="${at(target)}" cy="72" r="6" fill="#ec374c" stroke="white" stroke-width="1.5"/>`;
  for (const [from, to, label] of jumps) {
    const mid = (at(from) + at(to)) / 2;
    picture += `<path d="M${at(from)} 58Q${mid} 6 ${at(to)} 58l${from < to ? -9 : 9} -3m${from < to ? 9 : -9} 3v-10" fill="none" stroke="#117567" stroke-width="2.5" stroke-linecap="round"/>`
      + diagramLabel(label, mid, 23, 15);
  }
  return svgGuide(picture);
}

function equations(...lines) {
  const y = 72 - (lines.length - 1) * 18;
  return svgGuide(lines.map((line, i) => diagramLabel(line, 140, y + 36 * i, line.length > 17 ? 19 : 23)).join(''));
}

function columns(...rows) {
  const w = 234 / rows[0].length, h = Math.min(40, 108 / rows.length);
  const top = 64 - rows.length * h / 2;
  const sum = rows.length === 4;
  const sign = sum ? diagramLabel('+', 12, top + 2.5 * h + 6, 18) : '';
  return svgGuide(sign + rows.map((row, r) => row.map((item, i) =>
    `<rect x="${23 + i * w}" y="${top + r * h}" width="${w}" height="${h}" stroke="#62758d" fill="${!r ? '#d9edf9' : sum && r === 3 ? '#c4efdf' : 'white'}"/>`
    + diagramLabel(item, 23 + (i + .5) * w, top + (r + .5) * h + (r ? 7 : 5), r ? 20 : 14)
  ).join('')).join(''));
}

function counters(rows, cols, shaded) {
  const dots = Array.from({ length: rows * cols }, (_, i) => {
    const x = 140 + (i % cols - (cols - 1) / 2) * 38, row = Math.floor(i / cols);
    return `<circle cx="${x}" cy="${22 + 28 * row}" r="10" fill="${row < shaded ? '#75d5c0' : 'white'}" stroke="#205063" stroke-width="1.5"/>`;
  });
  return svgGuide(dots.join(''));
}

function tenFrame() {
  return svgGuide(Array.from({ length: 13 }, (_, i) => {
    const x = i < 10 ? 30 + (i % 5) * 34 : 208 + (i - 10) * 25;
    const y = i < 10 ? 47 + Math.floor(i / 5) * 34 : 64;
    const box = i < 10 ? `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" fill="white" stroke="#5a7389"/>` : '';
    return box + `<circle cx="${x}" cy="${y}" r="10" fill="${i < 8 ? '#73d9c2' : '#ffca63'}" stroke="#205063"/>`;
  }).join(''));
}

function hundredGrid(count) {
  let grid = '<rect x="20" y="9" width="110" height="110" fill="white"/>';
  for (let i = 0; i < count; i++) {
    const x = i % 10, y = Math.floor(i / 10);
    grid += `<rect x="${20 + x * 11}" y="${9 + y * 11}" width="11" height="11" fill="${y < 3 || count === 25 ? '#7ad7bf' : '#ffcb65'}"/>`;
  }
  for (let i = 0; i <= 10; i++) grid += `<path d="M20 ${9 + i * 11}h110M${20 + i * 11} 9v110" stroke="#38576b" stroke-width=".8"/>`;
  return svgGuide(grid + diagramLabel(count + '/100', 202, 58, 22) + diagramLabel(count === 25 ? '25 %' : '0.35', 202, 86, 20));
}

// One SVG unit equals one millimetre on an unscaled A4 print.
function metricPaper(height, body, label, width = 180) {
  return `<svg class="metric" xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}" text-anchor="middle" fill="#203954" font-size="4">${body}</svg>`;
}

function tileRectangle(cols, outline = false) {
  if (outline) {
    return metricPaper(44, '<rect x="16" y="7" width="40" height="30" stroke="#08776d" stroke-width=".7" fill="white"/>' +
      diagramLabel('4 cm', 36, 5, 4) + diagramLabel('4 cm', 36, 42, 4) +
      diagramLabel('3 cm', 8, 23.5, 4) + diagramLabel('3 cm', 64, 23.5, 4), '4 cm × 3 cm', 72);
  }
  const rows = 12 / cols;
  const tiles = Array.from({ length: 12 }, (_, i) => {
    const x = 36 - 5 * cols + i % cols * 10;
    const y = (cols === 4 ? 3 : 12) + Math.floor(i / cols) * 10;
    return `<rect x="${x}" y="${y}" width="10" height="10" fill="${i < cols ? '#ffdd90' : '#a6e5d7'}" stroke="#205063" stroke-width=".35"/>`
      + diagramLabel(i + 1, x + 5, y + 6.5, 4);
  }).join('');
  const area = `${cols} × ${rows} = 12 cm²`;
  return metricPaper(44, tiles + diagramLabel(area, 36, 40, 4.6) +
    (cols === 6 ? diagramLabel('6 + 2 + 6 + 2 = 16 cm', 36, 8, 4.4) : ''), area, 72);
}

function squaredPaper(S, height) {
  let grid = '';
  for (let i = 0; i <= Math.max(180, height); i += 5) {
    const d = (i <= 180 ? `M${i} 0v${height}` : '') + (i <= height ? `M0 ${i}h180` : '');
    grid += `<path d="${d}" stroke="${i % 25 ? '#aabdd2' : '#728aa7'}" stroke-width=".2"/>`;
  }
  return metricPaper(height, grid, S.grid + ' · 5 mm');
}

function rulerPage(S) {
  let ticks = '';
  for (let i = 0; i <= 150; i++) {
    ticks += `<path d="M${15 + i} 4v${i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4}" stroke="#182f4a" stroke-width=".3"/>`;
    if (i % 10 === 0) ticks += diagramLabel(i / 10, 15 + i, 20, 4);
  }
  const ruler = metricPaper(30, '<rect x="8" y="4" width="164" height="21" fill="#f2f8fa" stroke="#324761" stroke-width=".3"/>' +
    ticks + diagramLabel('cm', 10.7, 19.8, 2.6), S.ruler);
  const lines = [35, 60, 95, 120].map((mm, i) =>
    `<g transform="translate(0 ${10 + 16 * i})">${diagramLabel('ABCD'[i], 6, 1.5, 4)}
      <path d="M14 0h${mm}M14 -2v4M${14 + mm} -2v4" stroke="#182f4a" stroke-width=".5"/>
      <path d="M143 2h22" stroke="#596a7e" stroke-width=".25"/><text x="172" y="2">cm</text></g>`).join('');
  return `${ruler}${ruler}<h3>${S.measureLines}</h3>${metricPaper(65, lines, S.measureLines)}
    <h3>${S.drawLines} &nbsp; 4 cm · 7 cm · 11 cm</h3>${squaredPaper(S, 45)}`;
}

function figurePage(S) {
  const shapes = `<g stroke="#294960" stroke-width=".4">
    <rect x="25" y="12" width="40" height="30" fill="#e3f6f0"/>
    <rect x="105" y="17" width="60" height="20" fill="#e3f6f0"/>
    <path d="M25 65v30h40Z M115 65h40v30Z" fill="#fff1d8"/>
    <rect x="25" y="122" width="40" height="40" fill="#e7efff"/>
    <circle cx="135" cy="142" r="20" fill="#eee9fc"/>
  </g>`;
  return `<p>${S.cutShapes}</p>` + metricPaper(166, shapes +
    diagramLabel(S.rectangles, 90, 6, 4.5) + diagramLabel('A', 45, 29, 5) + diagramLabel('B', 135, 29, 5) +
    diagramLabel(S.triangles, 90, 59, 4.5) + diagramLabel(S.squareCircle, 90, 114, 4.5), S.figures) +
    `<p class="key-note"><b>${S.answers}</b> · ${S.shapeKey}</p>`;
}

function multiplicationTable(S, upto) {
  const numbers = Array.from({ length: 10 }, (_, i) => i + 1);
  const rows = Array.from({ length: upto }, (_, i) => i + 1).map(n =>
    `<tr><th scope="row">${n}</th>${numbers.map(k => `<td>${n * k}</td>`).join('')}</tr>`).join('');
  return `<p>${S.tableIntro}</p>
    <table class="products" aria-label="${S.tables}">
      <thead><tr><th scope="col">×</th>${numbers.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="try"><b>${S.tableExample}</b><strong>4 ${S.mul} 7 = 28</strong></div>`;
}
