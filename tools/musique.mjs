// Musique : des partitions MIDI d'œuvres du domaine public, réorchestrées pour chaque table, coupées en boucles et jouées
// par une banque d'instruments, en fichiers Opus.   node tools/musique.mjs <dossier MIDI> <banque .sf3> <spessasynth_core> [table[-air]…]
// Le dossier est celui de la bibliothèque Lakh (lmd_full, rangé par premier caractère) ; `id` : début du nom du fichier.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const RATE = 48000, OUT = new URL('../public/musique/', import.meta.url).pathname;
// Instruments (General MIDI, à partir de 0)
const PIANO = 0, HONKY = 3, CELESTA = 8, GLOCK = 9, BOX = 10, VIBE = 11, MARIMBA = 12, XYLO = 13, CHIME = 14, REEDS = 16, CHURCH = 19, REED = 20, ACCORDION = 21, BANDO = 23, BASS = 32, PIZZ = 45, HARP = 46, STRINGS = 48, CHOIR = 52, TRUMPET = 56, BRASS = 61, PICCOLO = 72, FLUTE = 73, PAN = 75, OCARINA = 79, SPACE = 91;
/**
 * Un air : `id`, `per` (noires par mesure), `from`, `to` (noires, où chercher la boucle), `long` (s), `speed` (×), `as` ({ canal: instrument }),
 * `all` (tous les canaux), `drop` (canaux tus), `kit` (percussions ajoutées), `up` (demi-tons), `double` ({ canal: instrument, une octave plus haut }).
 */
