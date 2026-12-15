export type MenuCategory =
  | 'Tout'
  | 'Entrées & Salades'
  | 'Pastillas & Briouates'
  | 'Tajines & Méchouis'
  | 'Couscous'
  | 'Pâtisseries & Thé';

export interface DishItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'Tout'>;
  pricePerGuest: number;
  unitLabel: string;
  description: string;
  origin: string;
  dietary: 'Signature' | 'Végétarien' | 'Tradition';
  image?: string;
  featured: boolean;
}

export interface ReceptionFormula {
  id: 'Menu Royal 4 Services' | 'Buffet Prestige' | 'Cocktail Dînatoire' | 'Sur-Mesure';
  name: string;
  pricePerGuest: number;
  minGuests: number;
  summary: string;
  highlights: string[];
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category: 'Plats Signatures' | 'Pâtisseries & Thé' | 'Scénographie';
  image: string;
  caption: string;
  region: string;
  linkedDishId?: string;
}

export const IMAGES = {
  heroBanquet: '/src/assets/images/hero_royal_banquet_1797362829787.jpg',
  pastillaRoyale: '/src/assets/images/dish_pastilla_royale_1797362831324.jpg',
  tagineAgneau: '/src/assets/images/dish_tagine_agneau_1797362830487.jpg',
  couscousRoyal: '/src/assets/images/dish_couscous_royal_1797362832711.jpg',
  patisseriesThe: '/src/assets/images/dish_patisseries_the_1797362833144.jpg',
  saladesMarocaines: '/src/assets/images/dish_salades_marocaines_1797362831925.jpg',
  logo: '/assets/aistudio/LOGO_SOcial_3_e8083481.png',
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  'Tout',
  'Entrées & Salades',
  'Pastillas & Briouates',
  'Tajines & Méchouis',
  'Couscous',
  'Pâtisseries & Thé',
];

