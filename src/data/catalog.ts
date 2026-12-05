// SUSHI VERSE catalog — five colour worlds, three dishes each.
// Image fields hold asset filenames under public/assets/; resolve them
// with asset() from ../lib/assets so the /sushi/ base path is honoured.
// Like BAGVERSE, each dish has a separate portrait blend file (a 3:4
// centre crop of the square photograph) for the detail image and the
// flying clone; the square photo serves as thumbnail (img) and ambient
// (full). Hotspot x values are fractions of the portrait blend, not the
// square photo. Dish names TEMPURA EBI, HOKKAIDO UNI, MIYAZAKI A5,
// SPIDER MAKI and HAMACHI PONZU come from the Sriitech Reel's menu; the
// rest are invented in the same style. EMERALD is listed as "Coming soon":
// two summaries of the Reel mention it, but the Reel itself never
// confirms it as a world, so it stays unopened here.

export interface HotspotNote {
  k: string;
  p: string;
  x: number;
  y: number;
  side: 'l' | 'r';
}

export interface Dish {
  id: string;
  world: string;
  name: string;
  tag: string;
  price: number;
  img: string;
  full: string;
  blend: string;
  alt: string;
  fullAlt: string;
  desc: string;
  specs: [string, string][];
  notes: HotspotNote[];
}

export interface World {
  id: string;
  no: string;
  nameA: string;
  nameB: string;
  full: string;
  tone: string;
  giant: string;
  hero: string;
  banner: string;
  bannerNat: [number, number];
  dishBox: [number, number, number, number];
  bannerAlt: string;
  heroAlt: string;
  floatImg: string;
  floatAlt: string;
  eyebrow: string;
  tag: string;
  slogan: string;
  desc: string;
  dot: string;
  dishes: string[];
}

export interface SoonWorld {
  full: string;
  tone: string;
  dot: string;
}