const AIRS = {
  'comptoir-calme': { work: 'Erik Satie, Je te veux', id: 'df3d76d04e', per: 3, from: 0, to: 420, long: 60, speed: 1.05, as: { 0: ACCORDION, 1: PIANO, 2: ACCORDION, 3: PIANO }, kit: 'brosses' },
  'comptoir-multi': { work: 'Scott Joplin, The Entertainer', id: 'cfd757d650', per: 4, from: 16, to: 420, long: 45, speed: 1.12, as: { 2: HONKY, 5: ACCORDION } },
  'foire-calme': { work: 'Juventino Rosas, Sobre las olas', id: 'f944d46f36', per: 3, from: 48, to: 390, long: 60, speed: 1.1, as: { 0: REED, 1: REEDS, 2: REED, 3: REEDS, 4: 82, 5: GLOCK, 6: REED, 7: REEDS, 8: BASS }, kit: 'manege' },
  'foire-mission': { work: 'Émile Waldteufel, Les Patineurs', id: 'a6516baa09', per: 3, start: 4, from: 60, to: 410, long: 60, speed: 1.05, as: { 0: REED, 2: BASS, 3: REEDS, 4: REEDS, 6: PICCOLO, 5: BRASS } },
  'foire-multi': { work: 'Julius Fučík, Entrée des gladiateurs', id: 'a0beebb06d', per: 4, from: 0, to: 640, long: 60, speed: 1.02, double: { 0: PICCOLO } },
  'foire-final': { work: 'Jacques Offenbach, Galop infernal', id: 'cbe25b210d', per: 4, from: 0, to: 99999, long: 50, speed: 1.08, kit: 'galop' },
  'automate-calme': { work: 'Piotr Tchaïkovski, Danse de la fée Dragée', id: '7b5dfb945e', per: 2, from: 8, to: 104, long: 70, speed: 1.02, as: { 0: CELESTA } },
  'automate-etage': { work: 'Léo Delibes, valse de Coppélia', id: 'aa52222b6a', per: 3, from: 0, to: 200, long: 50, as: { 1: BOX, 2: CELESTA, 3: HARP, 4: PIZZ }, kit: 'tic' },
  'automate-mission': { work: 'Amilcare Ponchielli, La Danse des heures', id: '49eef81d63', per: 4, from: 0, to: 99999, long: 60, kit: 'tic' },
  'automate-multi': { work: 'Piotr Tchaïkovski, Trepak', id: 'f7675af54b', per: 2, from: 0, to: 167, long: 50, double: { 0: GLOCK } },
  'automate-final': { work: 'Gioachino Rossini, final de Guillaume Tell', id: '874c8ceb35', per: 4, from: 16, to: 500, long: 75, kit: 'galop' },
  'leviathan-calme': { work: 'Camille Saint-Saëns, Aquarium', id: '3589980ef0', per: 4, from: 0, to: 152, long: 75 },
  'leviathan-abysses': { work: 'Gustav Holst, Neptune', id: 'ff9a2056c4', per: 5, from: 1, to: 230, long: 60, speed: 1.15 },
  'leviathan-mission': { work: 'Piotr Tchaïkovski, Le Lac des cygnes', id: 'b3f1174ec6', per: 4, from: 0, to: 99999, long: 70, speed: 1.12, kit: 'houle' },
  'leviathan-multi': { work: 'Ludwig van Beethoven, Cinquième Symphonie', id: '276ac74290', per: 2, from: 0, to: 99999, long: 70, speed: 1.05, kit: 'taiko' },
  'leviathan-kraken': { work: 'Wolfgang Amadeus Mozart, Dies iræ', id: 'aac36746f4', per: 4, from: 0, to: 99999, long: 60, speed: 1.08, kit: 'taiko' },
  'leviathan-final': { work: 'Richard Wagner, La Chevauchée des Walkyries', id: '94ed37f3bf', per: 4.5, from: 0, to: 420, long: 75, kit: 'none' },
  'volcan-calme': { work: 'Edvard Grieg, Danse d’Anitra', id: '3b56b20dcd', per: 3, from: 0, to: 520, long: 75, kit: 'jungle' },
  'volcan-serpent': { work: 'Edvard Grieg, Danse d’Anitra', id: '3b56b20dcd', per: 3, from: 200, to: 420, long: 40, speed: 1.12, as: { 0: PAN, 1: PAN }, kit: 'jungle' },
  'volcan-mission': { work: 'Camille Saint-Saëns, Fossiles', id: '87f4c48641', per: 4, from: 0, to: 99999, long: 55, kit: 'jungle' },
  'volcan-multi': { work: 'Modeste Moussorgski, Une nuit sur le mont Chauve', id: '59a11d8b05', per: 4, from: 0, to: 1500, long: 75, kit: 'taiko' },
  'volcan-final': { work: 'Edvard Grieg, Dans l’antre du roi de la montagne', id: '4b382cf315', per: 4, from: 120, to: 330, long: 55, kit: 'taiko' },
  'titan-calme': { work: 'Gustav Holst, Vénus', id: '63733595d7', per: 4, from: 1, to: 300, long: 75, speed: 1.15 },
  'titan-mission': { work: 'Gustav Holst, Mars', id: 'f5998cfe01', per: 5, from: 0, to: 700, long: 70, kit: 'none' },
  'titan-multi': { work: 'Gustav Holst, Jupiter', id: '22e0c2068f', per: 2, from: 0, to: 430, long: 70, kit: 'none' },
  'titan-final': { work: 'Gustav Holst, Uranus', id: '6009daf2b4', per: 6, from: 0, to: 1470, long: 70, kit: 'none' },
  'etoiles-calme': { work: 'Claude Debussy, Clair de lune', id: '8736b3513d', per: 4.5, from: 0, to: 310, long: 80, double: { 0: CELESTA } },
  'etoiles-mission': { work: 'Gabriel Fauré, Sicilienne', id: '32b8e67b47', per: 3, from: 0, to: 221, long: 60, speed: 1.08 },
  'etoiles-multi': { work: 'Georges Bizet, Symphonie en ut, finale', id: 'de5a56c167', per: 2, from: 0, to: 1240, long: 65 },
  'etoiles-final': { work: 'Georges Bizet, Farandole de L’Arlésienne', id: '9e87c119f5', per: 4, from: 0, to: 63, long: 30, speed: 1.05, kit: 'galop' },
  'vague-calme': { work: 'Claude Debussy, Première Arabesque', id: '1c1da23795', per: 4, from: 0, to: 420, long: 70, all: 107 },
  'vague-mission': { work: 'Giacomo Puccini, Un bel dì vedremo', id: '8499fb2dbe', per: 4, from: 0, to: 497, long: 60, speed: 1.12, as: { 0: 77, 1: 107 }, kit: 'houle' },
  'vague-multi': { work: 'Felix Mendelssohn, Symphonie écossaise, finale', id: '7fec9d25c7', per: 4, from: 0, to: 1800, long: 65, kit: 'taiko' },
  'vague-final': { work: 'Antonio Vivaldi, L’Été, presto', id: '3e200559db', per: 3, from: 0, to: 391, long: 65, kit: 'taiko' },
  'delices-calme': { work: 'Anonyme, Greensleeves', id: '8130621b9a', per: 3, from: 0, to: 98, long: 50, as: { 0: 74, 1: 24, 2: HARP, 3: 24, 4: 74, 5: 24 } },
  'delices-mission': { work: 'Jean-Sébastien Bach, Polonaise', id: '7f56d7e9a9', per: 3, from: 0, to: 218, long: 50, speed: 1.15, as: { 0: 109, 1: 68, 2: 68, 3: 24, 4: 58 }, kit: 'manege' },
  'delices-multi': { work: 'Jean-Sébastien Bach, Badinerie', id: '5638ba4b3a', per: 2, from: 0, to: 359, long: 50, as: { 0: 75, 1: 68, 2: 24, 3: 109 }, kit: 'jungle' },
  'delices-final': { work: 'Franz Liszt, Totentanz sur le Dies iræ', id: '835064bc6a', per: 4, from: 0, to: 1777, long: 70, kit: 'none' },
  'opera-calme': { work: 'Wolfgang Amadeus Mozart, Là ci darem la mano', id: '82f91807ee', per: 2, from: 0, to: 418, long: 60 },
  'opera-mission': { work: 'Charles Gounod, valse de Faust', id: '23d62cd828', per: 3, from: 0, to: 900, long: 65 },
  'opera-multi': { work: 'Jean-Sébastien Bach, Toccata et fugue en ré mineur', id: '35e0b65cd5', per: 4, from: 0, to: 620, long: 70, all: CHURCH },
  'opera-final': { work: 'Camille Saint-Saëns, Danse macabre', id: 'bc9c43de65', per: 3, from: 60, to: 1400, long: 70 },
  'terrier-calme': { work: 'Piotr Tchaïkovski, Danse des mirlitons', id: 'ba1478758f', per: 2, from: 0, to: 156, long: 60 },
  'terrier-mission': { work: 'Frédéric Chopin, Valse minute', id: 'bd674de1b2', per: 3, from: 0, to: 337, long: 50, as: { 0: XYLO, 1: 6 } },
  'terrier-multi': { work: 'Nikolaï Rimski-Korsakov, Le Vol du bourdon', id: 'd4424b27e4', per: 2, from: 0, to: 142, long: 45 },
  'terrier-final': { work: 'Wolfgang Amadeus Mozart, ouverture des Noces de Figaro', id: 'dac24a6d92', per: 4, from: 0, to: 1170, long: 65 },
  'foudre-calme': { work: 'Jean-Sébastien Bach, Passacaille en ut mineur', id: '25a0e23211', per: 3, from: 0, to: 870, long: 75 },
  'foudre-mission': { work: 'Franz Schubert, Le Roi des aulnes', id: '2860a34ede', per: 4, from: 0, to: 590, long: 60, kit: 'taiko' },
  'foudre-multi': { work: 'Franz Liszt, Méphisto-Valse', id: '476f98ec66', per: 1.5, from: 0, to: 1600, long: 65 },
  'foudre-final': { work: 'Ludwig van Beethoven, ouverture d’Egmont', id: '4f779f0e69', per: 3, from: 100, to: 1185, long: 70, kit: 'none' },
  'noir-calme': { work: 'Erik Satie, Première Gnossienne', id: 'e7bbe8189c', per: 4, from: 0, to: 321, long: 75, all: VIBE, kit: 'brosses' },
  'noir-mission': { work: 'George Gershwin, Concerto en fa', id: '8d956a0e5e', per: 4, from: 0, to: 2100, long: 65 },
  'noir-multi': { work: 'George Gershwin, Rhapsody in Blue', id: '86db04f448', per: 4, from: 0, to: 1600, long: 65 },
  'noir-final': { work: 'George Gershwin, Un Américain à Paris', id: 'c6dafbb77d', per: 2, from: 0, to: 850, long: 65 },
  'neon-calme': { work: 'Erik Satie, Première Gymnopédie', id: '59e85b8ba8', per: 3, from: 0, to: 531, long: 75, as: { 0: 4, 1: 89 }, double: { 0: 88 } },
  'neon-mission': { work: 'Jean-Sébastien Bach, Prélude en ut mineur', id: '2b30f5052c', per: 4, from: 0, to: 420, long: 55, all: 81, kit: 'electro' },
  'neon-multi': { work: 'Antonio Vivaldi, L’Hiver, allegro', id: '3062cbc7cd', per: 4, from: 0, to: 227, long: 60, all: 81, kit: 'electro' },
  'neon-final': { work: 'Antonio Vivaldi, L’Hiver, finale', id: 'cc55bdda8c', per: 4, from: 0, to: 248, long: 60, all: 90, kit: 'electro' },
  'pixel-calme': { work: 'Jean-Sébastien Bach, Invention à deux voix', id: 'df1af387a6', per: 4, from: 0, to: 112, long: 50, all: 80 },
  'pixel-mission': { work: 'Jean-Sébastien Bach, Badinerie', id: '7e2c9c1d81', per: 4, from: 0, to: 332, long: 50, all: 80, kit: 'puce' },
  'pixel-multi': { work: 'Wolfgang Amadeus Mozart, Petite musique de nuit', id: 'e23c14d9f7', per: 4, from: 0, to: 770, long: 55, speed: 1.1, all: 80, kit: 'puce' },
  'pixel-final': { work: 'Wolfgang Amadeus Mozart, Quarantième Symphonie', id: '849c2e2cdc', per: 4, from: 0, to: 264, long: 55, speed: 1.15, all: 80, kit: 'puce' },
  'venise-calme': { work: 'Antonio Vivaldi, Le Printemps, danse pastorale', id: '0864a12cf7', per: 6, from: 0, to: 531, long: 70 },
  'venise-mission': { work: 'Barcarolle', id: '6880cf2ac4', per: 3, from: 0, to: 425, long: 60 },
  'venise-multi': { work: 'Antonio Vivaldi, Le Printemps, allegro', id: '4fbe60d3a4', per: 4, from: 0, to: 328, long: 60 },
  'venise-final': { work: 'Antonio Vivaldi, L’Automne, allegro', id: 'd295d0e8d6', per: 4, from: 0, to: 467, long: 60 },
  'quichotte-calme': { work: 'Isaac Albéniz, Prélude (España)', id: '6b0225a214', per: 3, from: 0, to: 174, long: 55, all: 24 },
  'quichotte-mission': { work: 'Isaac Albéniz, Asturias', id: '7ed1dbff1e', per: 3, from: 0, to: 400, long: 60, all: 24, kit: 'manege' },
  'quichotte-multi': { work: 'Isaac Albéniz, Malagueña', id: '5897746ed8', per: 3, from: 0, to: 265, long: 55, speed: 1.12, all: 24, kit: 'manege' },
  'quichotte-final': { work: 'Georges Bizet, prélude de Carmen', id: '877014434c', per: 2, from: 0, to: 270, long: 60 },
  'melies-calme': { work: 'Charles Gounod, Marche funèbre d’une marionnette', id: 'b049dc3715', per: 4, from: 0, to: 304, long: 60, as: { 1: 71, 2: PIZZ } },
  'melies-mission': { work: 'Erik Satie, Le Piccadilly', id: 'd37c7fb1f8', per: 2, from: 0, to: 138, long: 50, as: { 0: HONKY, 1: HONKY } },
  'melies-multi': { work: 'Scott Joplin, Maple Leaf Rag', id: 'c34c963e29', per: 2, from: 0, to: 289, long: 50, speed: 1.08 },
  'melies-final': { work: 'Franz von Suppé, Poète et Paysan', id: '272a27670b', per: 4, from: 0, to: 207, long: 60, speed: 1.1, as: { 1: 73, 2: BRASS, 3: PIZZ, 4: 58 }, kit: 'galop' },
  'calavera-calme': { work: 'Anonyme, La Llorona', id: '3b327404cb', per: 3, from: 0, to: 646, long: 60 },
  'calavera-mission': { work: 'Narciso Serradell, La Golondrina', id: 'd00d6cd2c6', per: 2, from: 0, to: 146, long: 60, speed: 1.12, as: { 3: 24, 2: TRUMPET } },
  'calavera-multi': { work: 'Anonyme, La Adelita', id: '81546f07d1', per: 4, from: 0, to: 311, long: 55 },
  'calavera-final': { work: 'Anonyme, La Cucaracha', id: '33f57bb163', per: 4, from: 0, to: 600, long: 55, speed: 1.05 },
  'casino-calme': { work: 'Franz Lehár, valse de La Veuve joyeuse', id: 'd3f0a88c26', per: 3, from: 0, to: 458, long: 60, double: { 0: STRINGS } },
  'casino-mission': { work: 'Johann Strauss fils, Le Beau Danube bleu', id: 'dcfea8aa2d', per: 3, from: 60, to: 900, long: 60, as: { 0: STRINGS, 1: PIANO } },
  'casino-multi': { work: 'Johann Strauss fils, Tritsch-Tratsch-Polka', id: 'b4176f1d33', per: 2, from: 0, to: 394, long: 55 },
  'casino-final': { work: 'Johann Strauss fils, ouverture de La Chauve-Souris', id: '88c13a68ad', per: 4, from: 0, to: 1043, long: 65 },
  'orient-calme': { work: 'Johann Strauss fils, Légendes de la forêt viennoise', id: 'd1ceca248e', per: 3, from: 60, to: 1094, long: 60, as: { 0: STRINGS, 1: PIZZ } },
  'orient-mission': { work: 'Johannes Brahms, Danse hongroise nº 5', id: '407b7f34bd', per: 2, from: 0, to: 700, long: 60 },
  'orient-multi': { work: 'Charles-Valentin Alkan, Le Chemin de fer', id: 'b48ecbd1d1', per: 2, from: 0, to: 1168, long: 55, as: { 0: PIANO, 1: PIANO }, kit: 'galop' },
  'orient-final': { work: 'Wolfgang Amadeus Mozart, Marche turque', id: 'fa8d380924', per: 2, from: 0, to: 454, long: 55, as: { 0: 68, 1: PIZZ }, kit: 'galop' },
  'yaga-calme': { work: 'Modeste Moussorgski, Le Vieux Château', id: '652190e528', per: 3, from: 0, to: 573, long: 65, all: 70 },
  'yaga-mission': { work: 'Modeste Moussorgski, Ballet des poussins dans leurs coques', id: '0bdcc893c5', per: 4, from: 0, to: 156, long: 40, as: { 0: PIZZ }, double: { 0: XYLO } },
  'yaga-multi': { work: 'Modeste Moussorgski, La Cabane sur des pattes de poule', id: '70efcd8c6d', per: 2, from: 0, to: 320, long: 55, as: { 0: 58 }, double: { 0: XYLO }, kit: 'taiko' },
  'yaga-final': { work: 'Alexandre Borodine, Danses polovtsiennes', id: '9a7d0e6a23', per: 3, from: 0, to: 2652, long: 65, as: { 0: STRINGS, 1: BRASS }, kit: 'taiko' },
  'nuits-calme': { work: 'Nikolaï Rimski-Korsakov, Chant hindou de Sadko', id: 'ec51266916', per: 4, from: 0, to: 109, long: 60, as: { 0: 68, 1: HARP } },
  'nuits-mission': { work: 'Alexandre Borodine, Dans les steppes de l’Asie centrale', id: 'f538f8f8a6', per: 4, from: 60, to: 568, long: 65, speed: 1.15 },
  'nuits-multi': { work: 'Ludwig van Beethoven, Marche turque', id: '89ed25e6b9', per: 4, from: 0, to: 236, long: 50, as: { 0: 68, 1: 15 }, kit: 'jungle' },
  'nuits-final': { work: 'Mili Balakirev, Islamey', id: '570e7d9b87', per: 4, from: 0, to: 400, long: 60, as: { 0: 15 }, kit: 'jungle' },
  'babel-calme': { work: 'Michael Praetorius, Branle', id: 'f1dcad3eb1', per: 4, from: 0, to: 900, long: 50 },
  'babel-mission': { work: 'Michael Praetorius, Courante', id: 'c53b3ff80e', per: 6, start: 20, from: 20, to: 379, long: 50 },
  'babel-multi': { work: 'Jean-Sébastien Bach, Toccata dorienne', id: '3ff88197e1', per: 4, from: 0, to: 700, long: 60, kit: 'taiko' },
  'babel-final': { work: 'Jean-Sébastien Bach, Passacaille en ut mineur', id: '321022ce56', per: 3, from: 60, to: 879, long: 70, speed: 1.35, kit: 'taiko' },
  'pharaon-calme': { work: 'Erik Satie, Première Gnossienne', id: 'e7bbe8189c', per: 4, from: 0, to: 324, long: 65, as: { 0: HARP }, double: { 0: 68 } },
  'pharaon-mission': { work: 'Giuseppe Verdi, Danse des petits esclaves maures d’Aida', id: '00d0b6372f', per: 4, from: 0, to: 241, long: 45, as: { 1: 73, 2: PIZZ }, kit: 'jungle' },
  'pharaon-multi': { work: 'Giuseppe Verdi, marche triomphale d’Aida', id: '0604a55e35', per: 4, from: 0, to: 564, long: 60, speed: 1.1, as: { 0: TRUMPET, 1: BRASS, 2: STRINGS, 3: 58 }, kit: 'taiko' },
  'pharaon-final': { work: 'Camille Saint-Saëns, Bacchanale de Samson et Dalila', id: '0baf43eb7e', per: 4, from: 0, to: 1180, long: 65, as: { 0: 68, 1: BRASS, 2: HARP, 3: STRINGS, 4: TRUMPET }, kit: 'taiko' },
  'dessau-calme': { work: 'Jean-Sébastien Bach, L’Art de la fugue, fugue en miroir', id: 'c57a96a288', per: 4, from: 0, to: 580, long: 60, all: VIBE },
  'dessau-mission': { work: 'Béla Bartók, Variations libres (Mikrokosmos)', id: '6a52e3aed0', per: 2, from: 0, to: 217, long: 45, as: { 0: MARIMBA, 1: BASS } },
  'dessau-multi': { work: 'Sergueï Prokofiev, Troisième Sonate', id: 'b86dcec22c', per: 4, from: 0, to: 900, long: 55, as: { 0: PIANO }, double: { 0: XYLO } },
  'dessau-final': { work: 'Béla Bartók, Danse en rythme bulgare (Mikrokosmos)', id: 'c3d66f12ea', per: 4, from: 0, to: 389, long: 50, as: { 0: PIANO, 1: 58 }, kit: 'taiko' },
};
// Fenêtre ouverte, quelle que soit la route : l'air de la table du dessous, en boîte à musique.
for (const [k, air] of Object.entries(AIRS)) if (k.endsWith('-calme')) AIRS[k.replace('-calme', '-boite')] = { ...air, as: {}, all: BOX, up: 12, kit: null, double: null, drop: [9], long: 40 };