export const DISHES: DishItem[] = [
  {
    id: 'kemia-royale',
    name: 'Kemia Royale aux Sept Saveurs',
    category: 'Entrées & Salades',
    pricePerGuest: 180,
    unitLabel: 'par convive',
    description:
      'Zaalouk d’aubergines grillées au feu de bois, taktouka confite, carottes glacées à la chermoula, fèves au cumin et poivrons marinés à l’huile d’olive vierge.',
    origin: 'Marrakech & Fès',
    dietary: 'Végétarien',
    image: IMAGES.saladesMarocaines,
    featured: true,
  },
  {
    id: 'pastilla-poulet-amandes',
    name: 'Pastilla Royale au Poulet & Amandes',
    category: 'Pastillas & Briouates',
    pricePerGuest: 240,
    unitLabel: 'par convive',
    description:
      'Feuilletage ouarka croustillant doré au beurre clarifié, effiloché de volaille fermière au safran de Taliouine, pralin d’amandes torréfiées et voile de cannelle.',
    origin: 'Patrimoine de Fès',
    dietary: 'Signature',
    image: IMAGES.pastillaRoyale,
    featured: true,
  },
  {
    id: 'tajine-agneau-pruneaux',
    name: 'Souris d’Agneau Confite aux Pruneaux',
    category: 'Tajines & Méchouis',
    pricePerGuest: 290,
    unitLabel: 'par convive',
    description:
      'Cuisson lente de sept heures en terre vernissée, pruneaux caramélisés au miel de fleur d’oranger, amandes mondées dorées et graines de sésame grillées.',
    origin: 'Meknès Impériale',
    dietary: 'Signature',
    image: IMAGES.tagineAgneau,
    featured: true,
  },
  {
    id: 'couscous-royal-tfaya',
    name: 'Couscous Royal aux Sept Légumes & Tfaya',
    category: 'Couscous',
    pricePerGuest: 260,
    unitLabel: 'par convive',
    description:
      'Semoule roulée à la main et cuite trois fois à la vapeur, oignons confits aux raisins blonds et cannelle, pois chiches fondants et bouillon parfumé au smen.',
    origin: 'Tradition du Vendredi',
    dietary: 'Signature',
    image: IMAGES.couscousRoyal,
    featured: true,
  },
  {
    id: 'patisseries-the-menthe',
    name: 'Assortiment Impérial & Cérémonial du Thé',
    category: 'Pâtisseries & Thé',
    pricePerGuest: 160,
    unitLabel: 'par convive',
    description:
      'Cornes de gazelle façonnées à la main, briouates au miel pur et amandes, ghriba à la pistache d’Orient et service thé à la menthe nanah en théière d’argent.',
    origin: 'Palais de Fès',
    dietary: 'Signature',
    image: IMAGES.patisseriesThe,
    featured: true,
  },
  {
    id: 'salade-agrumes-fleur-oranger',
    name: 'Salade d’Oranges Sanguines & Fleur d’Oranger',
    category: 'Entrées & Salades',
    pricePerGuest: 110,
    unitLabel: 'par convive',
    description:
      'Suprêmes d’agrumes infusés à l’eau de fleur d’oranger distillée à Marrakech, éclats de pistaches torréfiées, menthe fraîche et pointe de cannelle.',
    origin: 'Vallée de l’Ourika',
    dietary: 'Végétarien',
    featured: false,
  },
  {
    id: 'pastilla-fruits-de-mer',
    name: 'Pastilla Impériale aux Fruits de Mer',
    category: 'Pastillas & Briouates',
    pricePerGuest: 280,
    unitLabel: 'par convive',
    description:
      'Gambas royales, lotte et calamars sautés à la chermoula citronnée, vermicelles parfumés au citron confit et champignons noirs.',
    origin: 'Tanger & Essaouira',
    dietary: 'Signature',
    featured: false,
  },
  {
    id: 'briouates-assorties',
    name: 'Trilogie de Briouates Croustillantes',
    category: 'Pastillas & Briouates',
    pricePerGuest: 150,
    unitLabel: 'par convive',
    description:
      'Triangles dorés garnis au fromage frais et thym sauvage, bœuf épicé aux herbes et crevettes au gingembre frais.',
    origin: 'Rabat & Salé',
    dietary: 'Tradition',
    featured: false,
  },
  {
    id: 'mechoui-agneau-smen',
    name: 'Méchoui d’Épaule d’Agneau Rôtie au Smen',
    category: 'Tajines & Méchouis',
    pricePerGuest: 350,
    unitLabel: 'par convive',
    description:
      'Agneau sélectionné rôti à basse température, croûte dorée au cumin beldi et beurre fermier, servi avec sel aux épices douces et légumes confits.',
    origin: 'Grand Atlas',
    dietary: 'Signature',
    featured: false,
  },
  {
    id: 'tajine-poulet-citrons',
    name: 'Tajine de Volaille aux Citrons Confits',
    category: 'Tajines & Méchouis',
    pricePerGuest: 230,
    unitLabel: 'par convive',
    description:
      'Volaille fermière mijotée au curcuma, gingembre et safran pur, citrons confits au sel de mer et olives violettes de Meknès.',
    origin: 'Fès El-Bali',
    dietary: 'Tradition',
    featured: false,
  },
  {
    id: 'couscous-vegetal-safran',
    name: 'Couscous Végétal aux Primeurs & Safran',
    category: 'Couscous',
    pricePerGuest: 190,
    unitLabel: 'par convive',
    description:
      'Légumes de saison confits au bouillon safrané, courge rouge, navets fondants, fèves tendres et oignons caramélisés au miel.',
    origin: 'Souss & Atlas',
    dietary: 'Végétarien',
    featured: false,
  },
  {
    id: 'salade-fruits-exotiques-maroc',
    name: 'Corbeille d’Apparat & Mousse à la Rose',
    category: 'Pâtisseries & Thé',
    pricePerGuest: 140,
    unitLabel: 'par convive',
    description:
      'Fin de repas raffinée mêlant dattes Majhoul fourrées à la pâte de noix, figues rôties et entremet léger à la rose de Dadès.',
    origin: 'Vallée des Roses',
    dietary: 'Végétarien',
    featured: false,
  },
];

