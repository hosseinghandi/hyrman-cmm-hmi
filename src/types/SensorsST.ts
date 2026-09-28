import React, { useState } from "react";
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Cpu,
  Gauge,
  Layers,
  PlusCircle,
  Radio,
  Settings,
  ShieldCheck,
  Sliders,
  Thermometer,
  Zap,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

// --- YOUR INTERFACES ---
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

export interface SensorsStatusProps {
  sensorsData?: SensorsST;
  connected?: boolean;
}

// Helper: Convert SensorBitFlags object to array of booleans for easy mapping
const bitFlagsToArray = (flags?: SensorBitFlags): boolean[] => {
  if (!flags) return Array(8).fill(false);
  return [
    flags.bBit1,
    flags.bBit2,
    flags.bBit3,
    flags.bBit4,
    flags.bBit5,
    flags.bBit6,
    flags.bBit7,
    flags.bBit8,
  ];
};

export const SensorsStatus: React.FC<SensorsStatusProps> = ({
  sensorsData,
  connected = true,
}) => {
  // Global Machine Status values calculated directly from SensorsST
  const isEmergency =
    (sensorsData?.board1Sensors?.byEmergency ?? 0) > 0 ||
    (sensorsData?.board2Sensors?.byEmergency ?? 0) > 0;

  const isCalibrationOk =
    sensorsData?.bCalibrationDone && !sensorsData?.bCalibrationError;

  return (
    <div className="flex flex-col gap-5 w-full bg-[#1e1e1e] text-slate-100 font-sans select-none">
      {/* Title */}
      <div className="flex items-center gap-3">
        <Settings className="w-6 h-6 text-slate-300" />
        <h1 className="text-xl font-bold tracking-wider text-slate-100 uppercase">
          Sensors & Status
        </h1>
      </div>

      {/* 1. Top Machine Status Banner */}
      <div className="bg-[#242429] border border-slate-800 rounded-xl p-4 shadow-md">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="flex items-center gap-3 p-2 border-r border-slate-800/80 pr-4">
            <div className="p-2.5 rounded-lg bg-slate-800/80 text-slate-300">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold tracking-wide uppercase text-slate-200">
                Machine Status
              </div>
              <div className="text-[11px] text-slate-400">
                Overall machine and sensor health
              </div>
            </div>
          </div>

          <StatusBadge
            icon={Radio}
            title="CONNECTED"
            subtitle={connected ? "Machine online" : "Machine offline"}
            status={connected ? "active" : "inactive"}
            dotColor={connected ? "bg-emerald-500" : "bg-red-500"}
          />

          <StatusBadge
            icon={CheckCircle2}
            title="CALIBRATION"
            value={isCalibrationOk ? "OK" : "Error / Pending"}
            status={isCalibrationOk ? "success" : "danger"}
          />

          <StatusBadge
            icon={AlertOctagon}
            title="EMERGENCY"
            value={isEmergency ? "ACTIVE" : "Not active"}
            status={isEmergency ? "danger" : "neutral"}
          />

          <StatusBadge
            icon={CheckCircle2}
            title="HOMING"
            value={sensorsData?.homingSwitch ? "Active" : "Complete"}
            status={sensorsData?.homingSwitch ? "warning" : "success"}
          />

          <StatusBadge
            icon={CheckCircle2}
            title="LIMIT SWITCHES"
            value={
              sensorsData?.extraLimitP || sensorsData?.extraLimitN || sensorsData?.limitSwitchN
                ? "Tripped"
                : "All normal"
            }
            status={
              sensorsData?.extraLimitP || sensorsData?.extraLimitN || sensorsData?.limitSwitchN
                ? "danger"
                : "success"
            }
          />

          <StatusBadge
            icon={ShieldCheck}
            title="SENSOR HEALTH"
            value="Good"
            status="success"
          />
        </div>
      </div>

      {/* 2. Boards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {sensorsData?.board1Sensors && (
          <BoardCard
            title="BOARD 1 SENSORS"
            subtitle="I/O Board 1 · Motion & Control"
            data={sensorsData.board1Sensors}
          />
        )}
        {sensorsData?.board2Sensors && (
          <BoardCard
            title="BOARD 2 SENSORS"
            subtitle="I/O Board 2 · Motion & Control"
            data={sensorsData.board2Sensors}
          />
        )}
      </div>

      {/* 3. Bottom Panels: Calibration & Limits / Additional Sensors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Calibration & Limits */}
        <div className="bg-[#242429] border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-5 h-5 text-slate-400" />
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-200">
                  Calibration & Limits
                </h3>
                <p className="text-[11px] text-slate-400">
                  Calibration status and limit switch states
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-bold text-emerald-400 uppercase">
                OK
              </span>
              <Settings className="w-4 h-4 text-slate-500 hover:text-slate-300 cursor-pointer ml-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            <CalibrationChip label="bCalibrationDone" value={!!sensorsData?.bCalibrationDone} />
            <CalibrationChip label="bCalibrationError" value={!!sensorsData?.bCalibrationError} />
            <CalibrationChip label="bCalibrationRdy" value={!!sensorsData?.bCalibrationRdy} />
            <CalibrationChip label="extraLimitP" value={!!sensorsData?.extraLimitP} />
            <CalibrationChip label="extraLimitN" value={!!sensorsData?.extraLimitN} />
            <CalibrationChip label="limitSwitchN" value={!!sensorsData?.limitSwitchN} />
            <CalibrationChip label="homingSwitch" value={!!sensorsData?.homingSwitch} />
          </div>
        </div>

        {/* Additional Sensors */}
        <div className="bg-[#242429] border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <PlusCircle className="w-5 h-5 text-slate-400" />
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-200">
                  Additional Sensors
                </h3>
                <p className="text-[11px] text-slate-400">
                  Future sensor support (reserved)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-bold text-emerald-400 uppercase">
                Supported
              </span>
              <Settings className="w-4 h-4 text-slate-500 hover:text-slate-300 cursor-pointer ml-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            <ReservedSensorChip icon={Thermometer} label="Temperature" />
            <ReservedSensorChip icon={Activity} label="Vibration" />
            <ReservedSensorChip icon={Cpu} label="Load / Tension" />
            <ReservedSensorChip icon={Gauge} label="Pressure" />
            <ReservedSensorChip icon={Activity} label="Analog Channels" />
            <ReservedSensorChip icon={Cpu} label="Digital I/O" />
            <ReservedSensorChip icon={Sliders} label="Encoder / Position" />
          </div>
        </div>
      </div>
    </div>
  );
};

