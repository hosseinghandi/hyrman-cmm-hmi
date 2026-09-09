export interface PlcAxis {
  bErrorActive: boolean;
  bPowerOnDone: boolean;
  bStandstill: boolean;
  rActualPosition: number;
  rActualVelocity: number;
  rActualTorque: number;
  rEcondersError: number;
}

export interface PlcJoint {
  virtual: PlcAxis;
  axis1: PlcAxis;
  axis2: PlcAxis;
}

export interface PlcData {
  axis: PlcJoint[];
  sensors: unknown[];
  control: unknown[];
}