export const RECEPTION_FORMULAS: ReceptionFormula[] = [
  {
    id: 'Menu Royal 4 Services',
    name: 'Menu Royal 4 Services',
    pricePerGuest: 850,
    minGuests: 30,
    summary: 'Service à l’assiette ou en grands plats d’argent avec maîtres d’hôtel dédiés.',
    highlights: [
      'Kemia royale & assortiment de briouates',
      'Pastilla traditionnelle au choix',
      'Tajine d’apparat ou Méchoui rôti',
      'Pâtisseries fines & cérémonial du thé',
    ],
  },
  {
    id: 'Buffet Prestige',
    name: 'Buffet Prestige',
    pricePerGuest: 680,
    minGuests: 40,
    summary: 'Scénographie de buffets habillés de laiton ciselé et céramique de Fès.',
    highlights: [
      'Atelier salades marocaines & pains chauds',
      'Deux tajines signatures en maintien chaud',
      'Couscous royal aux sept légumes',
      'Fontaine de thé à la menthe & mignardises',
    ],
  },
  {
    id: 'Cocktail Dînatoire',
    name: 'Cocktail Dînatoire',
    pricePerGuest: 540,
    minGuests: 25,
    summary: 'Format idéal pour lancements, galas d’entreprise et vins d’honneur.',
    highlights: [
      '14 pièces salées chaudes & froides par convive',
      'Mini-pastillas & verrines d’agrumes',
      'Atelier découpe ou tajines en cassolettes',
      'Bar à thé glacé & pâtisseries orientales',
    ],
  },
  {
    id: 'Sur-Mesure',
    name: 'Réception Sur-Mesure',
    pricePerGuest: 750,
    minGuests: 20,
    summary: 'Composition libre élaborée avec notre Chef selon votre lieu et vos souhaits.',
    highlights: [
      'Dégustation privée préalable pour 4 personnes',
      'Sélection personnalisée à la carte',
      'Vaisselle d’apparat, argenterie & nappage',
      'Coordination complète avec votre wedding planner',
    ],
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-banquet',
    title: 'Banquet Royal sous les Arches',
    category: 'Scénographie',
    image: IMAGES.heroBanquet,
    caption:
      'Mise en scène complète avec lanternes de laiton, argenterie marocaine et tajines d’apparat pour 250 convives.',
    region: 'Scénographie Complète',
  },
  {
    id: 'gal-pastilla',
    title: 'Pastilla Dorée de Fès',
    category: 'Plats Signatures',
    image: IMAGES.pastillaRoyale,
    caption:
      'Feuilletage aérien garni de volaille safranée, pralin d’amandes et pétales de rose séchés.',
    region: 'Fès',
    linkedDishId: 'pastilla-poulet-amandes',
  },
  {
    id: 'gal-tagine',
    title: 'Souris d’Agneau aux Pruneaux',
    category: 'Plats Signatures',
    image: IMAGES.tagineAgneau,
    caption:
      'Mijotée longuement au safran et miel d’oranger, servie en terre vernissée et cuillère de laiton.',
    region: 'Meknès',
    linkedDishId: 'tajine-agneau-pruneaux',
  },
  {
    id: 'gal-couscous',
    title: 'Couscous Royal aux Sept Légumes',
    category: 'Plats Signatures',
    image: IMAGES.couscousRoyal,
    caption:
      'Dressage traditionnel en grand plat gsaa peint à la main avec tfaya fondante et bouillon safrané.',
    region: 'Marrakech',
    linkedDishId: 'couscous-royal-tfaya',
  },
  {
    id: 'gal-patisseries',
    title: 'Cérémonial du Thé & Pâtisseries',
    category: 'Pâtisseries & Thé',
    image: IMAGES.patisseriesThe,
    caption:
      'Cornes de gazelle, briouates au miel et ghribas servies avec le thé vert à la menthe versé de haut.',
    region: 'Tétouan & Fès',
    linkedDishId: 'patisseries-the-menthe',
  },
  {
    id: 'gal-kemia',
    title: 'Table de Kemia & Briouates',
    category: 'Scénographie',
    image: IMAGES.saladesMarocaines,
    caption:
      'Assortiment de salades cuites et crues présentées en bols de céramique fassie sur lin naturel.',
    region: 'Art de la Table',
    linkedDishId: 'kemia-royale',
  },
];
