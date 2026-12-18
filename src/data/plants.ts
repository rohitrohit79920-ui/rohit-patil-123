import { MedicinalPlant } from '../types/plant';

export const HERO_HERBARIUM_IMAGE = '/src/assets/images/hero_botanical_herbarium_1797568852116.jpg';

export const MEDICINAL_PLANTS: MedicinalPlant[] = [
  {
    id: 'tulsi',
    commonName: 'Tulsi (Holy Basil)',
    scientificName: 'Ocimum tenuiflorum',
    family: 'Lamiaceae',
    category: 'Adaptogen & Respiratory',
    regionalNames: ['Tulsi (Hindi)', 'Tulasi (Sanskrit)', 'Thulasi (Tamil)', 'Krishna Tulsi'],
    description:
      'An aromatic, erect, much-branched perennial subshrub native to the Indian subcontinent and revered across traditional Ayurvedic botany for its fragrant volatile oils and distinct purple-tinted or green stems.',
    leafCharacteristics:
      'Simple, opposite, ovate to oblong leaves (2.5–5 cm) with serrate or dentate margins, soft pubescent hairs on both surfaces, and prominent glandular dots emitting a clove-like aroma.',
    flowerCharacteristics:
      'Small purplish or pale white bilabiate flowers arranged in whorls on elongated terminal raceme spikes.',
    habitat:
      'Tropical and subtropical regions across India, Southeast Asia, and cultivated widely in home courtyards and herbal gardens.',
    medicinalParts: ['Leaves', 'Seeds', 'Whole Plant'],
    traditionalUses: [
      'Traditionally prepared as herbal decoctions for seasonal respiratory discomfort and cough relief',
      'Used in Ayurvedic rasayana formulations as a daily adaptogenic tonic for stress resilience',
      'Applied topically in folk remedies for minor insect bites and skin irritation',
    ],
    phytochemicals: ['Eugenol', 'Ursolic acid', 'Rosmarinic acid', 'Apigenin', 'Luteolin', 'Beta-caryophyllene'],
    scientificEvidence:
      'Preclinical and small-scale human clinical trials suggest modest adaptogenic, antioxidant, antimicrobial, and blood-glucose-modulating properties, primarily linked to eugenol and rosmarinic acid. Larger standardized clinical trials remain ongoing.',
    traditionalPreparation:
      'Historically prepared as a warm aqueous infusion (herbal tea), decoction (kwatha) with ginger and black pepper, or fresh leaf juice in traditional practice.',
    safetyWarnings:
      'May mildly lower blood glucose or slow blood clotting; individuals using anticoagulants, antidiabetic medications, or who are pregnant should consult a physician prior to concentrated extract use.',
    toxicity: 'Low toxicity in culinary or traditional tea quantities; concentrated essential oil should not be ingested.',
    conservationStatus: 'Least Concern · Widely cultivated',
    imageUrl: '/src/assets/images/plant_tulsi_1797568851605.jpg',
    svgVariant: 'tulsi',
    relatedIds: ['giloy', 'ashwagandha', 'turmeric'],
  },
  {
    id: 'neem',
    commonName: 'Neem',
    scientificName: 'Azadirachta indica',
    family: 'Meliaceae',
    category: 'Antimicrobial & Dermatological',
    regionalNames: ['Neem (Hindi)', 'Nimba (Sanskrit)', 'Veppam (Tamil)', 'Indian Lilac'],
    description:
      'A fast-growing evergreen tree reaching 15–20 meters, prized in traditional South Asian ethnobotany for its bitter limonoid compounds and broad-spectrum antimicrobial botanical profile.',
    leafCharacteristics:
      'Imparipinnate compound leaves (20–40 cm long) bearing 9–15 asymmetric, falcate (sickle-shaped), coarsely serrated glossy green leaflets.',
    flowerCharacteristics:
      'Small, fragrant, star-shaped white flowers borne in drooping axillary panicles during spring.',
    habitat:
      'Native to the Indian subcontinent and dry arid zones of Myanmar; thrives in tropical and semi-arid climates with deep, well-drained soils.',
    medicinalParts: ['Leaves', 'Bark', 'Seeds', 'Twig'],
    traditionalUses: [
      'Traditionally used in topical washes and pastes for skin blemishes and fungal irritation',
      'Young twigs historically chewed as natural oral hygiene brushes',
      'Bark and leaf decoctions used in traditional bitters for occasional digestive upset',
    ],
    phytochemicals: ['Azadirachtin', 'Nimbin', 'Nimbidin', 'Gedunin', 'Quercetin', 'Salannin'],
    scientificEvidence:
      'In vitro and animal studies demonstrate notable antibacterial, antifungal, and insect-repellent effects of neem limonoids (especially azadirachtin and nimbidin). Oral systemic clinical evidence in humans remains limited and requires caution.',
    traditionalPreparation:
      'Historically used externally as crushed leaf poultices, cold-pressed seed oil (never confused with culinary oils), or diluted bark decoctions.',
    safetyWarnings:
      'Internal ingestion of neem seed oil is contraindicated, especially in infants, children, and during pregnancy due to documented hepatotoxicity and neurotoxicity risks from concentrated oil.',
    toxicity: 'Neem seed oil is toxic if ingested orally (especially in children); topical leaf preparations are generally better tolerated.',
    conservationStatus: 'Least Concern · Abundant',
    imageUrl: '/src/assets/images/plant_neem_1797568851872.jpg',
    svgVariant: 'neem',
    relatedIds: ['turmeric', 'aloe-vera', 'tulsi'],
  },
  {
    id: 'ashwagandha',
    commonName: 'Ashwagandha',
    scientificName: 'Withania somnifera',
    family: 'Solanaceae',
    category: 'Adaptogen & Nootropic',
    regionalNames: ['Ashwagandha (Hindi/Sanskrit)', 'Amukkara (Tamil)', 'Indian Winter Cherry'],
    description:
      'A woody, branching perennial shrub of the nightshade family characterized by velvety tomentose foliage and papery orange-red inflated fruiting calyces.',
    leafCharacteristics:
      'Simple, alternate or sub-opposite, broadly ovate to elliptic leaves (5–10 cm) covered in fine silvery-grey stellate hairs with entire margins.',
    flowerCharacteristics:
      'Inconspicuous, small greenish-yellow bell-shaped flowers clustered in leaf axils, maturing into red berries enclosed within papery lantern-like calyces.',
    habitat:
      'Drier regions of India, the Middle East, and parts of North Africa; cultivated commercially in Madhya Pradesh and Rajasthan.',
    medicinalParts: ['Roots', 'Leaves'],
    traditionalUses: [
      'Prized in Ayurveda as a Balya (strength-promoting) and Medhya tonic for fatigue and stress',
      'Traditionally administered to support restful sleep and physical recovery',
      'External root pastes applied historically to localized joint discomfort',
    ],
    phytochemicals: ['Withaferin A', 'Withanolide D', 'Withanosides', 'Sitoindosides', 'Anaferine'],
    scientificEvidence:
      'Multiple randomized controlled trials support standardized root extracts for modest reductions in perceived stress, cortisol levels, and sleep latency. Rare cases of idiosyncratic liver injury and thyroid stimulation have been documented.',
    traditionalPreparation:
      'Root powder (churna) traditionally simmered in warm milk or ghee, or prepared as standardized hydroalcoholic extracts in research settings.',
    safetyWarnings:
      'Avoid during pregnancy; use caution with thyroid disorders, autoimmune conditions, liver disease, or sedative/immunosuppressant medications. Consult a physician before use.',
    toxicity: 'Roots have low acute toxicity in standardized preparations; raw berries and above-ground nightshade parts contain higher alkaloid levels and should not be eaten.',
    conservationStatus: 'Least Concern · Widely cultivated',
    imageUrl: '/src/assets/images/plant_ashwagandha_1797568850129.jpg',
    svgVariant: 'ashwagandha',
    relatedIds: ['brahmi', 'tulsi', 'giloy'],
  },
  {
    id: 'turmeric',
    commonName: 'Turmeric',
    scientificName: 'Curcuma longa',
    family: 'Zingiberaceae',
    category: 'Anti-inflammatory & Digestive',
    regionalNames: ['Haldi (Hindi)', 'Haridra (Sanskrit)', 'Manjal (Tamil)'],
    description:
      'A rhizomatous herbaceous perennial of the ginger family cultivated extensively for its bright golden-orange underground stems rich in polyphenolic curcuminoids.',
    leafCharacteristics:
      'Large, broad-lanceolate, oblong emerald-green leaves (up to 1 m) arranged in two ranks with prominent parallel-pinnate venation emerging from a pseudostem.',
    flowerCharacteristics:
      'Dense cylindrical terminal spikes bearing pale yellow flowers subtended by overlapping greenish-white and pink-tipped bracts.',
    habitat:
      'Native to tropical South Asia; thrives in warm, humid climates with fertile loamy soils and monsoon rainfall.',
    medicinalParts: ['Rhizome'],
    traditionalUses: [
      'Used daily across South Asian culinary and Ayurvedic traditions for digestive comfort',
      'Applied traditionally as a topical paste for minor scrapes and skin radiance',
      'Simmered with warm milk for seasonal throat soothing',
    ],
    phytochemicals: ['Curcumin', 'Demethoxycurcumin', 'Bisdemethoxycurcumin', 'Turmerone', 'Zingiberene'],
    scientificEvidence:
      'Extensive preclinical and clinical studies investigate curcuminoids for anti-inflammatory (NF-kB / COX pathway modulation) and antioxidant activity, though native curcumin exhibits low oral bioavailability without formulation enhancers.',
    traditionalPreparation:
      'Fresh or dried powdered rhizome incorporated in cooking, warm infusions, or topical herbal pastes.',
    safetyWarnings:
      'High-dose supplemental extracts may interact with blood thinners, increase gallbladder contractions in gallstone disease, or contribute to gastrointestinal upset.',
    toxicity: 'Safe at culinary levels; concentrated extracts require medical supervision in patients with bile duct obstruction or bleeding disorders.',
    conservationStatus: 'Data Deficient (wild) · Globally cultivated',
    imageUrl: '/src/assets/images/plant_turmeric_1797568852298.jpg',
    svgVariant: 'turmeric',
    relatedIds: ['neem', 'amla', 'tulsi'],
  },
  {
    id: 'amla',
    commonName: 'Amla (Indian Gooseberry)',
    scientificName: 'Phyllanthus emblica',
    family: 'Phyllanthaceae',
    category: 'Antioxidant & Immunomodulator',
    regionalNames: ['Amla (Hindi)', 'Amalaki (Sanskrit)', 'Nellikai (Tamil)'],
    description:
      'A small-to-medium deciduous tree with feathery foliage and translucent, six-ribbed pale-green drupes, forming a cornerstone ingredient of classical Triphala and Chyawanprash formulations.',
    leafCharacteristics:
      'Tiny, feathery, oblong leaflets arranged neatly along slender branchlets, superficially resembling compound pinnate leaves.',
    flowerCharacteristics:
      'Minute greenish-yellow unisexual flowers borne in compact axillary clusters along bare or leafy twigs.',
    habitat:
      'Native across tropical and subtropical India, Southeast Asia, and southern China; grows in mixed deciduous forests and orchards.',
    medicinalParts: ['Fruits', 'Seeds', 'Bark'],
    traditionalUses: [
      'Valued in Ayurveda as a cooling rasayana supporting digestion and vitality',
      'Core ingredient in Triphala for gentle bowel regularity',
      'Fruit infusions traditionally used in hair oils and scalp preparations',
    ],
    phytochemicals: ['Ascorbic acid (Vitamin C)', 'Emblicanin A & B', 'Ellagic acid', 'Gallic acid', 'Chebulagic acid'],
    scientificEvidence:
      'Clinical and biochemical studies confirm exceptionally high polyphenol and tannin antioxidant capacity, with preliminary clinical evidence suggesting lipid-profile and glycemic support.',
    traditionalPreparation:
      'Fresh fruit pulp, sun-dried fruit powder, aqueous preserves, or combined with Terminalia species in Triphala.',
    safetyWarnings:
      'May potentiate hypoglycemic or antiplatelet agents in concentrated extract form; high acidity may irritate sensitive stomachs when taken raw on an empty stomach.',
    toxicity: 'Non-toxic edible fruit; safe as a food when consumed in normal dietary portions.',
    conservationStatus: 'Least Concern',
    imageUrl: '/src/assets/images/plant_amla_1797568852927.jpg',
    svgVariant: 'amla',
    relatedIds: ['giloy', 'turmeric', 'moringa'],
  },
  {
    id: 'aloe-vera',
    commonName: 'Aloe Vera',
    scientificName: 'Aloe vera',
    family: 'Asphodelaceae',
    category: 'Dermatological & Digestive',
    regionalNames: ['Ghritkumari (Hindi)', 'Kumari (Sanskrit)', 'Kattrazhai (Tamil)'],
    description:
      'A stemless, succulent perennial growing in dense rosettes of thick, fleshy, lance-shaped leaves holding clear mucilaginous inner gel.',
    leafCharacteristics:
      'Thick, succulent, grey-green upright leaves (30–50 cm) arranged in a basal rosette, bearing pale triangular marginal teeth and inner translucent parenchyma gel.',
    flowerCharacteristics:
      'Tall unbranched flower spike (up to 90 cm) bearing pendulous tubular yellow flowers.',
    habitat:
      'Originating in the Arabian Peninsula; naturalized and cultivated in arid, semi-arid, and indoor pots worldwide.',
    medicinalParts: ['Leaf Gel', 'Leaf Latex'],
    traditionalUses: [
      'Clear inner leaf gel applied topically for minor burns, sunburn, and skin hydration',
      'Traditionally processed into cooling herbal tonics after carefully removing bitter yellow latex',
    ],
    phytochemicals: ['Acemannan', 'Aloin (in outer rind latex)', 'Aloe-emodin', 'Polysaccharides', 'Salicylic acid'],
    scientificEvidence:
      'Clinical trials support topical Aloe vera gel for accelerating healing of mild first- and second-degree burns and soothing psoriasis plaques. Oral aloe latex contains anthraquinones with strong laxative and safety concerns.',
    traditionalPreparation:
      'Freshly filleted inner translucent gel used externally; yellow aloin-rich sap beneath the rind is traditionally separated and discarded.',
    safetyWarnings:
      'Whole-leaf or non-decolorized aloe latex ingested orally can cause severe abdominal cramping, electrolyte loss, and kidney irritation; avoid oral aloe latex during pregnancy.',
    toxicity: 'Topical inner gel is generally safe; outer-rind yellow latex (aloin) is a harsh stimulant laxative with toxicity risk if misused orally.',
    conservationStatus: 'Cultivated globally · Not evaluated in wild',
    svgVariant: 'aloe',
    relatedIds: ['neem', 'turmeric', 'hibiscus'],
  },
  {
    id: 'brahmi',
    commonName: 'Brahmi (Water Hyssop)',
    scientificName: 'Bacopa monnieri',
    family: 'Plantaginaceae',
    category: 'Nootropic & Nervous System',
    regionalNames: ['Brahmi (Hindi/Sanskrit)', 'Neerbrahmi (Tamil)', 'Jalnim'],
    description:
      'A creeping, non-aromatic marsh herb native to wetlands across India, celebrated in classical Medhya Rasayana texts for cognitive clarity and memory support.',
    leafCharacteristics:
      'Small, succulent, oblong-obovate, opposite sessile leaves (1–2 cm) with smooth margins arranged along prostrate rooting stems.',
    flowerCharacteristics:
      'Small solitary axillary flowers with 4–5 white to pale-violet petals borne on slender pedicels.',
    habitat:
      'Wetlands, marshy banks, paddy margins, and shallow freshwater streams across India, Nepal, and tropical Asia.',
    medicinalParts: ['Whole Plant', 'Leaves'],
    traditionalUses: [
      'Traditionally classified as a Medhya herb to support focus, memory, and calm mental state',
      'Used in traditional medicated oils (Brahmi Taila) massaged onto the scalp',
    ],
    phytochemicals: ['Bacoside A', 'Bacoside B', 'Brahmine', 'Herpestine', 'Luteolin'],
    scientificEvidence:
      'Several randomized human trials using standardized Bacopa extracts over 8–12 weeks report modest improvements in information processing speed and memory consolidation.',
    traditionalPreparation:
      'Historically prepared as clarified butter infusions (Brahmi Ghrita), fresh herb juice, or dried whole-herb powder.',
    safetyWarnings:
      'May cause mild gastrointestinal upset or nausea; use caution with cholinergic drugs, thyroid hormones, or sedatives. Note: Brahmi can bioaccumulate heavy metals if harvested from polluted waterways.',
    toxicity: 'Low intrinsic toxicity when sourced from clean water; wild-harvested wetland specimens carry environmental contaminant risks.',
    conservationStatus: 'Least Concern',
    svgVariant: 'brahmi',
    relatedIds: ['ashwagandha', 'tulsi', 'giloy'],
  },
  {
    id: 'giloy',
    commonName: 'Giloy (Guduchi)',
    scientificName: 'Tinospora cordifolia',
    family: 'Menispermaceae',
    category: 'Immunomodulator & Antipyretic',
    regionalNames: ['Giloy (Hindi)', 'Guduchi / Amrita (Sanskrit)', 'Seendhil Kodi (Tamil)'],
    description:
      'A large, deciduous climbing shrub with papery corky bark and heart-shaped leaves, widely studied in Indian ethnobotany for immune modulation.',
    leafCharacteristics:
      'Alternate, broadly ovate-cordate (heart-shaped) glabrous leaves (6–15 cm) with long petioles and palmate 5–7 nerved venation.',
    flowerCharacteristics:
      'Small greenish-yellow dioecious flowers emerging on leafless stems in slender racemes.',
    habitat:
      'Tropical dry forests and scrublands across India, Myanmar, and Sri Lanka, often climbing onto Neem or Mango trees.',
    medicinalParts: ['Stem', 'Leaves', 'Roots'],
    traditionalUses: [
      'Stem decoctions traditionally used in Ayurveda for seasonal fever comfort and recovery',
      'Valued as Amrita ("root of immortality") for general immune vitality',
    ],
    phytochemicals: ['Tinosporaside', 'Berberine', 'Cordifolioside A', 'Magnoflorine', 'Clerodane furano diterpenes'],
    scientificEvidence:
      'Preclinical studies show macrophage activation and immunomodulatory signaling. However, clinical safety reviews have highlighted rare cases of herb-induced liver injury in concentrated commercial preparations, requiring careful species authentication.',
    traditionalPreparation:
      'Fresh or dried mature stem crushed and decocted in water (Guduchi Kwatha), or extracted into starchy Giloy Satva.',
    safetyWarnings:
      'Correct botanical authentication is critical because related Tinospora species (e.g., T. crispa) carry higher hepatotoxicity risks. Avoid self-medication if you have autoimmune disorders or liver conditions.',
    toxicity: 'Stem preparations require strict species verification and medical supervision; rare hepatotoxicity linked to unstandardized or misidentified extracts.',
    conservationStatus: 'Least Concern · Locally overharvested in some regions',
    svgVariant: 'giloy',
    relatedIds: ['tulsi', 'amla', 'ashwagandha'],
  },
  {
    id: 'hibiscus',
    commonName: 'Hibiscus (Shoe Flower)',
    scientificName: 'Hibiscus rosa-sinensis',
    family: 'Malvaceae',
    category: 'Cardiovascular & Hair Care',
    regionalNames: ['Gudhal (Hindi)', 'Japa Pushpa (Sanskrit)', 'Semparuthi (Tamil)'],
    description:
      'An ornamental evergreen shrub bearing large, showy trumpet-shaped crimson or coral blossoms with a prominent central staminal column.',
    leafCharacteristics:
      'Alternate, glossy dark-green ovate leaves (5–12 cm) with coarsely toothed margins toward the apex and acute tips.',
    flowerCharacteristics:
      'Large solitary five-petaled flowers (8–15 cm across) featuring an elongated fused staminal tube topped with golden anthers.',
    habitat:
      'Native to tropical East Asia; cultivated extensively across Indian gardens and tropical landscapes worldwide.',
    medicinalParts: ['Flowers', 'Leaves'],
    traditionalUses: [
      'Petals and leaves crushed into mucilaginous rinses for traditional hair and scalp conditioning',
      'Mild floral infusions prepared historically as cooling herbal beverages',
    ],
    phytochemicals: ['Anthocyanins (Cyanidin-3-sophoroside)', 'Quercetin', 'Kaempferol', 'Mucilage polysaccharides', 'Hibiscetin'],
    scientificEvidence:
      'Note: Clinical blood-pressure-lowering evidence is strongest for Roselle (Hibiscus sabdariffa), whereas Hibiscus rosa-sinensis shows promising antioxidant and hair-follicle findings primarily in preclinical models.',
    traditionalPreparation:
      'Fresh petals steeped in warm water as an infusion or infused into coconut/sesame oil for external hair application.',
    safetyWarnings:
      'Distinguish H. rosa-sinensis from H. sabdariffa; concentrated extracts may mildly influence blood pressure or estrogenic pathways—consult a clinician during pregnancy.',
    toxicity: 'Generally non-toxic; widely used externally and in mild culinary floral infusions.',
    conservationStatus: 'Cultivated worldwide · Extinct in wild origin uncertain',
    svgVariant: 'hibiscus',
    relatedIds: ['amla', 'aloe-vera', 'neem'],
  },
  {
    id: 'moringa',
    commonName: 'Moringa (Drumstick Tree)',
    scientificName: 'Moringa oleifera',
    family: 'Moringaceae',
    category: 'Nutrient-Dense & Metabolic',
    regionalNames: ['Sahjan (Hindi)', 'Shigru (Sanskrit)', 'Murungai (Tamil)'],
    description:
      'A fast-growing, drought-tolerant tree bearing tripinnate feathery leaves and long pendulous triangular seed pods rich in micronutrients and isothiocyanates.',
    leafCharacteristics:
      'Large tripinnate compound leaves (30–60 cm) composed of numerous small, rounded-elliptic, bright green leaflets arranged oppositely.',
    flowerCharacteristics:
      'Fragrant creamy-white zygomorphic flowers with five unequal petals clustered in drooping panicles.',
    habitat:
      'Native to the foothills of the northwestern Himalayas; cultivated extensively throughout South Asia, Africa, and tropical zones.',
    medicinalParts: ['Leaves', 'Pods', 'Seeds', 'Roots (caution)'],
    traditionalUses: [
      'Leaves and immature pods consumed as nutrient-rich vegetables to support stamina and lactation traditions',
      'Traditional poultices of leaves used for minor localized swelling',
    ],
    phytochemicals: ['Moringin (Isothiocyanate)', 'Quercetin', 'Chlorogenic acid', 'Beta-carotene', 'Kaempferol'],
    scientificEvidence:
      'Human and animal research confirms exceptional micronutrient density (vitamins A, C, calcium, iron, protein) in leaves, with emerging clinical evidence for modest post-prandial blood glucose moderation.',
    traditionalPreparation:
      'Fresh leaves lightly cooked as greens or dried into shade-cured leaf powder; young pods simmered in curries.',
    safetyWarnings:
      'Do NOT consume Moringa root or root bark—it contains spirochin, a toxic alkaloid with neurotoxic and uterine-stimulant effects. Stick to culinary leaves and pods.',
    toxicity: 'Leaves and pods are safe nutritious foods; root and root bark are toxic and should never be ingested.',
    conservationStatus: 'Least Concern · Widely cultivated',
    svgVariant: 'moringa',
    relatedIds: ['amla', 'turmeric', 'tulsi'],
  },
];
