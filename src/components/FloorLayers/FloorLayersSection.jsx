import "./floor-tokens.css";

import RDFloorLayers from "./RDFloorLayers";

const COPY = {
  stageLabel: "3D model of a tiled floor, separated into five layers: grout, tile, adhesive, prepared substrate and concrete base.",
  listLabel: "Floor layers, top to bottom",
  loading: "Loading 3D model…",
  error: "The 3D model could not be loaded. The layers are listed alongside.",
  explode: "Separate layers",
  assemble: "Assemble layers",
  hint: "Hover for layer numbers · drag to rotate",
  layers: {
    grout: {
      name: "Grout joints",
      size: "6 mm joints",
      text: "Grout fills the narrow spaces between tiles. Joint width and depth determine how much material you need.",
      product: { label: "Kamdhenu Tile Grout", href: "/products/grout" },
    },
    tile: {
      name: "Tile slabs",
      size: "12 mm",
      text: "The visible surface takes foot traffic. Check tile flatness and the layout of cut edges before fixing.",
      product: { label: "Care: ShineX", href: "/products/shinex" },
    },
    adhesive: {
      name: "Adhesive bed",
      size: "12 mm bed",
      text: "A notched trowel forms parallel ridges. Pressing the tile across them helps close gaps beneath the slab.",
      product: { label: "Adhesives K50 · K60 · K80 · K90", href: "/#products" },
    },
    screed: {
      name: "Prepared substrate",
      size: "60 mm",
      text: "A clean, level surface gives the adhesive consistent contact. Correct high spots and depressions before tiling.",
    },
    substrate: {
      name: "Concrete base",
      size: "220 mm",
      text: "The supporting base carries the installation. Assess cracks, moisture and movement before preparing the surface.",
    },
  },
};

export default function FloorLayersSection({
  title = "The science behind the bond",
  lead = "Every tiled floor is a stack of layers, each doing one job. Open the stack to see what to check at each stage.",
  copy = COPY,
}) {
  return (
    <section id="science" data-bg="light" className="floor-section" aria-labelledby="floor-title">
      <div className="floor-section__wrap">
        <div className="floor-section__head">
          <h2 id="floor-title" className="floor-section__title">{title}</h2>
          {lead ? <p className="floor-section__lead">{lead}</p> : null}
        </div>
        <RDFloorLayers copy={copy} />
      </div>
    </section>
  );
}
