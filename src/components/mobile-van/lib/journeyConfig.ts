// Every tunable number for the mobile van journey lives here (units: metres, radians where noted).

export const MODEL_PATH = "/models/mobile-van/van.glb";

export const COLORS = {
  background: "#F5F4EF",
  ground: "#F1F0EB",
  asphalt: "#222325",
  asphaltSecondary: "#303134",
  concrete: "#C9C7C0",
  marking: "#E9E7DF",
  type: "#152335",
  typeSecondary: "#525D6B",
} as const;

// Measured from the supplied GLB (nose toward +X, Y up, parts are flat children of one root).
export const VAN = {
  scale: 1,
  correction: -Math.PI / 2,
  rearAxleX: -1.284,
  frontAxleX: 1.766,
  wheelCentreY: 0.328,
  wheelRadius: 0.328,
  wheelCentreZ: { front: 0.746, rear: 0.764 },
  trackWidth: 1.53,
  length: 4.8,
  width: 2.26,
  height: 2.58,
  maxSteer: (30 * Math.PI) / 180,
  // part names that turn with a wheel, matched near an axle centre
  wheelParts:
    /^(Tyre|Dished steel rim|Hex lug|Lug seat|Hub flange|Wheel spokes|Raised sidewall band|Recessed rim vent|Vent rim|Rim shoulder|Rolled wheel lip|Axle dust cap|Brake drum|Press cap inset)/i,
  // The two unused vinyl alternatives are exported at (0,0,0), through the chassis.
  hiddenParts: /^(Infinity[ _]sweep|01.*elephant|02.*strength)/i,
  brakeLampMaterial: /^Stop lamp/i,
  brakeEmissive: 16,
} as const;
export const WHEELBASE = VAN.frontAxleX - VAN.rearAxleX;

export const ROAD = {
  points: [
    [-48, 0, 24],
    [-32, 0, 24],
    [-16, 0, 22],
    [-4, 0, 14],
    [2, 0, 2],
    [12, 0, -8],
    [28, 0, -10],
    [42, 0, -16],
    [48, 0, -30],
    [44, 0, -46],
    [30, 0, -56],
    [12, 0, -58],
    [-4, 0, -62],
    [-16, 0, -74],
    [-18, 0, -90],
    [-19.4, 0, -101],
    [-20, 0, -113],
    [-20, 0, -126],
    [-20, 0, -138],
  ] as [number, number, number][],
  width: 7,
  thickness: 0.16,
  sampleStep: 0.25,
  extension: 60, // straight road before the start so no unfinished end is ever visible
  kerbHeight: 0.12,
  kerbWidth: 0.18,
  edgeMarkWidth: 0.12,
  edgeMarkInset: 0.3,
  dashLength: 3,
  dashGap: 6,
  dashWidth: 0.12,
  markLift: 0.02,
  bevel: 0.06,
  textureTile: 3.5,
  laneOffset: 1.75, // driving lane: left of travel
} as const;
export const GROUND_Y = -ROAD.thickness;

export const JOURNEY = {
  entryMetres: 3.3,
  // Stop positions along the driving lane, in metres. The house stop is derived from HOUSE below.
  stopMetres: [44.2, 117.2, 194.6] as const,
  // progress windows (0..1 of the pinned scroll)
  intro: [0, 0.05],
  leg1: [0.05, 0.14],
  hold1: [0.14, 0.23],
  leg2: [0.23, 0.38],
  hold2: [0.38, 0.5],
  leg3: [0.5, 0.64],
  hold3: [0.64, 0.74],
  leg4: [0.74, 0.89],
  house: [0.89, 1],
  cta: [0.91, 0.97],
  scrollDesktopVh: 650,
  scrollMobileVh: 380,
  scrub: { lenis: 0.3, native: 0.8 },
} as const;

/**
 * The Bondure material house sits at the end of the drive. Its front elevation faces +Z, so the route arrives
 * heading -Z. All values are metres in world space; `plazaFrontZ` is the plaza edge where the asphalt stops.
 */
export const HOUSE = {
  model: "/models/mobile-van/house.glb",
  // Align the centre of the marked bay (-8.35) with the incoming left lane.
  bayX: -8.35,
  get x() {
    return ROAD.points[ROAD.points.length - 1][0] - ROAD.laneOffset - this.bayX;
  },
  plazaFrontZ: -127,
  drivewayY: -0.05,
  drivewayZ: 7.35,
  modelFrontZ: 11.2,
  // the van parks with its rear axle this far inside the plaza edge (nose about 1 m short of the front door)
  parkInsideEdge: 6.65,
} as const;

export const STEPS = [
  {
    n: "01",
    title: "Schedule a call",
    copy: "Tell us about your project and choose a convenient time to connect.",
    window: [0.14, 0.23] as [number, number],
  },
  {
    n: "02",
    title: "On-site sampling",
    copy: "Our technical expert visits your site, demonstrates our products and recommends the right solution.",
    window: [0.38, 0.5] as [number, number],
  },
  {
    n: "03",
    title: "Product delivery",
    copy: "Confirm your selection and get your products delivered directly to your site.",
    window: [0.64, 1] as [number, number],
  },
];

export const RENDER = {
  dprDesktop: [1, 1.75] as [number, number],
  dprMobile: [1, 1.25] as [number, number],
  shadowDesktop: 2048,
  shadowMobile: 1024,
  exposure: 0.94,
  key: [8, 15, 10] as const,
  intensity: 2.45,
  fill: 0.95,
  environment: 0.32,
};
