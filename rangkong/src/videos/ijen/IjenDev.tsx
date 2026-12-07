// IjenDev - DEV-ONLY composition for live tuning with Tweakpane.
// NEVER used in production (IjenShort is the production composition).
// Mounts the Tweakpane dev panel (devPanel.ts) which binds to `ijenTune`
// (tune.ts): wallFill, moonFill, warmBounce, flame lean/width, beat pulse,
// haze. The panel appends to document.body and is only alive while this
// composition is open in the Remotion Studio. Rendering a still of
// IjenDev proves the panel mounts without breaking the composition; the
// parameter values it binds are the same ones the production scene reads.
import React, {useEffect} from "react";
import {IjenShort} from "./Ijen";
import {createIjenDevPanel, disposeIjenDevPanel} from "./devPanel";

export const IjenDev: React.FC = () => {
  useEffect(() => {
    const pane = createIjenDevPanel();
    return () => disposeIjenDevPanel(pane);
  }, []);
  return <IjenShort />;
};