/** Percussions ajoutées : par mesure, [temps en noires, note, force]. */
const KITS = {
  electro: (p) => beats(p).flatMap((b) => [[b, 36, 104], [b + 0.5, 42, 56], ...(b % 2 ? [[b, 39, 70]] : []), [b + 0.75, 42, 34]]),
  puce: (p) => beats(p).flatMap((b) => [[b, b % 2 ? 38 : 36, 84], [b + 0.5, 42, 46]]),
  brosses: (p) => [[0, 36, 46], ...beats(p).slice(1).map((b) => [b, 40, 34]), ...beats(p).map((b) => [b, 42, 30])],
  manege: (p) => [[0, 36, 84], [0, 49, 26], ...beats(p).slice(1).flatMap((b) => [[b, 38, 52], [b, 54, 40]])],
  galop: (p) => beats(p).flatMap((b) => [[b, b % 2 ? 38 : 36, b % 2 ? 74 : 92], [b + 0.5, 42, 48], [b + 0.5, 38, 34]]),
  tic: (p) => beats(p).flatMap((b) => [[b, b % 2 ? 77 : 76, 58], [b + 0.5, 75, 26]]),
  houle: (p) => [[0, 41, 84], [p / 2, 43, 60], [p - 0.5, 41, 50], ...beats(p).map((b) => [b, 51, 34])],
  taiko: (p) => beats(p).flatMap((b) => [[b, b % 2 ? 41 : 36, b ? 78 : 104], [b, 41, b ? 60 : 96], [b + 0.5, 43, 52], ...(b === Math.ceil(p) - 1 ? [[b + 0.75, 45, 66]] : [])]),
  jungle: (p) => beats(p).flatMap((b) => [[b, 64, b ? 56 : 84], [b + 0.5, 63, 62], [b + 0.75, 62, 40], [b, 70, 40], [b + 0.5, 70, 28]]),
};
const beats = (p) => Array.from({ length: Math.floor(p) }, (_, i) => i);

