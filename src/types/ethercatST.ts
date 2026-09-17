type EtherCATControl = {
  driveOn: boolean;
  clearErrors: boolean;
  brakeOn: boolean;

  bitPad0: boolean;
  bitPad1: boolean;
  bitPad2: boolean;
  bitPad3: boolean;
  bitPad4: boolean;
  bitPad5: boolean;
  bitPad6: boolean;
  bitPad7: boolean;
  bitPad8: boolean;
  bitPad9: boolean;
  bitPad10: boolean;
  bitPad11: boolean;
  bitPad12: boolean;

  intPadding: number;
};

export type EtherCAT = {
  control: EtherCATControl;
  commandSetPoint: number;
  velocityFeedForward: number;
  padding: number;
};
