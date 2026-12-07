// TrulekDev - DEV-ONLY composition for live tuning with Tweakpane.
// NEVER used in production (TrulekJawaShort is the production composition).
// Mounts the Tweakpane dev panel (devPanel.ts) which binds to `ijenTune`
// (tune.ts). The panel appends to document.body and is only alive while this
// composition is open in the Remotion Studio. Rendering a still of
// TrulekDev proves the panel mounts without breaking the composition.
import React, {useEffect} from "react";
import {TrulekJawaShort} from "./TrulekJawa";
import {createIjenDevPanel, disposeIjenDevPanel} from "./devPanel";

export const TrulekDev: React.FC = () => {
  useEffect(() => {
    const pane = createIjenDevPanel();
    return () => disposeIjenDevPanel(pane);
  }, []);
  return <TrulekJawaShort />;
};
