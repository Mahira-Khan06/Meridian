import { turtle } from "./turtle.ts";
export type Subject = {
  id: number;
  photo?: string;
  name: string;
  latin: string;
  zone: string;
  depth: number;
  hook: string;
  pins: [number, number, string, string][];
  sources: string[][];
  chapters: string[][];
};
const noaa = "https://www.fisheries.noaa.gov/species/",
  wiki = "https://en.wikipedia.org/wiki/",
  mba = "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/";
const subjects: Subject[] = [];
function add(
  id: number,
  name: string,
  latin: string,
  zone: string,
  depth: number,
  hook: string,
  pins: Subject["pins"],
  sources: string[][],
  chapters?: string[][],
) {
  subjects.push({
    id,
    name,
    latin,
    zone,
    depth,
    hook,
    pins,
    sources,
    chapters: chapters || pins.map(([, , heading, text]) => [heading, text]),
  });
}
add(
  0,
  "Green sea turtle",
  "Chelonia mydas",
  "Sunlight zone",
  12,
  "Why is it called a green turtle when its shell is brown? Look beneath the surface.",
  [
    [
      41,
      35,
      "Serrated beak",
      "A saw-like edge cuts through seagrass. A turtle has no teeth.",
    ],
    [
      66,
      33,
      "Carapace",
      "The shell protects a living skeleton. Greenish fat underneath gives this turtle its name.",
    ],
    [
      74,
      58,
      "Front flipper",
      "A wing-like stroke propels the turtle. The smaller rear flippers help steer.",
    ],
    [
      51,
      40,
      "Neck",
      "Sea turtles cannot retract their heads completely into their shells.",
    ],
    [
      85,
      46,
      "Rear flipper",
      "Used for steering at sea and for scooping an egg chamber on land.",
    ],
  ],
  [
    ["NOAA · Green turtle", noaa + "green-turtle"],
    [
      "Sea Turtle Conservancy · Biology guide",
      "https://conserveturtles.org/Secure/certificates/SeaTurtleConservationGuide.pdf",
    ],
    [
      "NOAA · Turtle facts",
      "https://www.fisheries.noaa.gov/feature-story/10-tremendous-turtle-facts",
    ],
    [
      "NOAA · Incubation temperature",
      "https://oceanservice.noaa.gov/facts/temperature-dependent.html",
    ],
    [
      "Current Biology · Magnetic cues and homing",
      "https://pubmed.ncbi.nlm.nih.gov/17240337/",
    ],
  ],
  turtle,
);
add(
  1,
  "Jellyfish",
  "Medusozoa",
  "Twilight zone",
  300,
  "How do you swim without fins? Trace a pulse from the bell to the water below.",
  [
    [
      58,
      20,
      "Bell",
      "A contraction squeezes out water. The animal moves in the opposite direction, then the bell relaxes and refills.",
    ],
    [
      64,
      50,
      "Oral arms",
      "Frilly ribbons near the mouth help move captured prey closer for digestion.",
    ],
    [
      80,
      45,
      "Tentacles",
      "Contact can trigger microscopic stinging capsules. The trailing tentacles let a jellyfish encounter prey beyond its bell.",
    ],
  ],
  [
    [
      "Smithsonian Ocean · Jellies",
      "https://ocean.si.edu/ocean-life/invertebrates/jellyfish-and-comb-jellies",
    ],
  ],
);
add(
  2,
  "Black seadevil",
  "Melanocetus johnsonii",
  "Midnight zone",
  1200,
  "When sunlight disappears, a single point of light can bring dinner within reach.",
  [
    [
      32,
      25,
      "Living lantern",
      "Light-producing bacteria live in the lure of this female anglerfish. Curious prey can approach within striking distance.",
    ],
    [
      42,
      52,
      "Teeth",
      "Long, pointed teeth help prevent slippery prey from escaping after the jaws close.",
    ],
    [
      55,
      70,
      "Stomach",
      "A stomach that expands makes an unexpectedly large meal possible. In deep water, the next opportunity may be far away.",
    ],
  ],
  [
    ["Monterey Bay Aquarium · Anglerfish", mba + "black-seadevil-anglerfish"],
    [
      "MBARI · Footage",
      "https://www.mbari.org/news/amazing-black-sea-devil-anglerfish-observed-in-monterey-bay/",
    ],
  ],
);
add(
  5,
  "Giant manta ray",
  "Mobula birostris",
  "Open ocean",
  18,
  "A giant swimmer built to catch some of the smallest animals in the sea.",
  [
    [
      44,
      44,
      "Feeding funnels",
      "Paired lobes beside the mouth help channel water and plankton inward. A filtering apparatus separates food from water.",
    ],
    [
      83,
      24,
      "Pectoral fins",
      "Broad fins sweep up and down. Watch how their span dwarfs the short distance between mouth and gills.",
    ],
  ],
  [["NOAA · Giant manta ray", noaa + "giant-manta-ray"]],
);
add(
  6,
  "Whale shark",
  "Rhincodon typus",
  "Open ocean",
  24,
  "A shark as long as a bus can live on tiny drifting prey.",
  [
    [
      29,
      54,
      "Mouth",
      "The mouth faces forward. Water carrying tiny animals enters it, passes through filtering structures and leaves via the gill openings.",
    ],
    [
      62,
      31,
      "Spot pattern",
      "Individuals have distinctive markings. Matching photos from different encounters helps researchers follow the same shark through time.",
    ],
  ],
  [["Whale shark · References", wiki + "Whale_shark"]],
);
add(
  7,
  "Common octopus",
  "Octopus vulgaris",
  "Rocky reef",
  16,
  "Eight arms explore cracks in the reef while the body changes colour.",
  [
    [
      43,
      65,
      "Suckers",
      "Suckers both grip surfaces and sense chemicals. An arm can investigate potential prey hidden inside a crevice.",
    ],
    [
      75,
      24,
      "Mantle",
      "Muscle contractions drive water through a funnel for jet propulsion. Pigment cells in the skin help the animal change appearance.",
    ],
  ],
  [["Common octopus · References", wiki + "Common_octopus"]],
);
add(
  8,
  "Seahorse",
  "Hippocampus",
  "Seagrass meadow",
  5,
  "An upright fish can anchor itself to a single stem as the current passes.",
  [
    [
      55,
      29,
      "Snout",
      "A sudden expansion of the mouth draws tiny prey in through the tube-like snout.",
    ],
    [
      73,
      76,
      "Gripping tail",
      "The tail can curl around vegetation. In this group the male incubates developing young in a brood pouch.",
    ],
  ],
  [["Seahorse · References", wiki + "Seahorse"]],
);
add(
  9,
  "Bottlenose dolphin",
  "Tursiops truncatus",
  "Coastal waters",
  8,
  "Clicks travel out through dark water. Returning echoes reveal what lies ahead.",
  [
    [
      43,
      45,
      "Melon",
      "Fatty tissue in the forehead helps focus outgoing clicks. Echo timing carries information about distance.",
    ],
    [
      78,
      22,
      "Dorsal fin",
      "The fin helps stabilize a swimming dolphin. Distinctive nicks in the trailing edge can help identify individuals.",
    ],
  ],
  [["NOAA · Common bottlenose dolphin", noaa + "common-bottlenose-dolphin"]],
);
add(
  10,
  "Clownfish",
  "Amphiprioninae",
  "Coral reef",
  6,
  "Shelter for one fish would be a dangerous trap for many others.",
  [
    [
      51,
      45,
      "Protective mucus",
      "A specialized coating helps a clownfish live among the stinging tentacles of a compatible anemone.",
    ],
    [
      76,
      71,
      "Host anemone",
      "The anemone shelters the fish from predators. Nutrients from the fish can benefit its host. This relationship is an example of mutualism.",
    ],
  ],
  [["Monterey Bay Aquarium · Clownfish", mba + "clownfish"]],
);
add(
  11,
  "Humpback whale",
  "Megaptera novaeangliae",
  "Open ocean",
  35,
  "Some humpbacks build a temporary fishing net out of bubbles.",
  [
    [
      41,
      45,
      "Throat pleats",
      "Expandable grooves let the mouth take in a huge volume of water and prey. Baleen traps food as water is expelled.",
    ],
    [
      73,
      74,
      "Flipper",
      "Long pectoral fins help the animal turn. Some whales blow bubbles that concentrate schooling fish before a feeding lunge.",
    ],
  ],
  [["NOAA · Humpback whale", noaa + "humpback-whale"]],
);
add(
  12,
  "Giant kelp",
  "Macrocystis pyrifera",
  "Kelp forest",
  14,
  "A forest without trees rises from a rocky seabed toward the light.",
  [
    [
      62,
      27,
      "Blades",
      "Broad blades capture light for photosynthesis. This organism is a brown alga. Its holdfast grips rock, while nutrients are taken up from surrounding water.",
    ],
    [
      75,
      55,
      "Gas bladders",
      "Small floats support the blades near sunlight. A dense canopy offers shelter to fish below.",
    ],
  ],
  [["Giant kelp · References", wiki + "Macrocystis_pyrifera"]],
);
const extras: [
  number,
  string,
  string,
  string,
  number,
  string,
  string,
  string,
  string,
  string,
  string,
][] = [
  [
    20,
    "Sea cucumber",
    "Holothuroidea",
    "Abyssal plain",
    4300,
    "What happens to a meal that falls four kilometres through seawater?",
    "Feeding tentacles",
    "Abyssal sea cucumbers gather sediment containing organic remains. Feeding tentacles transfer material to the mouth, where digestion extracts some of the energy that began in surface waters.",
    "Seafloor trails",
    "Moving across mud redistributes particles. A trail records where an animal has passed, even when it has already left the camera’s view.",
    "https://www.mbari.org/animal/crowned-sea-cucumber/",
  ],
  [
    21,
    "Hadal snailfish",
    "Pseudoliparis",
    "Ocean trenches",
    7200,
    "How can a delicate-looking fish thrive under hundreds of atmospheres of pressure?",
    "Body structure",
    "Water-rich tissues have no large pressure difference across them. These fish lack a gas-filled swim bladder. Extreme pressure still affects how the molecules in a cell work.",
    "Feeding",
    "Small crustaceans called amphipods gather around sinking food. Snailfish use suction to draw them in. A camera carrying bait can reveal the predator even when the fish ignores the bait itself.",
    "https://www.whoi.edu/oceanus/feature/squishy-survivor-snailfish-hadal-zone/",
  ],
  [
    22,
    "Lanternfish",
    "Myctophidae",
    "Twilight zone",
    500,
    "A daily migration carries a meal from the surface into the deep.",
    "Light organs",
    "Small photophores produce light. For animals using counterillumination, matching the faint light above reduces the silhouette visible from below.",
    "Daily migration",
    "Many lanternfish swim up after dark to feed and retreat at dawn. Respiration and waste at depth carry part of the carbon from surface food into deeper water.",
    "https://www.whoi.edu/ocean-elevator/index.html",
  ],
  [
    23,
    "Vampire squid",
    "Vampyroteuthis infernalis",
    "Twilight zone",
    750,
    "Despite its name, this cephalopod collects drifting debris.",
    "Filaments",
    "A fine retractable filament catches organic particles. The animal draws it back through the arms, gathering particles into a meal.",
    "Marine snow",
    "Sinking remains, waste and mucus collect into flakes. A low-energy lifestyle helps the animal live in water with very little dissolved oxygen.",
    "https://www.mbari.org/gallery/deep-sea-wallpapers/vampire-squid/",
  ],
  [
    24,
    "Ocean currents",
    "Water in motion",
    "Oceanography",
    -1,
    "Why does a drifting object sometimes travel in a loop?",
    "Surface flow",
    "Wind transfers momentum to surface water. Rotation of the planet and the shape of ocean basins steer the flow. Drifting floats can reveal currents far away from ships.",
    "Eddies",
    "A rotating parcel of water can break away from a larger current. Eddies transport heat and nutrients, changing the conditions for drifting organisms.",
    "https://oceanservice.noaa.gov/facts/current.html",
  ],
  [
    25,
    "Ammonites",
    "Ammonoidea",
    "Prehistoric life",
    -1,
    "Read a record of growth in a spiral of stone.",
    "Growing shell",
    "The animal occupied the newest chamber near the opening. As it grew, it built partitions behind it. A thin connecting tube helped regulate the fluid in older chambers.",
    "Fossil evidence",
    "Distinctive shells and rapid evolutionary changes make some ammonites useful for comparing the relative ages of rocks across different places. A fossil records an ancient marine environment even when found high on land.",
    "https://www.nhm.ac.uk/discover/what-is-an-ammonite.html",
  ],
  [
    26,
    "Coral bleaching",
    "Reef conservation",
    "Conservation",
    -1,
    "A white coral may still be alive. What would allow it to recover?",
    "Symbiosis",
    "Tiny algae living inside coral tissue supply much of the energy used by many tropical reef-building corals. Heat stress can disrupt this relationship.",
    "Recovery",
    "When algae are lost the pale skeleton shows through. If stress eases, the partnership can recover. Prolonged stress depletes energy and increases the risk of death.",
    "https://oceanservice.noaa.gov/facts/coral_bleach.html",
  ],
];
for (const [id, name, latin, zone, d, hook, a, b, c, e, url] of extras)
  add(
    id,
    name,
    latin,
    zone,
    d,
    hook,
    [
      [56, 42, a, b],
      [72, 62, c, e],
    ],
    [[new URL(url).hostname + " · " + name, url]],
  );
export { subjects };
