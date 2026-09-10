export interface PlcEthernetNode {
  bConnected: boolean;

  bSpare01: boolean;
  bSpare02: boolean;
  bSpare03: boolean;
  bSpare04: boolean;
  bSpare05: boolean;
  bSpare06: boolean;
  bSpare07: boolean;

  bSpare10: boolean;
  bSpare11: boolean;
  bSpare12: boolean;
  bSpare13: boolean;
  bSpare14: boolean;
  bSpare15: boolean;
  bSpare16: boolean;
  bSpare17: boolean;

  bSpare20: boolean;
  bSpare21: boolean;
  bSpare22: boolean;
  bSpare23: boolean;
  bSpare24: boolean;
  bSpare25: boolean;
  bSpare26: boolean;
  bSpare27: boolean;

  bSpare30: boolean;
  bSpare31: boolean;
  bSpare32: boolean;
  bSpare33: boolean;
  bSpare34: boolean;
  bSpare35: boolean;
  bSpare36: boolean;
  bSpare37: boolean;

  sMessage: string;
  iStatus: number;
  iInfoData: number;
}

export interface PlcEthernetNodeGroup {
  Axis1: PlcEthernetNode;
  Axis2: PlcEthernetNode;
  SensorBoard1: PlcEthernetNode;
  SensorBoard2: PlcEthernetNode;
}

export interface PlcInfo {
  sJointDiag: string[];

  sJointErrorAct: boolean[];

  ethNodes: PlcEthernetNodeGroup[];

  ethCells: PlcEthernetNode;

  bEStop: boolean;

  bSpare01: boolean;
  bSpare02: boolean;
  bSpare03: boolean;
  bSpare04: boolean;
  bSpare05: boolean;
  bSpare06: boolean;
  bSpare07: boolean;

  bNodesHandlerDisconn: boolean;

  bSpare11: boolean;
  bSpare12: boolean;
  bSpare13: boolean;
  bSpare14: boolean;
  bSpare15: boolean;
  bSpare16: boolean;
  bSpare17: boolean;

  bTemOpen: boolean;
  bTemClosed: boolean;
  bTemPresence: boolean;

  bSpare23: boolean;
  bSpare24: boolean;
  bSpare25: boolean;
  bSpare26: boolean;
  bSpare27: boolean;

  bSpare30: boolean;
  bSpare31: boolean;
  bSpare32: boolean;
  bSpare33: boolean;
  bSpare34: boolean;
  bSpare35: boolean;
  bSpare36: boolean;
  bSpare37: boolean;

  internalCabinetAlarms: boolean[];

  lowLevelCabinetAlarms: boolean[];

  iTEMAlarmCode: number;
}

export type InfoST = PlcInfo;