export const DISHES: Dish[] = [
  {
    id: "salmon-nigiri", world: "salmon", name: "Salmon Nigiri", tag: "The Icon", price: 320000,
    img: "salmon-nigiri.webp", full: "salmon-nigiri.webp", blend: "salmon-nigiri-blend.webp",
    alt: "Two pieces of salmon nigiri on a small black ceramic plate against a vivid salmon-orange background", fullAlt: "Salmon Nigiri in full view: two pieces of glistening orange salmon over white sushi rice, with a dab of fresh wasabi",
    desc: "Two pieces of glistening salmon nigiri — belly cut over warm Koshihikari rice, brushed with nikiri soy and a whisper of fresh wasabi. The first bite of the whole verse.",
    specs: [["Fish", "Faroe Islands salmon"], ["Rice", "Koshihikari, red vinegar"], ["Cut", "Belly, hand-sliced"], ["Pieces", "2 pieces"]],
    notes: [
    { k: "The salmon", p: "Faroe Islands salmon, sliced to order — fat marbled so finely it melts at body temperature.", x: 0.473, y: 0.44, side: "r" },
    { k: "The rice", p: "Koshihikari rice, steamed and folded with red vinegar while still warm — never pressed, only shaped.", x: 0.247, y: 0.56, side: "l" },
    { k: "The wasabi", p: "Fresh-grated wasabi, a pea-sized dot beside the plate — heat that blooms, then vanishes.", x: 0.74, y: 0.66, side: "r" },
    { k: "The cut", p: "Each slice is cut in one motion of the yanagiba, against the grain, so the flesh never tears.", x: 0.66, y: 0.4, side: "l" },
    ],
  },
  {
    id: "salmon-sashimi", world: "salmon", name: "Salmon Sashimi", tag: "Pure", price: 450000,
    img: "salmon-sashimi.webp", full: "salmon-sashimi.webp", blend: "salmon-sashimi-blend.webp",
    alt: "Fanned slices of salmon sashimi on a small black ceramic plate against a vivid salmon-orange background", fullAlt: "Salmon Sashimi in full view: five fanned slices of fresh salmon over shredded daikon with a shiso leaf",
    desc: "Five fanned slices of salmon sashimi, cut thick against the grain and served on shredded daikon with a shiso leaf — the fish, and nothing but the fish.",
    specs: [["Fish", "Faroe Islands salmon"], ["Cut", "Hira-zukuri, 8 mm"], ["Served", "5 slices, chilled"], ["Garnish", "Shiso, daikon, wasabi"]],
    notes: [
    { k: "The salmon", p: "The belly and the back, fanned in one row — two textures from the same fish, side by side.", x: 0.5, y: 0.45, side: "r" },
    { k: "The cut", p: "Hira-zukuri: one flat pull of the knife per slice, eight millimetres thick, never sawn.", x: 0.34, y: 0.55, side: "l" },
    { k: "The daikon", p: "Shredded daikon, rinsed until it runs clear — a cold, clean bed that keeps the fish chilled.", x: 0.713, y: 0.6, side: "r" },
    { k: "The shiso", p: "A single shiso leaf, torn by hand — its mint-anise note is the pause between slices.", x: 0.607, y: 0.38, side: "l" },
    ],
  },
  {
    id: "salmon-avocado-roll", world: "salmon", name: "Salmon Avocado Roll", tag: "Signature Roll", price: 380000,
    img: "salmon-avocado-roll.webp", full: "salmon-avocado-roll.webp", blend: "salmon-avocado-roll-blend.webp",
    alt: "A salmon avocado roll cut into six pieces on a small black ceramic plate against a vivid salmon-orange background", fullAlt: "Salmon Avocado Roll in full view: six pieces of salmon and avocado over white rice with black sesame",
    desc: "Salmon and ripe avocado rolled inside-out, finished with black sesame — six pieces that balance richness against the clean snap of cucumber.",
    specs: [["Fish", "Salmon, avocado"], ["Roll", "Uramaki, 6 pieces"], ["Rice", "Koshihikari, red vinegar"], ["Finish", "Black sesame"]],
    notes: [
    { k: "The salmon", p: "Salmon on the outside, not the inside — the first thing the tongue meets is the fish itself.", x: 0.5, y: 0.44, side: "r" },
    { k: "The avocado", p: "Avocado at the exact hour of ripeness: butter-soft, never brown, cut the same morning.", x: 0.313, y: 0.56, side: "l" },
    { k: "The roll", p: "Rolled inside-out on the makisu, then cut with a wet blade so the rice never drags.", x: 0.687, y: 0.58, side: "r" },
    { k: "The sesame", p: "Black sesame, toasted until it pops — the small crunch that frames the whole piece.", x: 0.527, y: 0.36, side: "l" },
    ],
  },
  {
    id: "tuna-nigiri", world: "crimson", name: "Akami Tuna Nigiri", tag: "The Icon", price: 380000,
    img: "tuna-nigiri.webp", full: "tuna-nigiri.webp", blend: "tuna-nigiri-blend.webp",
    alt: "Two pieces of akami tuna nigiri on a small black ceramic plate against a deep crimson background", fullAlt: "Akami Tuna Nigiri in full view: two pieces of ruby-red tuna over white sushi rice",
    desc: "Two pieces of akami tuna nigiri — lean, ruby-red loin over warm rice, brushed with nikiri soy. No fat to hide behind: this is tuna at its most honest.",
    specs: [["Fish", "Yellowfin tuna, akami"], ["Rice", "Koshihikari, red vinegar"], ["Cut", "Loin, hand-sliced"], ["Pieces", "2 pieces"]],
    notes: [
    { k: "The tuna", p: "Akami — the lean loin, deep red and clean. The part of the tuna that tastes most like the sea itself.", x: 0.473, y: 0.44, side: "r" },
    { k: "The rice", p: "Rice at body temperature, shaped in two fingers — warm enough to wake the fish, cool enough to hold it.", x: 0.247, y: 0.56, side: "l" },
    { k: "The nikiri", p: "Nikiri soy, brushed on with a single stroke — never dipped, never drowned.", x: 0.713, y: 0.6, side: "r" },
    { k: "The cut", p: "Sliced against the grain in one pull, so the bite yields instead of chews.", x: 0.633, y: 0.38, side: "l" },
    ],
  },
  {
    id: "hamachi-ponzu", world: "crimson", name: "Hamachi Ponzu", tag: "Bright & Sharp", price: 420000,
    img: "hamachi-ponzu.webp", full: "hamachi-ponzu.webp", blend: "hamachi-ponzu-blend.webp",
    alt: "Thin slices of yellowtail hamachi with ponzu on a small black ceramic plate against a deep crimson background", fullAlt: "Hamachi Ponzu in full view: fanned yellowtail slices with ponzu sauce, grated daikon and a green garnish",
    desc: "Thin slices of yellowtail hamachi, fanned and finished with ponzu — citrus brightness cutting through the fish's natural richness, one clean line after another.",
    specs: [["Fish", "Yellowtail hamachi"], ["Sauce", "Yuzu ponzu"], ["Cut", "Usu-zukuri, paper-thin"], ["Served", "5 slices, chilled"]],
    notes: [
    { k: "The hamachi", p: "Yellowtail at its richest — pale gold flesh with a buttery edge that ponzu was invented to cut.", x: 0.5, y: 0.45, side: "r" },
    { k: "The ponzu", p: "Yuzu ponzu, soy and citrus in balance — sharp enough to lift the fish, never to drown it.", x: 0.313, y: 0.58, side: "l" },
    { k: "The daikon", p: "Grated daikon, squeezed dry — a cool, peppery note that clears the palate between slices.", x: 0.713, y: 0.6, side: "r" },
    { k: "The cut", p: "Usu-zukuri: sliced paper-thin, so each piece is more sauce and air than fish.", x: 0.607, y: 0.38, side: "l" },
    ],
  },
  {
    id: "spicy-tuna-maki", world: "crimson", name: "Spicy Tuna Maki", tag: "Heat", price: 360000,
    img: "spicy-tuna-maki.webp", full: "spicy-tuna-maki.webp", blend: "spicy-tuna-maki-blend.webp",
    alt: "A spicy tuna maki roll cut into six pieces on a small black ceramic plate against a deep crimson background", fullAlt: "Spicy Tuna Maki in full view: six pieces of tuna tartare with chilli mayo and scallion",
    desc: "Spicy tuna maki — tuna tartare folded with chilli mayo and scallion, rolled tight and cut into six. Heat that arrives a second after the bite, and stays.",
    specs: [["Fish", "Tuna tartare"], ["Heat", "Chilli mayo, scallion"], ["Roll", "Hosomaki, 6 pieces"], ["Rice", "Koshihikari, red vinegar"]],
    notes: [
    { k: "The tuna", p: "Tuna chopped to order, never minced ahead — the tartare keeps its texture and its colour.", x: 0.5, y: 0.44, side: "r" },
    { k: "The heat", p: "Chilli mayo, folded in by hand — the burn builds slowly and fades clean, never bitter.", x: 0.313, y: 0.56, side: "l" },
    { k: "The scallion", p: "Scallion cut on the bias, the sharp green note that keeps the richness honest.", x: 0.687, y: 0.58, side: "r" },
    { k: "The roll", p: "Rolled tight in nori, cut in one motion — six even pieces, no ragged edges.", x: 0.527, y: 0.36, side: "l" },
    ],
  },
  {
    id: "tempura-ebi", world: "golden", name: "Tempura Ebi", tag: "The Icon", price: 420000,
    img: "tempura-ebi.webp", full: "tempura-ebi.webp", blend: "tempura-ebi-blend.webp",
    alt: "Two golden tempura shrimp on a small black ceramic plate against a rich golden background", fullAlt: "Tempura Ebi in full view: two golden crispy tempura shrimp with grated daikon and tentsuyu sauce",
    desc: "Two tempura shrimp, fried in ice-cold batter for ninety seconds — shattering crisp outside, sweet and steaming inside, with tentsuyu for dipping.",
    specs: [["Shrimp", "Black tiger prawn"], ["Batter", "Ice-cold, feather-light"], ["Fry", "90 seconds, 180°C"], ["Served", "2 pieces, tentsuyu"]],
    notes: [
    { k: "The batter", p: "Ice-cold batter, mixed for ten seconds and no more — lumps are the point; they fry into lace.", x: 0.5, y: 0.44, side: "r" },
    { k: "The shrimp", p: "Black tiger prawn, scored so it fries straight — sweet flesh under a shell of crisp.", x: 0.287, y: 0.56, side: "l" },
    { k: "The tentsuyu", p: "Tentsuyu, dashi and soy, served warm — one dip, never a soak, or the crisp is gone.", x: 0.713, y: 0.6, side: "r" },
    { k: "The daikon", p: "Grated daikon with a drop of ginger — the cool counterpoint to hot oil.", x: 0.607, y: 0.38, side: "l" },
    ],
  },
  {
    id: "tempura-moriawase", world: "golden", name: "Tempura Moriawase", tag: "Assorted", price: 520000,
    img: "tempura-moriawase.webp", full: "tempura-moriawase.webp", blend: "tempura-moriawase-blend.webp",
    alt: "An assorted tempura platter on a small black ceramic plate against a rich golden background", fullAlt: "Tempura Moriawase in full view: shrimp, sweet potato, shiitake and shiso leaf in golden crispy batter",
    desc: "An assorted tempura platter — shrimp, sweet potato, shiitake and shiso leaf, each fried at its own second and laid out in the order it should be eaten.",
    specs: [["Includes", "Shrimp · sweet potato · shiitake"], ["Batter", "Ice-cold, feather-light"], ["Fry", "To order, in sequence"], ["Served", "4 pieces, tentsuyu"]],
    notes: [
    { k: "The shrimp", p: "Fried first and eaten first — the crispest piece, gone while it still crackles.", x: 0.473, y: 0.44, side: "r" },
    { k: "The sweet potato", p: "Sweet potato, sliced thin — fried until its edges caramelise and its centre turns to silk.", x: 0.287, y: 0.56, side: "l" },
    { k: "The shiitake", p: "Shiitake, scored in a cross — the batter finds the cuts and fries into a star.", x: 0.713, y: 0.58, side: "r" },
    { k: "The shiso leaf", p: "Shiso leaf, fried for ten seconds only — green, crisp and gone in one bite.", x: 0.58, y: 0.38, side: "l" },
    ],
  },
  {
    id: "golden-crunch-roll", world: "golden", name: "Golden Crunch Roll", tag: "Signature Roll", price: 390000,
    img: "golden-crunch-roll.webp", full: "golden-crunch-roll.webp", blend: "golden-crunch-roll-blend.webp",
    alt: "A golden crunch roll cut into six pieces on a small black ceramic plate against a rich golden background", fullAlt: "Golden Crunch Roll in full view: six pieces topped with crispy tempura flakes and golden tobiko",
    desc: "The golden crunch roll — six pieces crowned with tempura flakes and golden tobiko, so every bite starts with a crackle and ends with the sea.",
    specs: [["Roll", "Uramaki, 6 pieces"], ["Topping", "Tempura flakes, tobiko"], ["Inside", "Salmon, cucumber"], ["Finish", "Golden tobiko"]],
    notes: [
    { k: "The crunch", p: "Tempura flakes, fried separately and scattered at the last second — they must crackle, not soften.", x: 0.5, y: 0.44, side: "r" },
    { k: "The tobiko", p: "Golden tobiko, each egg a small pop of salt — the colour that named the roll.", x: 0.313, y: 0.56, side: "l" },
    { k: "The salmon", p: "Salmon inside, not outside — the roll saves its richness for the second bite.", x: 0.687, y: 0.58, side: "r" },
    { k: "The cucumber", p: "Cucumber cut to matchsticks — the cold, clean line through all that gold.", x: 0.527, y: 0.36, side: "l" },
    ],
  },
  {
    id: "unagi-don", world: "midnight", name: "Unagi Donburi", tag: "The Icon", price: 480000,
    img: "unagi-don.webp", full: "unagi-don.webp", blend: "unagi-don-blend.webp",
    alt: "A dark lacquered bowl of unagi donburi against a near-black midnight blue background", fullAlt: "Unagi Donburi in full view: glossy grilled eel glazed with tare sauce over steamed white rice",
    desc: "Unagi donburi — freshwater eel grilled over binchotan, glazed with tare until it shines, laid over steamed rice with sansho pepper. The darkest bowl in the verse, and the richest.",
    specs: [["Eel", "Freshwater unagi"], ["Glaze", "Tare, brushed twice"], ["Fire", "Binchotan charcoal"], ["Rice", "Steamed, sansho pepper"]],
    notes: [
    { k: "The eel", p: "Freshwater unagi, grilled over binchotan — smoky outside, custard-soft inside.", x: 0.5, y: 0.45, side: "r" },
    { k: "The tare", p: "Tare, reduced for hours and brushed on twice — sweet, dark and lacquered like the bowl itself.", x: 0.287, y: 0.56, side: "l" },
    { k: "The rice", p: "Steamed rice underneath, catching every drop of tare the eel gives up.", x: 0.713, y: 0.6, side: "r" },
    { k: "The sansho", p: "Sansho pepper, ground at the table — a citrus tingle that cuts the richness.", x: 0.58, y: 0.38, side: "l" },
    ],
  },
  {
    id: "hokkaido-uni", world: "midnight", name: "Hokkaido Uni", tag: "Rare", price: 680000,
    img: "hokkaido-uni.webp", full: "hokkaido-uni.webp", blend: "hokkaido-uni-blend.webp",
    alt: "Bright orange Hokkaido sea urchin over sushi rice in a small black bowl against a near-black midnight blue background", fullAlt: "Hokkaido Uni in full view: bright orange sea urchin over white sushi rice with a shiso leaf and gold leaf",
    desc: "Hokkaido uni — sea urchin so fresh it tastes of cold seawater and sweet cream, served over rice with a shiso leaf and a fleck of gold. The rarest piece in the verse.",
    specs: [["Uni", "Hokkaido, grade A"], ["Served", "Over sushi rice"], ["Garnish", "Shiso, gold leaf"], ["Season", "Winter, limited"]],
    notes: [
    { k: "The uni", p: "Grade A Hokkaido uni — tongues of orange that dissolve into sweet cream on the tongue.", x: 0.5, y: 0.45, side: "r" },
    { k: "The rice", p: "Rice kept barely warm, so the uni stays cold — the contrast is the whole point.", x: 0.287, y: 0.56, side: "l" },
    { k: "The shiso", p: "A shiso leaf underneath, its cool mint note arriving after the uni has melted.", x: 0.713, y: 0.58, side: "r" },
    { k: "The gold leaf", p: "A fleck of gold leaf — no flavour, only the signal that this piece is not everyday food.", x: 0.58, y: 0.38, side: "l" },
    ],
  },
  {
    id: "midnight-chirashi", world: "midnight", name: "Midnight Chirashi", tag: "The Bowl", price: 550000,
    img: "midnight-chirashi.webp", full: "midnight-chirashi.webp", blend: "midnight-chirashi-blend.webp",
    alt: "A dark lacquered chirashi bowl with assorted sashimi over sushi rice against a near-black midnight blue background", fullAlt: "Midnight Chirashi in full view: salmon, tuna, tamago, ikura and edible flowers over sushi rice",
    desc: "Midnight chirashi — a dark lacquered bowl of scattered sashimi: salmon, tuna, tamago and ikura over sushi rice, finished with edible flowers. The whole verse, in one bowl.",
    specs: [["Includes", "Salmon · tuna · tamago · ikura"], ["Rice", "Sushi rice, red vinegar"], ["Bowl", "Black lacquer"], ["Garnish", "Edible flowers"]],
    notes: [
    { k: "The salmon", p: "Cubes of salmon, cut the same morning — the orange that lights the dark bowl.", x: 0.473, y: 0.44, side: "r" },
    { k: "The tuna", p: "Akami tuna, cubed against the grain — the deep red anchor of the bowl.", x: 0.287, y: 0.56, side: "l" },
    { k: "The ikura", p: "Ikura, each egg bursting with cold seawater — small pops of salt through the rice.", x: 0.713, y: 0.6, side: "r" },
    { k: "The tamago", p: "Tamago, sweet rolled omelette — the golden, gentle piece that ties the bowl together.", x: 0.58, y: 0.38, side: "l" },
    ],
  },
  {
    id: "omakase", world: "tokyo", name: "Omakase · 18 Pieces", tag: "For Two", price: 1800000,
    img: "omakase.webp", full: "omakase.webp", blend: "omakase-blend.webp",
    alt: "An ornate omakase platter of sashimi, nigiri and dragon roll against a deep red background", fullAlt: "Omakase · 18 Pieces in full view: sashimi, nigiri, dragon roll and ikura on an ornate platter with edible flowers",
    desc: "The chef's omakase platter for two — sashimi, nigiri, dragon roll and ikura, garnished with edible flowers and microgreens. Eighteen pieces, one evening, no choices to make.",
    specs: [["Pieces", "18 pieces, for two"], ["Includes", "Sashimi · nigiri · dragon roll"], ["Garnish", "Edible flowers, microgreens"], ["Course", "Chef's selection"]],
    notes: [
    { k: "The sashimi", p: "Sashimi first, while the palate is still clean — salmon and tuna, cut thick and served cold.", x: 0.5, y: 0.42, side: "r" },
    { k: "The nigiri", p: "Nigiri in the middle, one piece at a time — the chef decides the order, and the order is the meal.", x: 0.287, y: 0.56, side: "l" },
    { k: "The dragon roll", p: "Dragon roll to finish the savoury course — avocado scales over eel, the platter's centrepiece.", x: 0.713, y: 0.6, side: "r" },
    { k: "The flowers", p: "Edible flowers and microgreens — not decoration, but the last fresh note of the evening.", x: 0.607, y: 0.36, side: "l" },
    ],
  },
  {
    id: "miyazaki-a5", world: "tokyo", name: "Miyazaki A5", tag: "Fire & Fat", price: 890000,
    img: "miyazaki-a5.webp", full: "miyazaki-a5.webp", blend: "miyazaki-a5-blend.webp",
    alt: "Seared Miyazaki A5 wagyu beef nigiri on a small black ceramic plate against a deep red background", fullAlt: "Miyazaki A5 in full view: two slices of torched marbled wagyu over white sushi rice",
    desc: "Miyazaki A5 wagyu nigiri — two slices of marbled beef, torched for three seconds over sushi rice, brushed with nikiri soy. Fire, fat and rice in one bite.",
    specs: [["Beef", "Miyazaki A5 wagyu"], ["Fire", "Torched, 3 seconds"], ["Rice", "Koshihikari, red vinegar"], ["Finish", "Nikiri soy"]],
    notes: [
    { k: "The wagyu", p: "Miyazaki A5 — marbling so fine the fat melts at the heat of the rice alone.", x: 0.473, y: 0.44, side: "r" },
    { k: "The torch", p: "Torched for three seconds — long enough to crisp the edges, never long enough to cook the centre.", x: 0.26, y: 0.56, side: "l" },
    { k: "The rice", p: "Rice underneath, catching the melted fat — the bite is beef and rice, never beef alone.", x: 0.713, y: 0.6, side: "r" },
    { k: "The nikiri", p: "Nikiri soy, one brushstroke — salt and smoke, nothing more.", x: 0.633, y: 0.38, side: "l" },
    ],
  },
  {
    id: "spider-maki", world: "tokyo", name: "Spider Maki", tag: "Crunch", price: 440000,
    img: "spider-maki.webp", full: "spider-maki.webp", blend: "spider-maki-blend.webp",
    alt: "A spider maki roll cut into six pieces on a small black ceramic plate against a deep red background", fullAlt: "Spider Maki in full view: six pieces of soft-shell crab, avocado and cucumber with tobiko and spicy mayo",
    desc: "Spider maki — crispy soft-shell crab, avocado and cucumber rolled and cut into six, finished with tobiko and a thread of spicy mayo. The crunch you hear before you taste.",
    specs: [["Crab", "Soft-shell, tempura-fried"], ["Inside", "Avocado, cucumber"], ["Roll", "Uramaki, 6 pieces"], ["Finish", "Tobiko, spicy mayo"]],
    notes: [
    { k: "The crab", p: "Soft-shell crab, fried whole in tempura batter — legs and all, eaten shell and flesh together.", x: 0.5, y: 0.44, side: "r" },
    { k: "The avocado", p: "Avocado inside, butter against crunch — the soft half of every bite.", x: 0.313, y: 0.56, side: "l" },
    { k: "The tobiko", p: "Tobiko on top, orange eggs that pop — salt and colour in one scatter.", x: 0.687, y: 0.58, side: "r" },
    { k: "The mayo", p: "Spicy mayo, drawn in one thin thread — heat as a line, not a sauce.", x: 0.527, y: 0.36, side: "l" },
    ],
  }
];

