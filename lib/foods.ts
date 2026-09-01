// Base d'aliments — valeurs pour 100 g (ou 100 ml pour les liquides).
// kcal = calories, p = protéines (g), c = glucides (g), f = lipides (g).
// portion = portion courante pratique (ex : 1 banane ≈ 120 g).
// Sources : ordres de grandeur CIQUAL / tables nutritionnelles courantes.

export type Food = {
  id: string;
  name: string;
  cat: string;
  kcal: number;
  p: number;
  c: number;
  f: number;
  unit: "g" | "ml";
  portion?: { label: string; grams: number };
};

export const FOODS: Food[] = [
  // ---- Légumineuses ----
  { id: "lentilles-cuites", name: "Lentilles cuites", cat: "Légumineuses", kcal: 116, p: 9, c: 20, f: 0.4, unit: "g" },
  { id: "lentilles-crues", name: "Lentilles crues (sèches)", cat: "Légumineuses", kcal: 336, p: 24, c: 50, f: 1.5, unit: "g" },
  { id: "haricots-verts", name: "Haricots verts cuits", cat: "Légumineuses", kcal: 31, p: 1.8, c: 5, f: 0.2, unit: "g" },
  { id: "pois-chiches-cuits", name: "Pois chiches cuits", cat: "Légumineuses", kcal: 139, p: 8, c: 20, f: 2.6, unit: "g" },
  { id: "haricots-rouges-cuits", name: "Haricots rouges cuits", cat: "Légumineuses", kcal: 116, p: 8, c: 20, f: 0.5, unit: "g" },
  { id: "flageolets", name: "Flageolets cuits", cat: "Légumineuses", kcal: 128, p: 8, c: 18, f: 0.5, unit: "g" },
  { id: "pois-casses", name: "Pois cassés cuits", cat: "Légumineuses", kcal: 118, p: 8, c: 20, f: 0.4, unit: "g" },
  { id: "edamame", name: "Edamame", cat: "Légumineuses", kcal: 122, p: 11, c: 9, f: 5, unit: "g" },

  // ---- Viandes ----
  { id: "poulet-filet", name: "Blanc de poulet cuit", cat: "Viandes", kcal: 165, p: 31, c: 0, f: 3.6, unit: "g", portion: { label: "1 filet (150 g)", grams: 150 } },
  { id: "poulet-cuisse", name: "Cuisse de poulet cuite", cat: "Viandes", kcal: 209, p: 26, c: 0, f: 11, unit: "g" },
  { id: "dinde-escalope", name: "Escalope de dinde cuite", cat: "Viandes", kcal: 135, p: 30, c: 0, f: 1, unit: "g", portion: { label: "1 escalope (120 g)", grams: 120 } },
  { id: "boeuf-5", name: "Steak haché 5% cuit", cat: "Viandes", kcal: 170, p: 26, c: 0, f: 7, unit: "g", portion: { label: "1 steak (125 g)", grams: 125 } },
  { id: "boeuf-15", name: "Steak haché 15% cuit", cat: "Viandes", kcal: 240, p: 24, c: 0, f: 16, unit: "g", portion: { label: "1 steak (125 g)", grams: 125 } },
  { id: "porc-filet", name: "Filet de porc cuit", cat: "Viandes", kcal: 175, p: 30, c: 0, f: 6, unit: "g" },
  { id: "jambon-blanc", name: "Jambon blanc", cat: "Viandes", kcal: 110, p: 18, c: 1, f: 4, unit: "g", portion: { label: "1 tranche (40 g)", grams: 40 } },
  { id: "agneau", name: "Agneau cuit", cat: "Viandes", kcal: 250, p: 25, c: 0, f: 17, unit: "g" },
  { id: "merguez", name: "Merguez cuite", cat: "Viandes", kcal: 280, p: 15, c: 1, f: 24, unit: "g", portion: { label: "1 merguez (70 g)", grams: 70 } },

  // ---- Poissons / fruits de mer ----
  { id: "saumon", name: "Saumon cuit", cat: "Poissons", kcal: 208, p: 22, c: 0, f: 13, unit: "g", portion: { label: "1 pavé (130 g)", grams: 130 } },
  { id: "thon-naturel", name: "Thon au naturel (boîte)", cat: "Poissons", kcal: 116, p: 26, c: 0, f: 1, unit: "g", portion: { label: "1 boîte (110 g)", grams: 110 } },
  { id: "cabillaud", name: "Cabillaud cuit", cat: "Poissons", kcal: 90, p: 20, c: 0, f: 0.7, unit: "g" },
  { id: "sardines-huile", name: "Sardines à l'huile", cat: "Poissons", kcal: 220, p: 25, c: 0, f: 13, unit: "g", portion: { label: "1 boîte (95 g)", grams: 95 } },
  { id: "crevettes", name: "Crevettes cuites", cat: "Poissons", kcal: 99, p: 24, c: 0, f: 0.3, unit: "g" },
  { id: "maquereau", name: "Maquereau", cat: "Poissons", kcal: 205, p: 19, c: 0, f: 14, unit: "g" },
  { id: "colin", name: "Colin / merlu cuit", cat: "Poissons", kcal: 92, p: 20, c: 0, f: 1, unit: "g" },

  // ---- Œufs & laitages ----
  { id: "oeuf", name: "Œuf entier", cat: "Œufs & laitages", kcal: 143, p: 13, c: 1, f: 10, unit: "g", portion: { label: "1 œuf (55 g)", grams: 55 } },
  { id: "blanc-oeuf", name: "Blanc d'œuf", cat: "Œufs & laitages", kcal: 52, p: 11, c: 0.7, f: 0.2, unit: "g", portion: { label: "1 blanc (33 g)", grams: 33 } },
  { id: "fromage-blanc-0", name: "Fromage blanc 0%", cat: "Œufs & laitages", kcal: 47, p: 8, c: 4, f: 0.2, unit: "g", portion: { label: "1 pot (100 g)", grams: 100 } },
  { id: "fromage-blanc-3", name: "Fromage blanc 3%", cat: "Œufs & laitages", kcal: 74, p: 7, c: 4, f: 3, unit: "g" },
  { id: "skyr", name: "Skyr nature", cat: "Œufs & laitages", kcal: 63, p: 11, c: 4, f: 0.2, unit: "g", portion: { label: "1 pot (150 g)", grams: 150 } },
  { id: "yaourt-grec", name: "Yaourt grec", cat: "Œufs & laitages", kcal: 115, p: 6, c: 4, f: 8, unit: "g", portion: { label: "1 pot (125 g)", grams: 125 } },
  { id: "yaourt-nature", name: "Yaourt nature", cat: "Œufs & laitages", kcal: 61, p: 4, c: 5, f: 3, unit: "g", portion: { label: "1 pot (125 g)", grams: 125 } },
  { id: "lait-demi", name: "Lait demi-écrémé", cat: "Œufs & laitages", kcal: 46, p: 3.2, c: 4.8, f: 1.5, unit: "ml", portion: { label: "1 verre (200 ml)", grams: 200 } },
  { id: "mozzarella", name: "Mozzarella", cat: "Œufs & laitages", kcal: 250, p: 18, c: 1, f: 19, unit: "g" },
  { id: "comte", name: "Comté", cat: "Œufs & laitages", kcal: 410, p: 27, c: 0, f: 34, unit: "g", portion: { label: "1 part (30 g)", grams: 30 } },
  { id: "feta", name: "Feta", cat: "Œufs & laitages", kcal: 264, p: 14, c: 1, f: 21, unit: "g" },
  { id: "cottage", name: "Cottage cheese", cat: "Œufs & laitages", kcal: 98, p: 11, c: 3, f: 4, unit: "g" },
  { id: "parmesan", name: "Parmesan", cat: "Œufs & laitages", kcal: 402, p: 36, c: 0, f: 28, unit: "g", portion: { label: "1 c. à s. (10 g)", grams: 10 } },

  // ---- Féculents / céréales ----
  { id: "riz-blanc-cuit", name: "Riz blanc cuit", cat: "Féculents", kcal: 130, p: 2.7, c: 28, f: 0.3, unit: "g" },
  { id: "riz-complet-cuit", name: "Riz complet cuit", cat: "Féculents", kcal: 123, p: 2.6, c: 25, f: 1, unit: "g" },
  { id: "pates-cuites", name: "Pâtes cuites", cat: "Féculents", kcal: 158, p: 6, c: 31, f: 1, unit: "g" },
  { id: "pates-completes", name: "Pâtes complètes cuites", cat: "Féculents", kcal: 149, p: 6, c: 28, f: 1.3, unit: "g" },
  { id: "semoule-cuite", name: "Semoule / couscous cuit", cat: "Féculents", kcal: 112, p: 4, c: 23, f: 0.2, unit: "g" },
  { id: "quinoa-cuit", name: "Quinoa cuit", cat: "Féculents", kcal: 120, p: 4.4, c: 21, f: 1.9, unit: "g" },
  { id: "pomme-terre", name: "Pomme de terre cuite", cat: "Féculents", kcal: 87, p: 2, c: 20, f: 0.1, unit: "g" },
  { id: "patate-douce", name: "Patate douce cuite", cat: "Féculents", kcal: 90, p: 2, c: 21, f: 0.1, unit: "g" },
  { id: "flocons-avoine", name: "Flocons d'avoine", cat: "Féculents", kcal: 375, p: 13, c: 60, f: 7, unit: "g", portion: { label: "1 bol (60 g)", grams: 60 } },
  { id: "pain-complet", name: "Pain complet", cat: "Féculents", kcal: 247, p: 9, c: 42, f: 3, unit: "g", portion: { label: "1 tranche (40 g)", grams: 40 } },
  { id: "pain-blanc", name: "Pain blanc / baguette", cat: "Féculents", kcal: 265, p: 9, c: 51, f: 1.5, unit: "g", portion: { label: "1/4 baguette (60 g)", grams: 60 } },
  { id: "wrap", name: "Wrap / tortilla", cat: "Féculents", kcal: 300, p: 8, c: 50, f: 7, unit: "g", portion: { label: "1 wrap (60 g)", grams: 60 } },
  { id: "boulgour-cuit", name: "Boulgour cuit", cat: "Féculents", kcal: 83, p: 3, c: 17, f: 0.2, unit: "g" },
  { id: "muesli", name: "Muesli", cat: "Féculents", kcal: 360, p: 10, c: 60, f: 8, unit: "g", portion: { label: "1 bol (60 g)", grams: 60 } },

  // ---- Légumes ----
  { id: "brocoli", name: "Brocoli cuit", cat: "Légumes", kcal: 35, p: 2.4, c: 4, f: 0.4, unit: "g" },
  { id: "courgette", name: "Courgette cuite", cat: "Légumes", kcal: 20, p: 1.2, c: 3, f: 0.2, unit: "g" },
  { id: "tomate", name: "Tomate", cat: "Légumes", kcal: 18, p: 0.9, c: 3, f: 0.2, unit: "g", portion: { label: "1 tomate (120 g)", grams: 120 } },
  { id: "carotte", name: "Carotte", cat: "Légumes", kcal: 41, p: 0.9, c: 8, f: 0.2, unit: "g" },
  { id: "epinards", name: "Épinards cuits", cat: "Légumes", kcal: 23, p: 2.9, c: 1, f: 0.4, unit: "g" },
  { id: "poivron", name: "Poivron", cat: "Légumes", kcal: 26, p: 1, c: 5, f: 0.3, unit: "g" },
  { id: "salade-verte", name: "Salade verte", cat: "Légumes", kcal: 15, p: 1.4, c: 1.5, f: 0.2, unit: "g" },
  { id: "concombre", name: "Concombre", cat: "Légumes", kcal: 12, p: 0.6, c: 2, f: 0.1, unit: "g" },
  { id: "champignons", name: "Champignons cuits", cat: "Légumes", kcal: 28, p: 3, c: 3, f: 0.4, unit: "g" },
  { id: "oignon", name: "Oignon", cat: "Légumes", kcal: 40, p: 1.1, c: 8, f: 0.1, unit: "g" },
  { id: "avocat", name: "Avocat", cat: "Légumes", kcal: 160, p: 2, c: 2, f: 15, unit: "g", portion: { label: "1/2 avocat (75 g)", grams: 75 } },
  { id: "petits-pois", name: "Petits pois cuits", cat: "Légumes", kcal: 84, p: 5, c: 14, f: 0.4, unit: "g" },

  // ---- Fruits ----
  { id: "banane", name: "Banane", cat: "Fruits", kcal: 90, p: 1.1, c: 20, f: 0.3, unit: "g", portion: { label: "1 banane (120 g)", grams: 120 } },
  { id: "pomme", name: "Pomme", cat: "Fruits", kcal: 52, p: 0.3, c: 14, f: 0.2, unit: "g", portion: { label: "1 pomme (150 g)", grams: 150 } },
  { id: "orange", name: "Orange", cat: "Fruits", kcal: 47, p: 0.9, c: 12, f: 0.1, unit: "g", portion: { label: "1 orange (150 g)", grams: 150 } },
  { id: "fraises", name: "Fraises", cat: "Fruits", kcal: 33, p: 0.7, c: 8, f: 0.3, unit: "g" },
  { id: "myrtilles", name: "Myrtilles", cat: "Fruits", kcal: 57, p: 0.7, c: 14, f: 0.3, unit: "g" },
  { id: "kiwi", name: "Kiwi", cat: "Fruits", kcal: 61, p: 1.1, c: 15, f: 0.5, unit: "g", portion: { label: "1 kiwi (75 g)", grams: 75 } },
  { id: "raisin", name: "Raisin", cat: "Fruits", kcal: 69, p: 0.7, c: 17, f: 0.2, unit: "g" },
  { id: "mangue", name: "Mangue", cat: "Fruits", kcal: 60, p: 0.8, c: 15, f: 0.4, unit: "g" },
  { id: "ananas", name: "Ananas", cat: "Fruits", kcal: 50, p: 0.5, c: 13, f: 0.1, unit: "g" },
  { id: "dattes", name: "Dattes", cat: "Fruits", kcal: 282, p: 2.5, c: 68, f: 0.4, unit: "g", portion: { label: "1 datte (8 g)", grams: 8 } },

  // ---- Noix & graines ----
  { id: "amandes", name: "Amandes", cat: "Noix & graines", kcal: 579, p: 21, c: 22, f: 50, unit: "g", portion: { label: "1 poignée (30 g)", grams: 30 } },
  { id: "noix", name: "Noix", cat: "Noix & graines", kcal: 654, p: 15, c: 14, f: 65, unit: "g", portion: { label: "1 poignée (30 g)", grams: 30 } },
  { id: "cacahuetes", name: "Cacahuètes", cat: "Noix & graines", kcal: 567, p: 26, c: 16, f: 49, unit: "g", portion: { label: "1 poignée (30 g)", grams: 30 } },
  { id: "beurre-cacahuete", name: "Beurre de cacahuète", cat: "Noix & graines", kcal: 588, p: 25, c: 20, f: 50, unit: "g", portion: { label: "1 c. à s. (16 g)", grams: 16 } },
  { id: "graines-chia", name: "Graines de chia", cat: "Noix & graines", kcal: 486, p: 17, c: 42, f: 31, unit: "g", portion: { label: "1 c. à s. (12 g)", grams: 12 } },
  { id: "noix-cajou", name: "Noix de cajou", cat: "Noix & graines", kcal: 553, p: 18, c: 30, f: 44, unit: "g", portion: { label: "1 poignée (30 g)", grams: 30 } },

  // ---- Matières grasses ----
  { id: "huile-olive", name: "Huile d'olive", cat: "Matières grasses", kcal: 900, p: 0, c: 0, f: 100, unit: "ml", portion: { label: "1 c. à s. (10 g)", grams: 10 } },
  { id: "beurre", name: "Beurre", cat: "Matières grasses", kcal: 750, p: 0.7, c: 0.7, f: 82, unit: "g", portion: { label: "1 noisette (10 g)", grams: 10 } },

  // ---- Compléments & protéines ----
  { id: "whey", name: "Whey (poudre)", cat: "Compléments", kcal: 400, p: 80, c: 8, f: 6, unit: "g", portion: { label: "1 dose (30 g)", grams: 30 } },
  { id: "proteine-vegetale", name: "Protéine végétale (poudre)", cat: "Compléments", kcal: 380, p: 75, c: 8, f: 5, unit: "g", portion: { label: "1 dose (30 g)", grams: 30 } },

  // ---- Divers / plats ----
  { id: "houmous", name: "Houmous", cat: "Divers", kcal: 177, p: 5, c: 14, f: 11, unit: "g" },
  { id: "chocolat-noir", name: "Chocolat noir 70%", cat: "Divers", kcal: 546, p: 8, c: 46, f: 34, unit: "g", portion: { label: "2 carrés (20 g)", grams: 20 } },
  { id: "miel", name: "Miel", cat: "Divers", kcal: 304, p: 0.3, c: 82, f: 0, unit: "g", portion: { label: "1 c. à c. (7 g)", grams: 7 } },
  { id: "ketchup", name: "Ketchup", cat: "Divers", kcal: 112, p: 1.3, c: 26, f: 0.1, unit: "g", portion: { label: "1 c. à s. (15 g)", grams: 15 } },

  // ---- Ajouts : fruits ----
  { id: "melon", name: "Melon", cat: "Fruits", kcal: 34, p: 0.8, c: 8, f: 0.2, unit: "g", portion: { label: "1 tranche (150 g)", grams: 150 } },
  { id: "nectarine", name: "Nectarine", cat: "Fruits", kcal: 44, p: 1.1, c: 10, f: 0.3, unit: "g", portion: { label: "1 nectarine (140 g)", grams: 140 } },
  { id: "peche", name: "Pêche", cat: "Fruits", kcal: 39, p: 0.9, c: 9, f: 0.3, unit: "g", portion: { label: "1 pêche (120 g)", grams: 120 } },
  { id: "abricot", name: "Abricot", cat: "Fruits", kcal: 48, p: 1.4, c: 11, f: 0.4, unit: "g", portion: { label: "1 abricot (35 g)", grams: 35 } },
  { id: "poire", name: "Poire", cat: "Fruits", kcal: 57, p: 0.4, c: 15, f: 0.1, unit: "g", portion: { label: "1 poire (170 g)", grams: 170 } },
  { id: "pasteque", name: "Pastèque", cat: "Fruits", kcal: 30, p: 0.6, c: 8, f: 0.2, unit: "g", portion: { label: "1 tranche (200 g)", grams: 200 } },
  { id: "clementine", name: "Clémentine / Mandarine", cat: "Fruits", kcal: 46, p: 0.8, c: 11, f: 0.2, unit: "g", portion: { label: "1 clémentine (70 g)", grams: 70 } },
  { id: "cerises", name: "Cerises", cat: "Fruits", kcal: 63, p: 1, c: 16, f: 0.2, unit: "g" },
  { id: "framboises", name: "Framboises", cat: "Fruits", kcal: 52, p: 1.2, c: 12, f: 0.7, unit: "g" },
  { id: "pruneaux", name: "Pruneaux", cat: "Fruits", kcal: 240, p: 2.2, c: 64, f: 0.4, unit: "g", portion: { label: "1 pruneau (8 g)", grams: 8 } },

  // ---- Ajouts : légumes ----
  { id: "aubergine", name: "Aubergine cuite", cat: "Légumes", kcal: 25, p: 1, c: 6, f: 0.2, unit: "g" },
  { id: "chou-fleur", name: "Chou-fleur cuit", cat: "Légumes", kcal: 25, p: 1.9, c: 5, f: 0.3, unit: "g" },
  { id: "poireau", name: "Poireau cuit", cat: "Légumes", kcal: 30, p: 1.5, c: 6, f: 0.3, unit: "g" },
  { id: "betterave", name: "Betterave cuite", cat: "Légumes", kcal: 43, p: 1.6, c: 10, f: 0.2, unit: "g" },
  { id: "mais", name: "Maïs (en boîte)", cat: "Légumes", kcal: 96, p: 3.4, c: 19, f: 1.5, unit: "g" },
  { id: "asperges", name: "Asperges", cat: "Légumes", kcal: 20, p: 2.2, c: 2, f: 0.1, unit: "g" },

  // ---- Ajouts : protéines ----
  { id: "tofu", name: "Tofu ferme", cat: "Viandes", kcal: 120, p: 13, c: 3, f: 7, unit: "g", portion: { label: "1 portion (100 g)", grams: 100 } },
  { id: "tempeh", name: "Tempeh", cat: "Viandes", kcal: 190, p: 20, c: 8, f: 11, unit: "g" },
  { id: "dinde-hachee", name: "Dinde hachée cuite", cat: "Viandes", kcal: 150, p: 27, c: 0, f: 4, unit: "g", portion: { label: "1 portion (120 g)", grams: 120 } },
  { id: "thon-frais", name: "Steak de thon frais", cat: "Poissons", kcal: 130, p: 28, c: 0, f: 1, unit: "g", portion: { label: "1 pavé (130 g)", grams: 130 } },

  // ---- Ajouts : laitages ----
  { id: "emmental", name: "Emmental", cat: "Œufs & laitages", kcal: 380, p: 28, c: 0, f: 30, unit: "g", portion: { label: "1 portion (30 g)", grams: 30 } },
  { id: "chevre", name: "Fromage de chèvre", cat: "Œufs & laitages", kcal: 290, p: 19, c: 1, f: 23, unit: "g", portion: { label: "1 portion (30 g)", grams: 30 } },
  { id: "ricotta", name: "Ricotta", cat: "Œufs & laitages", kcal: 150, p: 11, c: 3, f: 10, unit: "g" },

  // ---- Ajouts : féculents ----
  { id: "gnocchi", name: "Gnocchi", cat: "Féculents", kcal: 160, p: 4, c: 30, f: 2, unit: "g" },
  { id: "galette-riz", name: "Galette de riz", cat: "Féculents", kcal: 387, p: 8, c: 82, f: 3, unit: "g", portion: { label: "1 galette (9 g)", grams: 9 } },

  // ---- Ajouts : boissons & divers ----
  { id: "lait-amande", name: "Lait d'amande", cat: "Œufs & laitages", kcal: 13, p: 0.4, c: 0.3, f: 1.1, unit: "ml", portion: { label: "1 verre (200 ml)", grams: 200 } },
  { id: "boisson-soja", name: "Boisson au soja", cat: "Œufs & laitages", kcal: 40, p: 3.3, c: 1.6, f: 1.8, unit: "ml", portion: { label: "1 verre (200 ml)", grams: 200 } },
  { id: "compote", name: "Compote de pomme (sans sucre)", cat: "Fruits", kcal: 45, p: 0.2, c: 11, f: 0.1, unit: "g", portion: { label: "1 gourde (90 g)", grams: 90 } },
  { id: "sauce-tomate", name: "Sauce tomate", cat: "Divers", kcal: 35, p: 1.5, c: 6, f: 0.5, unit: "g" },
  { id: "mayonnaise", name: "Mayonnaise", cat: "Divers", kcal: 680, p: 1, c: 2, f: 75, unit: "g", portion: { label: "1 c. à s. (15 g)", grams: 15 } },

  // ---- Ajouts : poissons méditerranéens ----
  { id: "merlan", name: "Merlan cuit", cat: "Poissons", kcal: 90, p: 18, c: 0, f: 1, unit: "g", portion: { label: "1 filet (120 g)", grams: 120 } },
  { id: "merou", name: "Mérou cuit", cat: "Poissons", kcal: 105, p: 22, c: 0, f: 1.5, unit: "g", portion: { label: "1 pavé (130 g)", grams: 130 } },
  { id: "daurade", name: "Daurade / dorade cuite", cat: "Poissons", kcal: 120, p: 22, c: 0, f: 3.5, unit: "g", portion: { label: "1 filet (130 g)", grams: 130 } },
  { id: "sar", name: "Sar (sargue) cuit", cat: "Poissons", kcal: 100, p: 20, c: 0, f: 2, unit: "g", portion: { label: "1 portion (130 g)", grams: 130 } },
  { id: "girelle", name: "Girelle cuite", cat: "Poissons", kcal: 95, p: 19, c: 0, f: 1.5, unit: "g" },
  { id: "rouget", name: "Rouget cuit", cat: "Poissons", kcal: 120, p: 20, c: 0, f: 4, unit: "g", portion: { label: "1 portion (120 g)", grams: 120 } },
  { id: "bar-loup", name: "Bar (loup) cuit", cat: "Poissons", kcal: 124, p: 23, c: 0, f: 3, unit: "g", portion: { label: "1 filet (130 g)", grams: 130 } },
  { id: "sardine-fraiche", name: "Sardine fraîche grillée", cat: "Poissons", kcal: 180, p: 25, c: 0, f: 9, unit: "g" },
  { id: "anchois-frais", name: "Anchois frais", cat: "Poissons", kcal: 130, p: 20, c: 0, f: 5, unit: "g" },
  { id: "poulpe", name: "Poulpe cuit", cat: "Poissons", kcal: 82, p: 15, c: 2, f: 1, unit: "g" },
  { id: "calamar", name: "Calamar / encornet", cat: "Poissons", kcal: 92, p: 15.6, c: 3, f: 1.4, unit: "g" },

  // ---- Ajouts : méditerranéen ----
  { id: "olives-noires", name: "Olives noires", cat: "Divers", kcal: 150, p: 1, c: 4, f: 15, unit: "g", portion: { label: "5 olives (15 g)", grams: 15 } },
  { id: "olives-vertes", name: "Olives vertes", cat: "Divers", kcal: 145, p: 1, c: 4, f: 15, unit: "g", portion: { label: "5 olives (15 g)", grams: 15 } },
  { id: "figue", name: "Figue fraîche", cat: "Fruits", kcal: 74, p: 0.8, c: 16, f: 0.3, unit: "g", portion: { label: "1 figue (50 g)", grams: 50 } },
  { id: "grenade", name: "Grenade (graines)", cat: "Fruits", kcal: 83, p: 1.7, c: 19, f: 1.2, unit: "g" },
  { id: "artichaut", name: "Artichaut cuit", cat: "Légumes", kcal: 47, p: 3.3, c: 6, f: 0.2, unit: "g" },
  { id: "fenouil", name: "Fenouil cuit", cat: "Légumes", kcal: 28, p: 1.2, c: 5, f: 0.2, unit: "g" },
  { id: "halloumi", name: "Halloumi", cat: "Œufs & laitages", kcal: 320, p: 22, c: 2, f: 25, unit: "g", portion: { label: "1 portion (30 g)", grams: 30 } },
  { id: "taboule", name: "Taboulé", cat: "Féculents", kcal: 130, p: 3, c: 20, f: 4, unit: "g" },
];

export const FOOD_CATEGORIES = Array.from(new Set(FOODS.map((f) => f.cat)));

// Normalise pour la recherche (sans accents, minuscules)
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/\u0153/g, "oe")
    .replace(/\u00e6/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function searchFoods(query: string): Food[] {
  const q = norm(query.trim());
  if (!q) return FOODS;
  return FOODS.filter((f) => norm(f.name).includes(q) || norm(f.cat).includes(q));
}

export function macrosFor(food: Food, grams: number) {
  const r = grams / 100;
  return {
    kcal: Math.round(food.kcal * r),
    p: Math.round(food.p * r * 10) / 10,
    c: Math.round(food.c * r * 10) / 10,
    f: Math.round(food.f * r * 10) / 10,
  };
}

export function findFood(id: string): Food | undefined {
  return FOODS.find((f) => f.id === id);
}
