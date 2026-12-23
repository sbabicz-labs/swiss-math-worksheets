'use strict';

// All three pictures in a lesson show the same idea in different ways.
const guideLessons = {
  pieces: {
    topics: ['fracbar', 'fracsimp', 'fraccmp', 'mixed', 'fracopen'],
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
      'What is 2/3 in sixths?', '4/6'],
    de: ['Gleichwertige Brüche', 'Warum ist 3/4 gleich viel wie 6/8?',
      'Papier falten', 'Faltet einen Streifen in vier gleiche Teile und färbt drei davon. Halbiert jeden Teil nochmals. Zählt die farbigen Teile. Hat sich die gefärbte Länge verändert?',
      'Auf denselben Punkt zeigen', 'Geht drei Viertel eines Meters. Markiert zwischen den Vierteln die Achtel. Zählt sechs kleine Schritte bis zum selben Punkt.',
      'Beide Zahlen verdoppeln', 'Aus jedem Viertel werden zwei Achtel. Das Ganze hat doppelt so viele Teile. Auch die farbigen Teile verdoppeln sich. Multipliziert beide Zahlen mit zwei.',
      'Wie viel sind 2/3 in Sechsteln?', '4/6'],
    fr: ['Fractions équivalentes', 'Pourquoi 3/4 et 6/8 sont-ils égaux ?',
      'Plier une bande', 'Pliez une bande en quatre parts égales et coloriez-en trois. Pliez à nouveau chaque part en deux. Comptez les parts coloriées. La longueur coloriée a-t-elle changé ?',
      'Montrer le même point', 'Avancez de trois quarts de mètre. Marquez les huitièmes entre les quarts. Comptez six petits pas pour arriver au même point.',
      'Doubler les deux nombres', 'Chaque quart devient deux huitièmes. Le tout a deux fois plus de parts et le nombre de parts coloriées double aussi. Multipliez les deux nombres par deux.',
      'Combien de sixièmes valent 2/3 ?', '4/6'],
    it: ['Frazioni equivalenti', 'Perché 3/4 e 6/8 hanno lo stesso valore?',
      'Piegare una striscia', 'Piegate la carta in quattro parti uguali e coloratene tre. Piegate ogni parte di nuovo a metà. Contate le parti colorate. La lunghezza colorata è cambiata?',
      'Indicare lo stesso punto', 'Percorrete tre quarti di metro. Segnate gli ottavi fra i quarti. Contate sei piccoli passi per arrivare allo stesso punto.',
      'Raddoppiare i due numeri', 'Ogni quarto diventa due ottavi. Il numero di parti dell’intero raddoppia e anche le parti colorate raddoppiano. Moltiplicate entrambi i numeri per due.',
      'Quanti sesti sono 2/3?', '4/6'],
  },
  fractions: {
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
      'What is 4/5 − 2/5?', '2/5'],
    de: ['Brüche addieren und subtrahieren', 'Wie viel ist 1/4 + 2/4?',
      'Das Ganze legen', 'Schneidet ein Sandwich in vier gleiche Streifen. Legt zuerst einen hin und dann zwei dazu. Wie gross ist jedes Stück? Zählt die drei Viertel auf dem Teller.',
      'In Vierteln gehen', 'Startet bei null. Geht ein Viertel vor und dann zwei weitere. Nennt jeden Landepunkt. Ein Schritt zurück nimmt ein Viertel weg.',
      'Rückwärts prüfen', 'Der Nenner benennt die Grösse der Teile. Addiert nur die Zähler. Nehmt zur Probe von drei Vierteln wieder zwei Viertel weg.',
      'Wie viel ist 4/5 − 2/5?', '2/5'],
    fr: ['Additionner et soustraire des fractions', 'Combien font 1/4 + 2/4 ?',
      'Composer le tout', 'Coupez une tartine en quatre bandes égales. Posez une bande puis deux autres. Quelle est la taille de chaque morceau ? Comptez les trois quarts dans l’assiette.',
      'Avancer par quarts', 'Partez de zéro. Avancez d’un quart puis de deux autres. Nommez chaque point atteint. Un pas en arrière enlève un quart.',
      'Vérifier à l’envers', 'Le dénominateur indique la taille des parts. Additionnez seulement les numérateurs. Vérifiez en retirant deux quarts de trois quarts.',
      'Combien font 4/5 − 2/5 ?', '2/5'],
    it: ['Sommare e sottrarre frazioni', 'Quanto fa 1/4 + 2/4?',
      'Costruire l’intero', 'Tagliate un panino in quattro strisce uguali. Mettetene una sul piatto, poi altre due. Quanto è grande ogni pezzo? Contate i tre quarti.',
      'Avanzare a quarti', 'Partite da zero. Avanzate di un quarto e poi di altri due. Dite dove arrivate a ogni passo. Un passo indietro toglie un quarto.',
      'Verificare al contrario', 'Il denominatore indica la grandezza delle parti. Sommate solo i numeratori. Verificate togliendo due quarti da tre quarti.',
      'Quanto fa 4/5 − 2/5?', '2/5'],
  },
  share: {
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
      'What is 2/3 of 18?', '12'],
    de: ['Bruchteil einer Menge', 'Wie viel sind 3/4 von 20?',
      'Zwanzig Dinge verteilen', 'Verteilt zwanzig Knöpfe auf vier gleich lange Reihen. Deckt eine Reihe ab. Zählt die Knöpfe in den drei sichtbaren Reihen. Wie viele sind versteckt?',
      'Gleich grosse Sprünge machen', 'Schreibt 0 und 20 an die Enden eines Streifens. Faltet ihn in Viertel. Jeder Sprung zählt fünf. Springt dreimal und lest den Wert ab.',
      'Zuerst einen Teil finden', 'Der Nenner sagt, wie viele Gruppen es gibt. Teilt 20 durch vier. Der Zähler sagt, wie viele Gruppen ihr nehmt. Multipliziert fünf mit drei.',
      'Wie viel sind 2/3 von 18?', '12'],
    fr: ['Fraction d’une quantité', 'Combien font les 3/4 de 20 ?',
      'Répartir vingt objets', 'Répartissez vingt boutons en quatre rangées égales. Cachez une rangée. Comptez les boutons des trois rangées visibles. Combien sont cachés ?',
      'Faire des sauts égaux', 'Écrivez 0 et 20 aux bouts d’une bande. Pliez-la en quatre. Chaque saut vaut cinq. Faites trois sauts et lisez le nombre atteint.',
      'Trouver une part', 'Le dénominateur donne le nombre de groupes. Divisez 20 par quatre. Le numérateur indique combien de groupes prendre. Multipliez cinq par trois.',
      'Combien font les 2/3 de 18 ?', '12'],
    it: ['Frazione di una quantità', 'Quanto sono i 3/4 di 20?',
      'Distribuire venti oggetti', 'Distribuite venti bottoni in quattro file uguali. Coprite una fila. Contate i bottoni delle tre file visibili. Quanti sono nascosti?',
      'Fare salti uguali', 'Scrivete 0 e 20 agli estremi di una striscia. Piegatela in quattro. Ogni salto vale cinque. Fate tre salti e leggete il numero di arrivo.',
      'Trovare prima una parte', 'Il denominatore indica il numero di gruppi. Dividete 20 per quattro. Il numeratore dice quanti gruppi prendere. Moltiplicate cinque per tre.',
      'Quanto sono i 2/3 di 18?', '12'],
  },
  decimal: {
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
      'Write 0.7 in hundredths.', '70/100 = 0.70'],
    de: ['Stellenwerte bei Dezimalzahlen', 'Warum ist 0.35 gleich 35/100?',
      'Ein Quadrat färben', 'Zeichnet ein Quadrat mit 100 Kästchen. Färbt drei ganze Reihen und fünf weitere Kästchen. Jedes steht für ein Hundertstel. Zählt die 35 farbigen Kästchen.',
      'Die Spalten lesen', 'Nach rechts wird jeder Stellenwert zehnmal kleiner. Lest drei Zehntel und fünf Hundertstel. Schreibt bei den Tausendsteln eine Null dazu. Der Wert bleibt gleich.',
      'Den Zahlenstrahl vergrössern', 'Teilt den Abstand von 0.30 bis 0.40 in zehn gleiche Schritte. Fünf Schritte von je 0.01 führen zu 0.35. Welches Ende liegt näher?',
      'Schreibt 0.7 in Hundertsteln.', '70/100 = 0.70'],
    fr: ['Valeur des chiffres décimaux', 'Pourquoi 0.35 est-il égal à 35/100 ?',
      'Colorier un carré', 'Dessinez un carré de 100 cases. Coloriez trois rangées puis cinq cases de plus. Chaque case vaut un centième. Comptez les 35 cases coloriées.',
      'Lire les colonnes', 'Chaque position vers la droite vaut dix fois moins. Lisez trois dixièmes et cinq centièmes. Ajoutez un zéro dans les millièmes. La valeur reste la même.',
      'Agrandir la droite', 'Entre 0.30 et 0.40, faites dix pas égaux. Cinq pas de 0.01 mènent à 0.35. Quelle extrémité est la plus proche ?',
      'Écrivez 0.7 en centièmes.', '70/100 = 0.70'],
    it: ['Valore delle cifre decimali', 'Perché 0.35 equivale a 35/100?',
      'Colorare un quadrato', 'Disegnate un quadrato con 100 caselle. Colorate tre file e altre cinque caselle. Ogni casella vale un centesimo. Contate le 35 caselle colorate.',
      'Leggere le colonne', 'Ogni posizione a destra vale dieci volte meno. Leggete tre decimi e cinque centesimi. Aggiungete uno zero nei millesimi. Il valore resta uguale.',
      'Ingrandire la retta', 'Tra 0.30 e 0.40 fate dieci passi uguali. Cinque passi da 0.01 portano a 0.35. Quale estremità è più vicina?',
      'Scrivete 0.7 in centesimi.', '70/100 = 0.70'],
  },
  line: {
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
      'What is the fourth step after 0.140?', '0.144'],
    de: ['Dezimalzahlen am Zahlenstrahl', 'Wo liegt der siebte Schritt nach 0.14?',
      'Abstände zählen', 'Zeigt auf 0.14 und 0.15. Zählt die Zwischenräume bis zum letzten Strich. Elf Striche ergeben zehn gleiche Abstände. Legt einen Finger auf den siebten Schritt.',
      'Schrittgrösse bestimmen', 'Schreibt beide Zahlen mit drei Nachkommastellen. Subtrahiert für den gesamten Abstand und teilt durch zehn. Jeder Schritt ist ein Tausendstel. Addiert sieben Schritte.',
      'Rückwärts gehen', 'Beginnt bei 0.150. Das Ziel liegt drei kleine Schritte links. Zählt 0.149, 0.148, 0.147. Kommt ihr von beiden Seiten am selben Punkt an?',
      'Wo liegt der vierte Schritt nach 0.140?', '0.144'],
    fr: ['Lire une droite graduée', 'Où arrive-t-on sept pas après 0.14 ?',
      'Compter les intervalles', 'Montrez 0.14 et 0.15. Comptez les espaces jusqu’au dernier trait. Onze traits donnent dix intervalles égaux. Posez un doigt au bout du septième pas.',
      'Trouver le pas', 'Écrivez les deux nombres avec trois décimales. Calculez la différence et divisez-la par dix. Chaque pas vaut un millième. Ajoutez sept pas.',
      'Reculer', 'Partez de 0.150. La cible est trois petits pas à gauche. Dites 0.149, 0.148, 0.147. Les deux chemins donnent-ils le même résultat ?',
      'Où arrive-t-on quatre pas après 0.140 ?', '0.144'],
    it: ['Leggere la retta dei decimali', 'Dove si arriva sette passi dopo 0.14?',
      'Contare gli intervalli', 'Indicate 0.14 e 0.15. Contate gli spazi fino all’ultima tacca. Undici tacche danno dieci intervalli uguali. Mettete un dito alla fine del settimo passo.',
      'Trovare il passo', 'Scrivete entrambi i numeri con tre cifre decimali. Calcolate la differenza e dividetela per dieci. Ogni passo vale un millesimo. Aggiungete sette passi.',
      'Tornare indietro', 'Partite da 0.150. La meta è tre piccoli passi a sinistra. Dite 0.149, 0.148, 0.147. I due percorsi danno lo stesso risultato?',
      'Dove si arriva quattro passi dopo 0.140?', '0.144'],
  },
  shift: {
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
      'What is 0.47 × 100?', '47'],
    de: ['Mal und durch zehn', 'Warum ergibt 3.5 · 10 genau 35?',
      'Ziffernkarten verschieben', 'Schreibt die Ziffern auf Karten. Bei mal zehn wandert jede Karte eine Spalte nach links. Drei Einer werden zu drei Zehnern und fünf Zehntel zu fünf Einern.',
      'In kleineren Einheiten messen', 'Legt dreieinhalb Meter ab. Zählt für jeden Meter zehn Dezimeter und für den halben noch fünf. Dieselbe Länge misst jetzt 35 dm.',
      'Zurückschieben', 'Teilt 35 durch zehn. Schiebt jede Ziffer eine Spalte nach rechts, zurück zu 3.5. Teilt nochmals durch zehn. Setzt bei den Einern eine Null ein.',
      'Wie viel ist 0.47 · 100?', '47'],
    fr: ['Multiplier et diviser par dix', 'Pourquoi 3.5 × 10 donne-t-il 35 ?',
      'Déplacer les chiffres', 'Écrivez les chiffres sur des cartes. Pour multiplier par dix, déplacez chaque carte d’une colonne à gauche. Trois unités deviennent trois dizaines et cinq dixièmes deviennent cinq unités.',
      'Mesurer en petites unités', 'Mesurez trois mètres et demi. Comptez dix décimètres par mètre et cinq de plus pour le demi-mètre. La même longueur vaut 35 dm.',
      'Faire le chemin inverse', 'Divisez 35 par dix. Déplacez chaque chiffre d’une colonne à droite pour retrouver 3.5. Divisez encore par dix. Placez un zéro dans les unités.',
      'Combien font 0.47 × 100 ?', '47'],
    it: ['Moltiplicare e dividere per dieci', 'Perché 3.5 × 10 fa 35?',
      'Spostare le cifre', 'Scrivete le cifre su cartoncini. Per moltiplicare per dieci spostate ogni cifra di una colonna a sinistra. Tre unità diventano tre decine e cinque decimi diventano cinque unità.',
      'Misurare in unità più piccole', 'Misurate tre metri e mezzo. Contate dieci decimetri per ogni metro e cinque per il mezzo metro. La stessa lunghezza misura 35 dm.',
      'Tornare indietro', 'Dividete 35 per dieci. Spostate ogni cifra di una colonna a destra per tornare a 3.5. Dividete di nuovo per dieci e mettete uno zero nelle unità.',
      'Quanto fa 0.47 × 100?', '47'],
  },
  sums: {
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
      'What is 2 − 1.55?', '0.45'],
    de: ['Dezimalzahlen addieren', 'Wie viel ist 1.2 + 0.35?',
      'Stellen untereinander schreiben', 'Schreibt 1.2 als 1.20. Die Dezimalpunkte stehen untereinander. Addiert zuerst die Hundertstel, dann die Zehntel und die Einer. Deckt die anderen Spalten ab.',
      'Zwei Sprünge machen', 'Zerlegt 0.35 in 0.30 und 0.05. Springt von 1.20 um drei Zehntel bis 1.50. Ein kleiner Schritt bringt euch fünf Hundertstel weiter.',
      'Mit Münzen bezahlen', 'Rechnet in Rappen. Addiert 120 und 35. Tauscht die 155 Rappen wieder in Franken um. Wie viel bekommt ihr bei zwei Franken zurück?',
      'Wie viel ist 2 − 1.55?', '0.45'],
    fr: ['Additionner des décimaux', 'Combien font 1.2 + 0.35 ?',
      'Aligner les positions', 'Écrivez 1.2 sous la forme 1.20. Alignez les séparateurs décimaux. Additionnez les centièmes puis les dixièmes puis les unités. Cachez les autres colonnes.',
      'Faire deux sauts', 'Décomposez 0.35 en 0.30 et 0.05. Depuis 1.20, avancez de trois dixièmes jusqu’à 1.50. Un petit pas ajoute cinq centièmes.',
      'Payer en pièces', 'Calculez en centimes. Additionnez 120 et 35. Changez 155 centimes en francs. Quelle monnaie recevrez-vous en donnant deux francs ?',
      'Combien font 2 − 1.55 ?', '0.45'],
    it: ['Sommare numeri decimali', 'Quanto fa 1.2 + 0.35?',
      'Allineare le posizioni', 'Scrivete 1.2 come 1.20. Allineate i separatori decimali. Sommate i centesimi, poi i decimi e infine le unità. Coprite le altre colonne.',
      'Fare due salti', 'Scomponete 0.35 in 0.30 e 0.05. Partite da 1.20 e saltate di tre decimi fino a 1.50. Un piccolo passo aggiunge cinque centesimi.',
      'Pagare con monete', 'Calcolate in centesimi. Sommate 120 e 35. Convertite 155 centesimi in franchi. Quanto resto ricevete pagando con due franchi?',
      'Quanto fa 2 − 1.55?', '0.45'],
  },
  ten: {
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
      'Can you make ten to solve 7 + 6?', '7 + 3 + 3 = 13'],
    de: ['Über den Zehner rechnen', 'Wie können wir 8 + 5 rechnen?',
      'Das Zehnerfeld füllen', 'Zeichnet zwei Reihen mit je fünf Feldern. Legt acht Knöpfe hinein. Nehmt fünf weitere in einer anderen Farbe. Wie viele füllen das Feld und wie viele bleiben draussen?',
      'Zur Zehn hüpfen', 'Stellt euch auf die Acht. Geht zwei Schritte bis zur Zehn. Geht dann die übrigen drei Schritte. Zählt dabei laut.',
      'Zerlegen und prüfen', 'Zerlegt fünf in zwei und drei. Zählt zuerst zwei zur Acht und dann drei dazu. Nehmt zur Probe fünf von dreizehn weg.',
      'Wie rechnet ihr 7 + 6 über die Zehn?', '7 + 3 + 3 = 13'],
    fr: ['Passer par dix', 'Comment calculer 8 + 5 ?',
      'Remplir dix cases', 'Dessinez deux rangées de cinq cases et placez huit boutons. Ajoutez cinq boutons d’une autre couleur. Combien complètent la grille ? Combien restent dehors ?',
      'Sauter jusqu’à dix', 'Partez de huit. Faites deux pas jusqu’à dix, puis les trois pas restants. Dites les nombres à voix haute.',
      'Décomposer et vérifier', 'Décomposez cinq en deux et trois. Ajoutez deux à huit, puis encore trois. Retirez cinq de treize pour vérifier.',
      'Comment calculer 7 + 6 en passant par dix ?', '7 + 3 + 3 = 13'],
    it: ['Passare dal dieci', 'Come si calcola 8 + 5?',
      'Riempire dieci caselle', 'Disegnate due file di cinque caselle e mettete otto bottoni. Aggiungetene cinque di un altro colore. Quanti completano la griglia? Quanti restano fuori?',
      'Saltare fino a dieci', 'Partite da otto. Fate due passi fino a dieci, poi i tre passi rimasti. Dite i numeri ad alta voce.',
      'Scomporre e verificare', 'Scomponete cinque in due e tre. Aggiungete prima due a otto e poi tre. Togliete cinque da tredici per verificare.',
      'Come calcolate 7 + 6 passando da dieci?', '7 + 3 + 3 = 13'],
  },
  groups: {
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
      'Divide 15 buttons into five groups. How many per group?', '15 ÷ 5 = 3'],
    de: ['Malnehmen und teilen', 'Wie viel sind vier Gruppen mit je drei?',
      'Knöpfe anordnen', 'Legt vier Reihen mit je drei Knöpfen. Zählt die Knöpfe und dreht die Anordnung. Was bleibt gleich, wenn ihr drei Reihen mit je vier seht?',
      'In Dreierschritten zählen', 'Startet bei null. Macht vier Sprünge von je drei. Zählt die Sprünge an den Fingern und sagt laut, wo ihr landet.',
      'Zurückverteilen', 'Verteilt zwölf Knöpfe gleichmässig auf vier Personen. Jede erhält drei. Bildet nun Dreiergruppen und zählt die Gruppen.',
      'Verteilt 15 Knöpfe auf fünf Gruppen. Wie viele hat jede?', '15 ÷ 5 = 3'],
    fr: ['Multiplication et division', 'Combien font quatre groupes de trois ?',
      'Ranger des jetons', 'Faites quatre rangées de trois jetons. Comptez les jetons puis tournez le dessin. Que remarquez-vous en voyant trois rangées de quatre ?',
      'Compter de trois en trois', 'Partez de zéro. Faites quatre sauts de trois. Comptez les sauts sur vos doigts en disant à voix haute les nombres atteints.',
      'Partager à nouveau', 'Partagez douze jetons entre quatre personnes. Chacune en reçoit trois. Faites ensuite des groupes de trois et comptez les groupes.',
      'Partagez 15 jetons en cinq groupes. Combien par groupe ?', '15 ÷ 5 = 3'],
    it: ['Moltiplicazione e divisione', 'Quanto fanno quattro gruppi di tre?',
      'Disporre i gettoni', 'Fate quattro file di tre gettoni. Contateli e girate il disegno. Che cosa resta uguale quando vedete tre file di quattro?',
      'Contare a tre a tre', 'Partite da zero. Fate quattro salti di tre. Contate i salti sulle dita e dite ad alta voce dove arrivate.',
      'Distribuire di nuovo', 'Dividete dodici gettoni tra quattro persone in parti uguali. Ognuna ne riceve tre. Provate poi a fare gruppi di tre e contate i gruppi.',
      'Dividete 15 gettoni in cinque gruppi. Quanti in ciascuno?', '15 ÷ 5 = 3'],
  },
  percent: {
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
      'How much is 25% of 80?', '20'],
    de: ['Prozente verstehen', 'Wie viel sind 25 % von 60?',
      'Ein Viertel finden', 'Färbt 25 Felder im Hunderterfeld. Halbiert das grosse Quadrat quer und längs. Ordnet die farbigen Felder so an, dass sie eines der vier Quadrate füllen.',
      'Einen Streifen falten', 'Schreibt rechts 60 und links null. Faltet den Streifen in vier gleich lange Teile. Jeder Teil enthält 15 und steht für 25 %.',
      'Zweimal halbieren', 'Die Hälfte von 60 ist 30. Die Hälfte von 30 ist 15. Prüft, ob vier Gruppen von 15 wieder das Ganze ergeben.',
      'Wie viel sind 25 % von 80?', '20'],
    fr: ['Comprendre les pourcentages', 'Combien font 25 % de 60 ?',
      'Trouver un quart', 'Coloriez 25 cases sur 100. Partagez le grand carré en deux dans les deux sens. Regroupez les cases coloriées pour remplir un des quatre carrés.',
      'Plier une bande', 'Écrivez 60 à droite et zéro à gauche. Pliez la bande en quatre parts égales. Chaque part vaut 15 et représente 25 %.',
      'Prendre deux fois la moitié', 'La moitié de 60 est 30. La moitié de 30 est 15. Vérifiez en reformant le tout avec quatre groupes de 15.',
      'Combien font 25 % de 80 ?', '20'],
    it: ['Capire le percentuali', 'Quanto è il 25% di 60?',
      'Trovare un quarto', 'Colorate 25 caselle su 100. Dividete a metà il quadrato in entrambe le direzioni. Raggruppate le caselle colorate per riempire uno dei quattro quadrati.',
      'Piegare una striscia', 'Scrivete 60 a destra e zero a sinistra. Piegate la striscia in quattro parti uguali. Ogni parte vale 15 e rappresenta il 25%.',
      'Dimezzare due volte', 'La metà di 60 è 30. La metà di 30 è 15. Verificate che quattro gruppi di 15 diano di nuovo il totale.',
      'Quanto è il 25% di 80?', '20'],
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