function read(file) {
  const b = readFileSync(file);
  let p = 8;
  const u32 = () => (p += 4, b.readUInt32BE(p - 4)), u16 = () => (p += 2, b.readUInt16BE(p - 2)), vlq = () => { let v = 0, c; do { c = b[p++]; v = (v << 7) | (c & 127); } while (c & 128); return v; };
  u16();
  const tracks = u16(), ppq = u16(), notes = [], tempos = [], ctl = [];
  for (let k = 0; k < tracks && p < b.length - 8; k++) {
    const known = b.toString('latin1', p, (p += 4)) === 'MTrk', size = u32(), end = p + size;
    let t = 0, run = 0;
    const on = new Map();
    while (known && p < end) {
      t += vlq();
      let s = b[p];
      if (s & 128) p++; else s = run;
      if (s === 255) { const type = b[p++], l = vlq(); if (type === 81) tempos.push([t / ppq, 60e6 / b.readUIntBE(p, 3)]); p += l; if (type === 47) break; continue; }
      if (s === 240 || s === 247) { const l = vlq(); p += l; continue; }
      run = s;
      const c = s & 15, type = s >> 4, a = b[p++], v = type === 12 || type === 13 ? 0 : b[p++], key = c * 128 + a;
      if (type === 9 && v) { const q = { t: t / ppq, d: 0.1, n: a, v, c }; on.set(key, [...(on.get(key) ?? []), q]); notes.push(q); }
      else if (type === 8 || type === 9) { const q = on.get(key)?.shift(); if (q) q.d = Math.max(0.03, t / ppq - q.t); }
      else if (type === 11 || type === 12 || type === 14) ctl.push({ t: t / ppq, type, c, a, v });
    }
    p = end;
  }
  for (const l of [notes, ctl]) l.sort((x, y) => x.t - y.t);
  tempos.sort((x, y) => x[0] - y[0]);
  if (!tempos.length || tempos[0][0] > 0) tempos.unshift([0, 120]);
  return { notes, tempos, ctl };
}
/** Temps (s) de la noire `q`. */
function clock(tempos, speed) {
  const l = tempos.map(([q, bpm]) => ({ q, bpm: bpm * speed, s: 0 }));
  for (let i = 1; i < l.length; i++) l[i].s = l[i - 1].s + ((l[i].q - l[i - 1].q) * 60) / l[i - 1].bpm;
  return (q) => { let lo = 0, hi = l.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; l[m].q <= q ? (lo = m) : (hi = m - 1); } return l[lo].s + ((q - l[lo].q) * 60) / l[lo].bpm; };
}
/** Boucle : deux barres de mesure où la musique se ressemble (mêmes notes, même densité), à la bonne distance. */
function loop(notes, time, { per, start = 0, from, to, long }) {
  const heard = notes.filter((n) => n.c !== 9), last = Math.min(to, heard.at(-1).t), first = Math.max(from, start), bars = [];
  for (let q = start; q < last; q += per) if (q >= first) bars.push(q);
  const print = (q) => { const v = new Float64Array(12 * 4 + 1); for (const n of heard) { if (n.t < q - 0.05) continue; if (n.t >= q + per * 2) break; const k = Math.min(3, Math.floor(((n.t - q) / (per * 2)) * 4)); v[Math.max(0, k) * 12 + (n.n % 12)] += n.v / 100; v[48] += 0.15; } return v; };
  const prints = bars.map(print), like = (a, b) => { let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) (ab += a[i] * b[i]), (aa += a[i] ** 2), (bb += b[i] ** 2); return ab / Math.sqrt(aa * bb + 1e-9); };
  let best = null;
  for (let i = 0; i < bars.length; i++) for (let j = i + 1; j < bars.length; j++) {
    const s = time(bars[j]) - time(bars[i]);
    if (s < long * 0.55) continue;
    if (s > long * 1.3) break;
    const force = prints[i][48] > 0.3 ? 0 : -1, score = like(prints[i], prints[j]) - 0.25 * Math.abs(s / long - 1) + force - ((j - i) % 4 ? 0.12 : 0);
    if (!best || score > best.score) best = { a: bars[i], b: bars[j], score, s };
  }
  if (!best) best = { a: first, b: first + per * Math.floor((last - first) / per), score: 0 };
  return best;
}
async function render(name, air, { SpessaSynthProcessor }, bank) {
  const dir = path.join(LAKH, air.id[0]), file = path.join(dir, readdirSync(dir).find((f) => f.startsWith(air.id))), m = read(file);
  const { drop = [], as = {}, all, up = 0, speed = 1, per, kit } = air;
  // Le silence de tête ne compte pas ; la première note tombe sur une barre.
  const lead = m.notes[0].t, shift = lead > per * 4 ? Math.floor(lead / per) * per : 0;
  const notes = m.notes.filter((n) => !drop.includes(n.c) && n.t >= shift).map((n) => ({ ...n, t: n.t - shift })), real = clock(m.tempos, speed), time = (q) => real(q + shift);
  const { a, b, score } = loop(notes, time, air), t0 = time(a), span = time(b) - t0, tail = 4;
  const synth = new SpessaSynthProcessor(RATE, { eventsEnabled: false });
  synth.soundBankManager.addSoundBank(bank, 'main');
  await synth.ready;
  synth.setSystemParameter('autoAllocateVoices', true);
  const acts = [], put = (t, act, rank = 1) => acts.push({ t, act, rank });
  // Réglages en vigueur au début de la boucle, puis ceux d'en route.
  const state = new Map();
  for (const e of m.ctl) {
    const t = e.t - shift;
    if (e.type === 12 && (all !== undefined || as[e.c] !== undefined)) continue;
    if (e.type === 11 && ![1, 7, 10, 11, 64].includes(e.a)) continue;
    const act = () => (e.type === 12 ? synth.programChange(e.c, e.a) : e.type === 14 ? synth.pitchWheel(e.c, e.a + e.v * 128) : synth.controllerChange(e.c, e.a, e.a === 7 && all !== undefined ? 100 : e.v));
    if (t <= a) state.set(`${e.type}-${e.c}-${e.type === 11 ? e.a : 0}`, act);
    else if (t < b) put(time(t) - t0, act, 0);
  }
  for (const act of state.values()) put(0, act, 0);
  for (let c = 0; c < 16; c++) { if (c === 9) continue; const p = all ?? as[c]; if (p !== undefined) put(0, () => synth.programChange(c, p), 0); put(0, () => synth.controllerChange(c, 91, 48), 0); }
  const add = (n) => { const s = time(n.t) - t0, e = Math.min(span + 0.6, time(n.t + n.d) - t0); put(s, () => synth.noteOn(n.c, n.n, n.v)); put(Math.max(s + 0.03, e), () => synth.noteOff(n.c, n.n), -1); };
  for (const n of notes) {
    if (n.t < a - 0.02 || n.t >= b - 0.02) continue;
    const t = Math.max(a, n.t), h = n.c === 9 ? 0 : up;
    let k = n.n + h;
    while (k > 108) k -= 12;
    if (all !== undefined && k < 60) k += 12;
    add({ ...n, t, n: k });
    if (air.double?.[n.c] !== undefined && n.n < 96) add({ ...n, t, n: n.n + 12, c: 15, v: n.v * 0.6 });
  }
  if (air.double) put(0, () => synth.programChange(15, Object.values(air.double)[0]), 0.5);
  if (KITS[kit]) for (let q = a; q < b - 0.01; q += per) for (const [x, n, v] of KITS[kit](per)) if (q + x < b) add({ t: q + x, d: 0.2, n, v: v * (0.92 + 0.12 * Math.abs(Math.sin(q * 7 + x * 13))), c: 9 });
  acts.sort((x, y) => x.t - y.t || x.rank - y.rank);
  const n = Math.round(span * RATE), size = n + tail * RATE, L = new Float32Array(size), R = new Float32Array(size);
  for (let i = 0, k = 0; i < size; i += 64) { while (k < acts.length && acts[k].t * RATE <= i) acts[k++].act(); synth.process(L, R, i, Math.min(64, size - i)); }
  // La résonance de la fin revient sur le début : la boucle ne se voit pas.
  for (const c of [L, R]) for (let i = n; i < size; i++) c[i - n] += c[i];
  const raw = Buffer.alloc(n * 8);
  for (let i = 0; i < n; i++) (raw.writeFloatLE(L[i], i * 8), raw.writeFloatLE(R[i], i * 8 + 4));
  const tmp = path.join(os.tmpdir(), `musique-${process.pid}-${name}.f32`);
  writeFileSync(tmp, raw);
  const input = ['-f', 'f32le', '-ar', RATE, '-ac', 2, '-i', tmp].map(String);
  // Même niveau pour tous les airs : gain fixe, sans compression.
  const probe = execFileSync('/bin/sh', ['-c', `ffmpeg -hide_banner ${input.map((q) => `'${q}'`).join(' ')} -af ebur128=peak=true -f null - 2>&1 | tail -14`]).toString(), I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(probe)?.[1]), peak = Number(/Peak:\s+(-?[\d.]+)/.exec(probe)?.[1]);
  const gain = 10 ** (Math.min(-18 - I, 6 - peak) / 20), soft = (v) => { const k = Math.abs(v); return k < 0.7 ? v : Math.sign(v) * (0.7 + 0.26 * Math.tanh((k - 0.7) / 0.26)); }; // les pointes s'arrondissent
  for (let i = 0; i < n; i++) (raw.writeFloatLE(soft(L[i] * gain), i * 8), raw.writeFloatLE(soft(R[i] * gain), i * 8 + 4));
  writeFileSync(tmp, raw);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...input, '-c:a', 'libopus', '-b:a', '88k', '-vbr', 'on', path.join(OUT, `${name}.opus`)]);
  rmSync(tmp);
  console.log(name.padEnd(18), `${span.toFixed(1)} s · noires ${a} à ${b} · raccord ${score.toFixed(2)} · ${I} LUFS · ${(statSync(path.join(OUT, `${name}.opus`)).size / 1024) | 0} Ko · ${air.work}`);
}
const [LAKH, BANK, CORE, ...only] = process.argv.slice(2);
if (!CORE || !existsSync(LAKH)) { console.log('node tools/musique.mjs <lmd_full> <banque .sf3> <dossier spessasynth_core> [table[-air]…]'); process.exit(1); }
mkdirSync(OUT, { recursive: true });
const core = await import(pathToFileURL(path.join(CORE, 'dist/index.js'))), data = readFileSync(BANK), bank = core.SoundBankLoader.fromArrayBuffer(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
for (const [name, air] of Object.entries(AIRS)) if (!only.length || only.some((o) => name === o || name.startsWith(`${o}-`))) try { await render(name, air, core, bank); } catch (e) { console.log(name, 'ÉCHEC', e.stack); process.exitCode = 1; }
// L'index, relu dans le dossier : { table: [airs] }.
const index = {};
for (const f of readdirSync(OUT).sort()) { const [, id, air] = f.match(/^([a-z]+)-([a-z]+)\.opus$/) ?? []; if (id && id !== 'fanfare') (index[id] ??= []).push(air); }
writeFileSync(new URL('../src/kit/airs.js', import.meta.url), `// Écrit par tools/musique.mjs. Airs enregistrés de chaque table : public/musique/<table>-<air>.opus\nexport const AIRS = ${JSON.stringify(index)};\n`);
