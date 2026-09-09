export interface ControlDWord {
  Enable: boolean;
  FeedEnablePlus: boolean;
  FeedEnableMinus: boolean;
  HomingSensor: boolean;
  AcceptBlockedDrive: boolean;
  PlcDebugFlag: boolean;
  NcDebugFlag: boolean;
}

export interface PlcToNc {
  ControlDWord: ControlDWord;
  Override: number;
  AxisModeRequest: number;
  AxisModeDWord: number;
  AxisModeLReal: number;
  PositionCorrection: number;
  ExtSetPos: number;
  ExtSetVelo: number;
  ExtSetAcc: number;
  ExtSetDirection: number;
  ExtControllerOutput: number;
  GearRatio1: number;
  GearRatio2: number;
  GearRatio3: number;
  GearRatio4: number;
  MapState: boolean;
  PlcCycleControl: number;
  PlcCycleCount: number;
  ExtTorque: number;
}

export interface StateDWord {
  Operational: boolean;
  Homed: boolean;
  NotMoving: boolean;
  InPositionArea: boolean;
  InTargetPosition: boolean;
  Protected: boolean;
  ErrorPropagationDelayed: boolean;
  HasBeenStopped: boolean;
  HasJob: boolean;
  PositiveDirection: boolean;
  NegativeDirection: boolean;
  HomingBusy: boolean;
  ConstantVelocity: boolean;
  Compensating: boolean;
  ExtSetPointGenEnabled: boolean;
  PhasingActive: boolean;
  ExternalLatchValid: boolean;
  NewTargetPos: boolean;
  IsDriveLimitActive: boolean;
  ContinuousMotion: boolean;
  ControlLoopClosed: boolean;
  CamTableQueued: boolean;
  CamDataQueued: boolean;
  CamScalingPending: boolean;
  CmdBuffered: boolean;
  PTPmode: boolean;
  SoftLimitMinExceeded: boolean;
  SoftLimitMaxExceeded: boolean;
  DriveDeviceError: boolean;
  MotionCommandsLocked: boolean;
  IoDataInvalid: boolean;
  Error: boolean;
}

export interface OpModeDWord {
  OpModePosAreaMonitoring: boolean;
  OpModeTargetPosMonitoring: boolean;
  OpModeLoop: boolean;
  OpModeMotionMonitoring: boolean;
  OpModePEHTimeMonitoring: boolean;
  OpModeBacklashCompensation: boolean;
  OpModeDelayedErrorReaction: boolean;
  OpModeModulo: boolean;
  OpModeSimulationAxis: boolean;
  OpModeStopMonitoring: boolean;
  OpModeOutputSmoothingFilter: boolean;
  OpModePosLagMonitoring: boolean;
  OpModeVeloLagMonitoring: boolean;
  OpModeSoftLimitMinMonitoring: boolean;
  OpModeSoftLimitMaxMonitoring: boolean;
  OpModePosCorrection: boolean;
  OpModeAllowSlaveCommands: boolean;
  OpModeAllowExtSetAxisCommands: boolean;
  ApplicationRequest: boolean;
}

export interface StateDWord2 {
  Value: number;
  Flags: {
    AvoidingCollision: boolean;
  };
}

export interface StateDWord3 {
  Value: number;
  Flags: {
    "TouchProbe1InputState ": boolean;
    "TouchProbe2InputState ": boolean;
  };
}

export interface CamCouplingState {
  CamActivationPending: boolean;
  CamDeactivationPending: boolean;
  CamActive: boolean;
  CamDataQueued: boolean;
  CamScalingPending: boolean;
}

export interface NcToPlc {
  StateDWord: StateDWord;
  ErrorCode: number;
  AxisState: number;
  AxisModeConfirmation: number;
  HomingState: number;
  CoupleState: number;
  SvbEntries: number;
  SafEntries: number;
  AxisId: number;
  OpModeDWord: OpModeDWord;

  ActPos: number;
  ModuloActPos: number;
  ActiveControlLoopIndex: number;
  ControlLoopIndex: number;
  ModuloActTurns: number;
  ActVelo: number;
  PosDiff: number;
  SetPos: number;
  SetVelo: number;
  SetAcc: number;
  TargetPos: number;
  ModuloSetPos: number;
  ModuloSetTurns: number;
  CmdNo: number;
  CmdState: number;
  SetJerk: number;
  SetTorque: number;
  ActTorque: number;

  StateDWord2: StateDWord2;
  StateDWord3: StateDWord3;

  TouchProbeState: number;
  TouchProbeCounter: number;

  CamCouplingState: CamCouplingState[];
  CamCouplingTableID: number[];

  ActTorqueDerivative: number;
  SetTorqueDerivative: number;
  AbsPhasingPos: number;
  TorqueOffset: number;
  ActPosWithoutPosCorrection: number;
  ActAcc: number;
  DcTimeStamp: number;
  UserData: number;
}

export interface McAxisAds {
  NetId: string;
  Port: number;
  Channel: number;
}

