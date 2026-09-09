export interface SensorBitFlags {
  bBit1: boolean;
  bBit2: boolean;
  bBit3: boolean;
  bBit4: boolean;
  bBit5: boolean;
  bBit6: boolean;
  bBit7: boolean;
  bBit8: boolean;
}

export interface BoardSensors {
  byIncremented: number;
  byFwMaj: number;
  byFwMin: number;
  byVitality: number;

  iThemperature: number;

  aryDipSwitch: SensorBitFlags;

  byPadding0: number;

  aryErrorFlags: SensorBitFlags[];

  aryStatusFlags: SensorBitFlags;

  byEmergency: number;

  byPadding1: number;
  byPadding2: number;
  byPadding3: number;

  fAccelerationX: number;
  fAccelerationY: number;
  fAccelerationZ: number;

  iTension24: number;
  iCurrent24: number;
  iOilPressure1: number;
  iOilPressure2: number;

  aryInputs: SensorBitFlags;

  byPadding4: number;

  iAnalog1: number;
  iAnalog2: number;

  byPadding5: number;
  byPadding6: number;

  fAvgAccelerationX: number;
  fAvgAccelerationY: number;
  fAvgAccelerationZ: number;

  byCmdEcho: number;

  byPadding7: number;
  byPadding8: number;
  byPadding9: number;
  byPadding10: number;
  byPadding11: number;
  byPadding12: number;
  byPadding13: number;
}

export interface SensorsST {
  bCalibrationDone: boolean;
  bCalibrationError: boolean;
  bCalibrationRdy: boolean;

  bSpare03: boolean;
  bSpare04: boolean;
  bSpare05: boolean;
  bSpare06: boolean;
  bSpare07: boolean;

  extraLimitP: boolean;
  limitSwitchN: boolean;
  homingSwitch: boolean;
  extraLimitN: boolean;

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

  fCalibrationSeOff: number;

  board1Sensors: BoardSensors;
  board2Sensors: BoardSensors;
}
