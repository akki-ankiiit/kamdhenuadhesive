export type Study = {
  slug: string;
  name: string;
  objective: string;
  method: string;
  ids: string[];
  results?: string;
  diagram?: string;
};
export const studies: Study[] = [
  {
    slug: "adhesion-strength",
    name: "Adhesion strength",
    objective: "How strongly does an adhesive hold a tile to its substrate?",
    method:
      "Bond identical tiles to a prepared test surface. After curing, apply a perpendicular pull and record the force at separation. Inspect both surfaces to identify where the bond failed.",
    ids: ["k50", "k80", "k90"],
  },
  {
    slug: "slip-resistance",
    name: "Slip resistance",
    objective:
      "Does a newly placed tile move down a vertical surface before the adhesive sets?",
    method:
      "Use a reference line to mark the starting position of a wall tile. Measure vertical displacement after a controlled interval, keeping the bed thickness and tile weight consistent. This test concerns fresh adhesive, not the friction of a finished floor.",
    ids: ["k60", "k90"],
  },
  {
    slug: "deformability",
    name: "Deformability",
    objective: "How far can a cured adhesive sample bend before it fractures?",
    method:
      "Prepare adhesive strips of equal thickness and cure them under matching conditions. Support each strip at two points and load the centre gradually. Record the deflection at fracture.",
    ids: ["kamdhenu-x"],
  },
  {
    slug: "water-resistance",
    name: "Water resistance",
    objective: "How does exposure to water affect a cured bond?",
    method:
      "Divide matching samples into dry and water-conditioned sets. Compare pull-off strength and the location of failure after conditioning. Bond testing does not establish whether a wall or floor assembly is waterproof.",
    ids: ["k90", "kamdhenu-x"],
  },
  {
    slug: "grout-performance",
    name: "Grout performance",
    objective: "How well does a filled joint hold its shape during wear?",
    method:
      "Fill joints of a fixed depth and width. Once cured, expose samples to the same abrasion cycle, then compare surface loss and visible changes at the tile edges.",
    ids: ["grout", "infinia"],
  },
  {
    slug: "installation-coverage",
    name: "Installation coverage",
    objective:
      "How much material does a given trowel and tile combination use?",
    method:
      "Weigh the material before and after laying a measured trial area. Record the notch size, bed thickness and back-buttering method. Compare the amount used per square metre with the project estimate.",
    ids: ["k50", "k60", "k80", "k90"],
  },
];
export const articles = [
  {
    slug: "large-format-tiles",
    title: "What to check before laying large-format tiles",
    photo: "marble",
    date: "17 December 2026",
    ids: ["k90", "kamdhenu-x"],
    sections: [
      [
        "Start with the base",
        "A long slab can bridge a hollow that would be easy to spot with smaller tiles. Check the floor with a straightedge in several directions. Mark high spots and dips, and agree how they will be corrected before opening the adhesive.",
      ],
      [
        "Lay out the cuts",
        "Dry-fit a row across the room, including the joints. Look at the pieces that meet doorways, columns and floor drains. Moving a starting line now can avoid a narrow strip at the most visible edge. For patterned stone, photograph the agreed sequence.",
      ],
      [
        "Lift the first tile",
        "Comb the adhesive in parallel lines and follow the pack directions for back-buttering. Set the slab across the ridges, then lift it to inspect the transfer. If distinct ridges or bare areas remain, review the technique before continuing. Repeat the check when the base or site conditions change.",
      ],
    ],
  },
  {
    slug: "trowel-coverage",
    title: "How a trowel changes adhesive coverage",
    photo: "trowel",
    date: "17 December 2026",
    ids: ["k50", "k60", "k90"],
    sections: [
      [
        "Notch size and bed thickness",
        "A notched trowel leaves rows of adhesive with spaces between them. As the installer presses the tile into place, those rows spread. The notch height is not the thickness of the finished bed.",
      ],
      [
        "Read the pack",
        "The K90 guide gives separate estimates for different notch sizes. Use the row that matches your tool. Check the tile back, too: a deeply profiled surface can require extra material.",
      ],
      [
        "Measure a trial area",
        "Record the dry material used on a representative section and divide by the area covered. Compare this with the calculator before placing the full order. Keep waste and cut pieces separate from the installed area.",
      ],
    ],
  },
  {
    slug: "tile-joints",
    title: "Planning the joints in a tiled bathroom",
    photo: "kamdhenu/bathroom",
    date: "17 December 2026",
    ids: ["grout", "infinia"],
    sections: [
      [
        "Draw the grid",
        "Start at a visible edge, such as the vanity or shower niche. Include joint widths in the module when checking where each course ends. Even small differences accumulate across a wall.",
      ],
      [
        "Compare samples",
        "View a grouted sample in daylight and under the bathroom lights. A contrasting joint emphasises the layout. A closer colour match lets a veined finish read across several tiles.",
      ],
      [
        "Estimate the fill",
        "Measure tile length, width and the actual depth available for grout. Smaller tiles create more joint length for the same area. Exclude movement joints that require a separate flexible treatment, and check curing times before using the room.",
      ],
    ],
  },
];
