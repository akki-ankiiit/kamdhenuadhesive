import RDFloorLayers from "./RDFloorLayers";
import "./floor-tokens.css";

export default function FloorLayersSection() {
  return (
    <section id="science" data-bg="dark" data-cursor="dark" className="bd-floor" aria-labelledby="bd-floor-title">
      <div className="bd-floor__inner">
        <div className="bd-floor__head">
          <h2 id="bd-floor-title" className="bd-floor__title">
            The science <em>behind the bond</em>
          </h2>
          <p className="bd-floor__lead">
            Every tiled floor is a stack of five layers, each doing one job. Keep scrolling and they open one by one,
            with what to check at each stage.
          </p>
        </div>
        <RDFloorLayers />
      </div>
    </section>
  );
}