export interface McAxisStatus {
  UpdateTaskIndex: number;
  UpdateCycleTime: number;
  CycleCounter: number;
  NcCycleCounter: number;

  MotionState: {
    name: string;
    value: number;
  };

  Error: boolean;
  ErrorID: number;
  ErrorStop: boolean;
  Disabled: boolean;
  Stopping: boolean;
  StandStill: boolean;
  DiscreteMotion: boolean;
  ContinuousMotion: boolean;
  SynchronizedMotion: boolean;
  Homing: boolean;
  ConstantVelocity: boolean;
  Accelerating: boolean;
  Decelerating: boolean;
  Operational: boolean;
  ControlLoopClosed: boolean;
  HasJob: boolean;
  HasBeenStopped: boolean;
  NewTargetPosition: boolean;
  InPositionArea: boolean;
  InTargetPosition: boolean;
  ProtectedMode: boolean;
  Homed: boolean;
  HomingBusy: boolean;
  MotionCommandsLocked: boolean;
  SoftLimitMinExceeded: boolean;
  SoftLimitMaxExceeded: boolean;
  Moving: boolean;
  PositiveDirection: boolean;
  NegativeDirection: boolean;
  NotMoving: boolean;
  Compensating: boolean;
  ExtSetPointGenEnabled: boolean;
  PhasingActive: boolean;
  ExternalLatchValid: boolean;
  CamDataQueued: boolean;
  CamTableQueued: boolean;
  CamScalingPending: boolean;
  CmdBuffered: boolean;
  PTPmode: boolean;
  DriveDeviceError: boolean;
  IoDataInvalid: boolean;
  ErrorPropagationDelayed: boolean;
  DriveLimitActive: boolean;
  TargetTorqueReached: boolean;
  Coupled: boolean;

  OpMode: {
    PositionAreaMonitoring: boolean;
    TargetPositionMonitoring: boolean;
    LoopMode: boolean;
    MotionMonitoring: boolean;
    PEHTimeMonitoring: boolean;
    BacklashCompensation: boolean;
    DelayedErrorReaction: boolean;
    Modulo: boolean;
    SimulationAxis: boolean;
    StopMonitoring: boolean;
    PositionLagMonitoring: boolean;
    VelocityLagMonitoring: boolean;
    SoftLimitMinMonitoring: boolean;
    SoftLimitMaxMonitoring: boolean;
    PositionCorrection: boolean;
    AllowSlaveCommands: boolean;
    AllowExtSetAxisCommands: boolean;
  };

  NcApplicationRequest: boolean;
}

export interface DriveAddress {
  NetID: string;
  NetIdBytes: number[];
  SlaveAddress: number;
  Channel: number;
  NcDriveId: number;
  NcDriveIndex: number;

  NcDriveType: {
    name: string;
    value: number;
  };

  NcEncoderId: number;
  NcEncoderIndex: number;

  NcEncoderType: {
    name: string;
    value: number;
  };

  NcAxisId: number;

  NcAxisType: {
    name: string;
    value: number;
  };

  TcSoftDriveObjectId: number;
  TcDriveObjectId: number;
  TcEncoderObjectId: number;
  TcAxisObjectId: number;
}

export interface McAxisInternal {
  NcCycleCounterAvailable: boolean;
  NcCycleCounter_AtReadStatusCall: number;
  LastTaskIndex_AtReadStatusCall: number;
  CounterSameTaskIndex_AtReadStatusCall: number;
  PhasingCmdNo: number;
  PhasingCmdTriggered: boolean;
}

export interface McAxis {
  PlcToNc: PlcToNc;
  NcToPlc: NcToPlc;
  ADS: McAxisAds;
  Status: McAxisStatus;
  DriveAddress: DriveAddress;
  _internal: McAxisInternal;
  Storage: number[];
}

export interface ExtGains {
  nVelocityProportional: number;
  nVelocityIntegral: number;
  nVelocityIntegralDrain: number;
  nPositionProportional: number;
  nPositionIntegral: number;
  nPositionDerivative: number;
  nPositionIntegralDrain: number;
}

export interface PlcAxis {
  bErrorActive: boolean;
  bPowerOnDone: boolean;
  bStandstill: boolean;
  bConfigMode: boolean;

  rActualPosition: number;
  rActualVelocity: number;
  rActualTorque: number;
  rDCBus: number;
  rIq: number;
  rMotorThemperature: number;
  rDriveThemperature: number;
  rFastShaftPosition: number;
  rAccelerometersNorm: number;

  mcAxis: McAxis;

  extDCBus: number;
  extIq: number;
  extMotorThemperature: number;
  extDrivethemperature: number;
  extMotorPosition: number;
  extEtcAddr: number;
  extEtcSenAddr: number;

  extGains: ExtGains;

  extVelocityFeedForward: number;
}

export interface JointST {
  virtual: PlcAxis;
  axis1: PlcAxis;
  axis2: PlcAxis;
}
