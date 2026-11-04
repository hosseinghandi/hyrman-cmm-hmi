export interface PneumaticAction {
  readAddress: string;
  writeAddress: string;
}

export interface PneumaticValve {
  id: string;
  name: string;
  // x and y are user-named categories (e.g. "Open" / "Close")
  xLabel: string;
  yLabel: string;
  x: PneumaticAction;
  y: PneumaticAction;
}