// dishBox: the signature (featured) dish as painted in each banner,
// measured from the banner photograph per world — the same per-banner
// measurement BAGVERSE uses for bagBox. It drives the EXPLORE / BACK
// flight endpoints, the tap zone and the caption anchor, so a loose box
// makes the photo fly from a huge vague area (and stutter on a phone).
export const WORLDS: World[] = [
  {
    id: "salmon", no: "01", nameA: "Salmon", nameB: "Freshness", full: "Salmon",
    tone: "Salmon orange", giant: "SALMON",
    hero: "hero-salmon.webp", banner: "banner-salmon.webp",
    bannerNat: [1920, 1280], dishBox: [0.56, 0.65, 0.98, 0.89],
    bannerAlt: "Chef in a dark uniform plating salmon nigiri on a black stone counter, a large plate of salmon nigiri on the right, vivid orange silk flowing behind", heroAlt: "Chef in a dark uniform holding a long yanagiba knife against a vivid salmon-orange silk backdrop",
    floatImg: "salmon-nigiri.webp", floatAlt: "Two pieces of salmon nigiri on a small black ceramic plate",
    eyebrow: "Nº 01 · Salmon — Winter 2026", tag: "Salmon orange — the colour of the first catch at dawn. Faroe Islands salmon, Koshihikari rice and a knife that has never hurried: three dishes, one colour, no shortcuts.",
    slogan: "Freshness in every bite.", desc: "Salmon orange — the colour of the first catch at dawn. Faroe Islands salmon, Koshihikari rice and a knife that has never hurried.",
    dot: "linear-gradient(135deg,#f2793f,#c2501a)", dishes: ["salmon-nigiri", "salmon-sashimi", "salmon-avocado-roll"],
  },
  {
    id: "crimson", no: "02", nameA: "Crimson", nameB: "Fire", full: "Crimson",
    tone: "Crimson red", giant: "CRIMSON",
    hero: "hero-crimson.webp", banner: "banner-crimson.webp",
    bannerNat: [1920, 1280], dishBox: [0.67, 0.62, 0.98, 0.85],
    bannerAlt: "Chef in a dark uniform slicing ruby-red tuna on a black stone counter, a large plate of tuna nigiri on the right, deep crimson silk flowing behind", heroAlt: "Chef in a dark uniform holding a long yanagiba knife against a deep crimson silk backdrop",
    floatImg: "tuna-nigiri.webp", floatAlt: "Two pieces of akami tuna nigiri on a small black ceramic plate",
    eyebrow: "Nº 02 · Crimson — Winter 2026", tag: "Crimson red — the colour of akami tuna at its deepest. Ruby flesh, sharp ponzu and a heat that arrives late and stays: three dishes, one colour, no mercy.",
    slogan: "Bold. Pure. Unforgettable.", desc: "Crimson red — the colour of akami tuna at its deepest. Ruby flesh, sharp ponzu and a heat that arrives late and stays.",
    dot: "linear-gradient(135deg,#c22333,#5d0a13)", dishes: ["tuna-nigiri", "hamachi-ponzu", "spicy-tuna-maki"],
  },
  {
    id: "golden", no: "03", nameA: "Golden", nameB: "Crunch", full: "Golden",
    tone: "Golden", giant: "GOLDEN",
    hero: "hero-golden.webp", banner: "banner-golden.webp",
    bannerNat: [1920, 1280], dishBox: [0.67, 0.44, 0.98, 0.80],
    bannerAlt: "Chef in a dark uniform lifting golden tempura shrimp from hot oil on a black stone counter, a large plate of tempura ebi on the right, rich golden silk flowing behind", heroAlt: "Chef in a dark uniform holding a long yanagiba knife against a rich golden silk backdrop",
    floatImg: "tempura-ebi.webp", floatAlt: "Two golden tempura shrimp on a small black ceramic plate",
    eyebrow: "Nº 03 · Golden — Winter 2026", tag: "Golden — the colour of tempura at the exact second it leaves the oil. Feather-light batter, shattering crisp, gone in one bite: three dishes, one colour, no waiting.",
    slogan: "The golden crunch.", desc: "Golden — the colour of tempura at the exact second it leaves the oil. Feather-light batter, shattering crisp, gone in one bite.",
    dot: "linear-gradient(135deg,#d4a017,#8a6410)", dishes: ["tempura-ebi", "tempura-moriawase", "golden-crunch-roll"],
  },
  {
    id: "midnight", no: "04", nameA: "Midnight", nameB: "Depth", full: "Midnight",
    tone: "Midnight black", giant: "MIDNIGHT",
    hero: "hero-midnight.webp", banner: "banner-midnight.webp",
    bannerNat: [1920, 1280], dishBox: [0.45, 0.54, 0.68, 0.82],
    bannerAlt: "Chef in a dark uniform presenting a dark lacquered bowl of unagi donburi on a black stone counter, the bowl on the right, near-black midnight blue silk flowing behind", heroAlt: "Chef in a dark uniform holding a long yanagiba knife against a near-black midnight blue silk backdrop",
    floatImg: "unagi-don.webp", floatAlt: "A dark lacquered bowl of unagi donburi",
    eyebrow: "Nº 04 · Midnight — Winter 2026", tag: "Midnight — the colour of the kitchen after the last guest leaves. Glossy unagi, briny uni and bowls built for the dark: three dishes, one colour, no light wasted.",
    slogan: "Darkness never tasted better.", desc: "Midnight — the colour of the kitchen after the last guest leaves. Glossy unagi, briny uni and bowls built for the dark.",
    dot: "linear-gradient(135deg,#3a3f5c,#0d0f1c)", dishes: ["unagi-don", "hokkaido-uni", "midnight-chirashi"],
  },
  {
    id: "tokyo", no: "05", nameA: "Tokyo", nameB: "Essence", full: "Tokyo",
    tone: "Tokyo deep red", giant: "TOKYO",
    hero: "hero-tokyo.webp", banner: "banner-tokyo.webp",
    bannerNat: [1920, 1280], dishBox: [0.52, 0.43, 0.98, 0.88],
    bannerAlt: "Chef in a dark uniform arranging an ornate omakase platter on a black stone counter, the platter on the right, deep red paper screens behind", heroAlt: "Chef in a dark uniform holding a long yanagiba knife against a deep red backdrop with Japanese paper screens",
    floatImg: "omakase.webp", floatAlt: "An ornate omakase platter of sashimi, nigiri and dragon roll",
    eyebrow: "Nº 05 · Tokyo — Winter 2026", tag: "Tokyo — the city the whole verse is named for. The chef's omakase: eighteen pieces, for two, and nothing to decide but how slowly to eat. Omakase · 18 pieces · for two.",
    slogan: "The essence of Japan.", desc: "Tokyo — the city the whole verse is named for. The chef's omakase: eighteen pieces, for two, and nothing to decide but how slowly to eat.",
    dot: "linear-gradient(135deg,#a31621,#4d0810)", dishes: ["omakase", "miyazaki-a5", "spider-maki"],
  }
];

export const SOON: SoonWorld[] = [
  { full: "Emerald", tone: "Emerald green", dot: "linear-gradient(135deg,#1e6b4f,#0b3527)" },
];

export function dishById(id: string): Dish | undefined {
  return DISHES.find((d) => d.id === id);
}

export function worldById(id: string): World | undefined {
  return WORLDS.find((w) => w.id === id);
}