// --- BOARD CARD COMPONENT ---
const BoardCard: React.FC<{
  title: string;
  subtitle: string;
  data: BoardSensors;
}> = ({ title, subtitle, data }) => {
  const [openSection, setOpenSection] = useState<string | null>("digitalInputsBits");

  const toggleSection = (key: string) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const inputBits = bitFlagsToArray(data.aryInputs);
  const dipBits = bitFlagsToArray(data.aryDipSwitch);
  const statusBits = bitFlagsToArray(data.aryStatusFlags);

  return (
    <div className="bg-[#242429] border border-slate-800 rounded-xl p-4 flex flex-col gap-4 shadow-lg">
      {/* Card Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-800 text-slate-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-wider text-slate-100 uppercase">
              {title}
            </h2>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold text-emerald-400 uppercase">
            HEALTHY
          </span>
          <Settings className="w-4 h-4 text-slate-500 hover:text-slate-300 cursor-pointer ml-1" />
        </div>
      </div>

      {/* Primary Telemetry Bar */}
      <div className="grid grid-cols-4 gap-2 bg-[#1d1d21] p-3 rounded-lg border border-slate-800/60">
        <div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Firmware
          </div>
          <div className="text-sm font-bold text-slate-100 mt-0.5">
            {data.byFwMaj}.{data.byFwMin}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Increment
          </div>
          <div className="text-sm font-bold text-slate-100 mt-0.5">
            {data.byIncremented}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Vitality
          </div>
          <div className="text-sm font-bold text-slate-100 mt-0.5">
            {data.byVitality}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-slate-400" />
          <div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Temperature
            </div>
            <div className="text-sm font-bold text-slate-100 mt-0.5">
              {data.iThemperature} °C
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Motion & Vibration */}
        <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2 text-slate-300 border-b border-slate-800/60 pb-2">
            <Activity className="w-4 h-4 text-slate-400" />
            <span className="text-[11px] font-bold tracking-wider uppercase">
              Motion & Vibration
            </span>
          </div>
          <div className="flex flex-col gap-1.5 text-xs">
            <DataRow label="Acceleration X" value={`${data.fAccelerationX.toFixed(4)} g`} />
            <DataRow label="Acceleration Y" value={`${data.fAccelerationY.toFixed(4)} g`} />
            <DataRow label="Acceleration Z" value={`${data.fAccelerationZ.toFixed(4)} g`} />
            <div className="my-1 border-t border-slate-800/40" />
            <DataRow label="Avg Acceleration X" value={`${data.fAvgAccelerationX.toFixed(4)} g`} />
            <DataRow label="Avg Acceleration Y" value={`${data.fAvgAccelerationY.toFixed(4)} g`} />
            <DataRow label="Avg Acceleration Z" value={`${data.fAvgAccelerationZ.toFixed(4)} g`} />
          </div>
        </div>

        {/* Electrical & Pressure */}
        <div className="flex flex-col gap-3">
          <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2 text-slate-300 border-b border-slate-800/60 pb-2">
              <Zap className="w-4 h-4 text-slate-400" />
              <span className="text-[11px] font-bold tracking-wider uppercase">
                Electrical
              </span>
            </div>
            <div className="flex flex-col gap-1.5 text-xs">
              <DataRow label="24V Current" value={`${data.iCurrent24} A`} />
              <DataRow label="24V Tension" value={`${data.iTension24} V`} />
            </div>
          </div>

          <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2 text-slate-300 border-b border-slate-800/60 pb-2">
              <Gauge className="w-4 h-4 text-slate-400" />
              <span className="text-[11px] font-bold tracking-wider uppercase">
                Pressure
              </span>
            </div>
            <div className="flex flex-col gap-1.5 text-xs">
              <DataRow label="Oil Pressure 1" value={`${data.iOilPressure1} bar`} />
              <DataRow label="Oil Pressure 2" value={`${data.iOilPressure2} bar`} />
            </div>
          </div>
        </div>

        {/* Analog Inputs */}
        <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2 text-slate-300 border-b border-slate-800/60 pb-2">
            <Activity className="w-4 h-4 text-slate-400" />
            <span className="text-[11px] font-bold tracking-wider uppercase">
              Analog Inputs
            </span>
          </div>
          <div className="flex flex-col gap-1.5 text-xs">
            <DataRow label="Analog 1" value={`${data.iAnalog1} V`} />
            <DataRow label="Analog 2" value={`${data.iAnalog2} V`} />
          </div>
        </div>

        {/* Digital Inputs */}
        <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-3 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2 text-slate-300 border-b border-slate-800/60 pb-2">
            <Cpu className="w-4 h-4 text-slate-400" />
            <span className="text-[11px] font-bold tracking-wider uppercase">
              Digital Inputs
            </span>
          </div>
          <button
            onClick={() => toggleSection("digitalInputsBits")}
            className="flex items-center justify-between w-full py-1.5 px-2 rounded bg-slate-800/50 hover:bg-slate-800 text-slate-300 transition-colors text-xs"
          >
            <span>Digital Inputs · 8 bits</span>
            <ChevronRight
              className={`w-4 h-4 transform transition-transform ${
                openSection === "digitalInputsBits" ? "rotate-90" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Diagnostics List */}
      <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-3">
        <div className="flex items-center gap-2 mb-3 text-slate-300 border-b border-slate-800/60 pb-2">
          <ShieldCheck className="w-4 h-4 text-slate-400" />
          <span className="text-[11px] font-bold tracking-wider uppercase">
            Status & Diagnostics
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <DiagnosticItem label="Emergency" value={`${data.byEmergency} bit`} />
          <DiagnosticItem label="Command Echo" value={`${data.byCmdEcho} bits`} />
          <DiagnosticItem
            label="Error Flags"
            value={`${data.aryErrorFlags?.length || 0} bytes / 24 bits`}
          />
          <DiagnosticItem label="Status Flags" value={`${statusBits.filter(Boolean).length} / 8 bits active`} />
          <DiagnosticItem label="DIP Switches" value={`${dipBits.filter(Boolean).length} / 8 bits active`} />

          {/* Digital Inputs Bit Grid Expandable */}
          <div className="border border-slate-800 rounded-lg overflow-hidden mt-1">
            <button
              onClick={() => toggleSection("digitalInputsBits")}
              className="w-full flex items-center justify-between p-2 text-xs bg-slate-800/40 hover:bg-slate-800/70 text-slate-300 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <ChevronDown
                  className={`w-3.5 h-3.5 text-blue-400 transform transition-transform ${
                    openSection === "digitalInputsBits" ? "" : "-rotate-90"
                  }`}
                />
                <span className="font-semibold text-blue-400">
                  Digital Inputs · 8 bits
                </span>
              </div>
            </button>

            {openSection === "digitalInputsBits" && (
              <div className="p-2.5 bg-[#17171a] border-t border-slate-800/80 grid grid-cols-4 sm:grid-cols-8 gap-2">
                {inputBits.map((state, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-center p-1.5 rounded bg-[#1d1d21] border border-slate-800"
                  >
                    <span className="text-[10px] text-slate-400 font-medium">
                      Bit {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          state ? "bg-emerald-500" : "bg-slate-600"
                        }`}
                      />
                      <span
                        className={`text-[10px] font-bold ${
                          state ? "text-emerald-400" : "text-slate-400"
                        }`}
                      >
                        {state ? "ON" : "OFF"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- HELPER COMPONENTS ---
const StatusBadge = ({
  icon: Icon,
  title,
  subtitle,
  value,
  status = "neutral",
  dotColor,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  value?: string;
  status?: "active" | "inactive" | "success" | "warning" | "danger" | "neutral";
  dotColor?: string;
}) => (
  <div className="bg-[#1d1d21] border border-slate-800/80 rounded-lg p-2.5 flex items-center gap-3">
    {dotColor ? (
      <div className="flex items-center justify-center pl-1">
        <span className={`w-3 h-3 rounded-full ${dotColor}`} />
      </div>
    ) : (
      <div
        className={`p-1.5 rounded-full ${
          status === "success"
            ? "bg-emerald-950/80 text-emerald-400"
            : status === "danger"
            ? "bg-rose-950/80 text-rose-400"
            : status === "warning"
            ? "bg-amber-950/80 text-amber-400"
            : "bg-slate-800 text-slate-400"
        }`}
      >
        <Icon className="w-4 h-4" />
      </div>
    )}
    <div className="flex flex-col">
      <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
        {title}
      </span>
      {value && (
        <span
          className={`text-xs font-semibold mt-0.5 ${
            status === "success"
              ? "text-emerald-400"
              : status === "danger"
              ? "text-rose-400"
              : status === "warning"
              ? "text-amber-400"
              : "text-slate-200"
          }`}
        >
          {value}
        </span>
      )}
      {subtitle && <span className="text-[11px] text-slate-400">{subtitle}</span>}
    </div>
  </div>
);

const DataRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between">
    <span className="text-slate-400 text-[11px]">{label}</span>
    <span className="font-mono font-bold text-slate-100 text-[11px]">{value}</span>
  </div>
);

const DiagnosticItem = ({ label, value }: { label: string; value: string }) => (
  <div className="border border-slate-800/80 rounded-md p-2 text-xs bg-[#17171a] flex items-center justify-between text-slate-300">
    <div className="flex items-center gap-1.5">
      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
      <span>{label}</span>
    </div>
    <span className="text-slate-400 font-mono text-[11px]">{value}</span>
  </div>
);

const CalibrationChip = ({ label, value }: { label: string; value: boolean }) => (
  <div className="flex flex-col items-center justify-between p-2 bg-[#1d1d21] border border-slate-800 rounded-lg text-center h-20">
    <span className="text-[10px] text-slate-300 font-mono break-all line-clamp-2">
      {label}
    </span>
    <span
      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
        value
          ? "bg-emerald-950 text-emerald-400 border border-emerald-800/50"
          : "bg-slate-800 text-slate-400"
      }`}
    >
      {value ? "TRUE" : "FALSE"}
    </span>
  </div>
);

const ReservedSensorChip = ({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) => (
  <div className="flex flex-col items-center justify-between p-2 bg-[#1d1d21] border border-slate-800/60 rounded-lg text-center h-20 opacity-70 hover:opacity-100 transition-opacity">
    <Icon className="w-4 h-4 text-slate-400 mt-1" />
    <span className="text-[10px] text-slate-400 font-medium leading-tight">
      {label}
    </span>
    <span className="text-[9px] font-bold text-slate-500 uppercase bg-slate-800/80 px-1.5 py-0.5 rounded">
      N/A
    </span>
  </div>
);

export default SensorsStatus;