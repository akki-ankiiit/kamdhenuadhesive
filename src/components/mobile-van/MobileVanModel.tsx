"use client";
import { useEffect, useMemo } from "react";
import { useJourneyModel } from "./lib/journeyLoader";
import { MODEL_PATH } from "./lib/journeyConfig";
import { prepareVan, type VanRig } from "./lib/prepareVan";

export default function MobileVanModel({
  onRig,
}: {
  onRig: (rig: VanRig) => void;
}) {
  const { scene } = useJourneyModel(MODEL_PATH);
  const rig = useMemo(() => prepareVan(scene), [scene]);
  useEffect(() => {
    onRig(rig);
    return rig.dispose;
  }, [rig, onRig]);
  return <primitive object={rig.group} />;
}
