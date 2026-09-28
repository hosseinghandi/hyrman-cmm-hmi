import React, { useState } from "react";
import type {
  SensorsST,
  BoardSensors,
  SensorBitFlags,
} from "../../types/SensorsST";
import {
  ActivityIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CpuIcon,
  GaugeIcon,
  ShieldCheckIcon,
  SlidersIcon,
  ZapIcon,
} from "../../utilits/getIcon";

export interface SensorsStatusProps {
  sensorsData?: SensorsST | SensorsST[] | Record<string, SensorsST | unknown>;
  connected?: boolean;
}

interface JointItem {
  id: string | number;
  label: string;
  board1?: BoardSensors;
  board2?: BoardSensors;
}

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

const parseJointsData = (
  data?: SensorsST | SensorsST[] | Record<string, unknown>,
): JointItem[] => {
  if (!data) return [];

  if (Array.isArray(data)) {
    return data.map((item, idx) => ({
      id: idx + 1,
      label: `JOINT ${idx + 1}`,
      board1: item?.board1Sensors,
      board2: item?.board2Sensors,
    }));
  }

  if (typeof data === "object") {
    if ("board1Sensors" in data || "board2Sensors" in data) {
      const stData = data as SensorsST;
      return [
        {
          id: 1,
          label: "JOINT 1",
          board1: stData.board1Sensors,
          board2: stData.board2Sensors,
        },
      ];
    }

    const entries = Object.entries(data);
    const joints: JointItem[] = [];

    entries.forEach(([key, val], idx) => {
      if (val && typeof val === "object") {
        const jointData = val as SensorsST;
        if ("board1Sensors" in jointData || "board2Sensors" in jointData) {
          const numericMatch = key.match(/\d+/);
          const jointNum = numericMatch ? numericMatch[0] : idx + 1;

          joints.push({
            id: key,
            label: `JOINT ${jointNum}`,
            board1: jointData.board1Sensors,
            board2: jointData.board2Sensors,
          });
        }
      }
    });

    return joints;
  }

  return [];
};

export const SensorsStatus: React.FC<SensorsStatusProps> = ({
  sensorsData,
}) => {
  const jointsList = parseJointsData(sensorsData);

  if (jointsList.length === 0) {
    return (
      <div className="w-full p-4 text-center text-slate-400 bg-white border border-slate-300 rounded-xl">
        No joint sensor data available.
      </div>
    );
  }

  return (
    <div className="w-full  select-none flex flex-col gap-3">
      {jointsList.map((joint) => (
        <JointSensorsCard
          key={joint.id}
          label={joint.label}
          sensor1={joint.board1}
          sensor2={joint.board2}
        />
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                            JOINT MAIN CARD                                 */
/* -------------------------------------------------------------------------- */

interface JointSensorsCardProps {
  label: string;
  sensor1?: BoardSensors;
  sensor2?: BoardSensors;
}

const JointSensorsCard: React.FC<JointSensorsCardProps> = ({
  label,
  sensor1,
  sensor2,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white border border-[#D7DDE2] rounded-xl p-3 shadow-sm text-slate-800 flex flex-col gap-1">
      {/* Header Bar */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 cursor-pointer group"
      >
        <div className="px-3 py-1 bg-slate-100 border border-slate-300 rounded-md text-md font-semibold text-slate-800 tracking-wider uppercase">
          {label}
        </div>

        <div className="text-slate-400 group-hover:text-slate-800 transition-colors p-1">
          {isOpen ? (
            <ChevronUpIcon className="w-6 h-6" />
          ) : (
            <ChevronDownIcon className="w-6 h-6" />
          )}
        </div>
      </div>

      {/* Side-by-Side Sensor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <SensorCard title="SENSOR 1" data={sensor1} isExpanded={isOpen} />
        <SensorCard title="SENSOR 2" data={sensor2} isExpanded={isOpen} />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                             SENSOR BOARD CARD                              */
/* -------------------------------------------------------------------------- */

interface SensorCardProps {
  title: string;
  data?: BoardSensors;
  isExpanded: boolean;
}

export const createBitsForCommandEcho = (value?: number): SensorBitFlags => {
  const safeValue = value ?? 0;

  return {
    bBit1: Boolean(safeValue & (1 << 7)), // Bit 7 (MSB / leftmost bit)
    bBit2: Boolean(safeValue & (1 << 6)), // Bit 6
    bBit3: Boolean(safeValue & (1 << 5)), // Bit 5
    bBit4: Boolean(safeValue & (1 << 4)), // Bit 4
    bBit5: Boolean(safeValue & (1 << 3)), // Bit 3
    bBit6: Boolean(safeValue & (1 << 2)), // Bit 2
    bBit7: Boolean(safeValue & (1 << 1)), // Bit 1
    bBit8: Boolean(safeValue & (1 << 0)), // Bit 0 (LSB / rightmost bit)
  };
};

const SensorCard: React.FC<SensorCardProps> = ({ title, data, isExpanded }) => {
  if (!data) {
    return (
      <div className="border border-slate-300 rounded-lg bg-[#F8FAFC] p-3 text-xs text-slate-400 italic">
        {title} Disconnected or Missing Data
      </div>
    );
  }

  return (
    <div className="border border-slate-300 rounded-lg bg-slate-100 overflow-hidden shadow-sm flex flex-col gap-2.5 p-3">
      {/* Header Bar with Larger Font Data */}
      <div className="flex items-center justify-between bg-white border border-slate-300 rounded-lg p-2.5">
        <div className="flex items-center gap-1.5">
          <div className="p-1.5 rounded-md bg-slate-100 text-slate-600">
            <CpuIcon className="w-4 h-4" />
          </div>
          <h3 className="text-[15px] font-semibold text-slate-900 tracking-wider uppercase leading-tight">
            {title}
          </h3>
        </div>

        {/* Header Metadata (Font size boosted to ~15px) */}
        <div className="flex items-center gap-4 text-[14px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-medium text-slate-500">
              Emergency status
            </span>
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                !data.byEmergency ? "bg-red-500" : "bg-emerald-500"
              }`}
            />
          </div>

          <span>
            FW:{" "}
            <strong className="text-slate-800">
              {data.byFwMaj ?? 0}.{data.byFwMin ?? 0}
            </strong>
          </span>

          <span>
            Inc:{" "}
            <strong className="text-slate-800">
              {data.byIncremented ?? 0}
            </strong>
          </span>

          <span>
            Vit:{" "}
            <strong className="text-slate-800">{data.byVitality ?? 0}</strong>
          </span>

          <span className="flex items-center gap-1">
            temp:{" "}
            <strong className="text-slate-800">
              {(data.iThemperature ? data.iThemperature / 100 : 0).toFixed(2)}{" "}
              °C
            </strong>
          </span>
        </div>
      </div>

      {/* Expanded Details Section */}
      {isExpanded && (
        <>
          {/* Primary Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {/* Motion & Vibration */}
            <div className="bg-white border border-slate-300 rounded-lg p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-slate-700 border-b border-slate-300 pb-1">
                <ActivityIcon className="w-4 h-4 text-slate-500" />
                <span className="text-[14px] font-semibold tracking-wider uppercase text-slate-800">
                  MOTION & VIBRATION
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <DataRow
                  label="Accel X"
                  value={`${(data.fAccelerationX ?? 0).toFixed(0)} mg`}
                />
                <DataRow
                  label="Accel Y"
                  value={`${(data.fAccelerationY ?? 0).toFixed(0)} mg`}
                />
                <DataRow
                  label="Accel Z"
                  value={`${(data.fAccelerationZ ?? 0).toFixed(0)} mg`}
                />
                <div className="my-1 border-t border-slate-200" />
                <DataRow
                  label="Avg Accel X"
                  value={`${(data.fAvgAccelerationX ?? 0).toFixed(0)} mg`}
                />
                <DataRow
                  label="Avg Accel Y"
                  value={`${(data.fAvgAccelerationY ?? 0).toFixed(0)} mg`}
                />
                <DataRow
                  label="Avg Accel Z"
                  value={`${(data.fAvgAccelerationZ ?? 0).toFixed(0)} mg`}
                />
              </div>
            </div>

            {/* Electrical & Pressure */}
            <div className="flex flex-col gap-2.5">
              <div className="bg-white border border-slate-300 rounded-lg p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-slate-700 border-b border-slate-300 pb-1">
                  <ZapIcon className="w-4 h-4 text-slate-500" />
                  <span className="text-[14px] font-semibold tracking-wider uppercase text-slate-800">
                    ELECTRICAL
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <DataRow
                    label="24V Current"
                    value={`${(data.iCurrent24 ? data.iCurrent24 / 100 : 0).toFixed(2)} A`}
                  />
                  <DataRow
                    label="24V Tension"
                    value={`${(data.iTension24 ? data.iTension24 / 100 : 0).toFixed(2)} V`}
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-300 rounded-lg p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-slate-700 border-b border-slate-300 pb-1">
                  <GaugeIcon className="w-4 h-4 text-slate-500" />
                  <span className="text-[14px] font-semibold tracking-wider uppercase text-slate-800">
                    PRESSURE
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <DataRow
                    label="Oil Press 1"
                    value={`${(data.iOilPressure1 ? data.iOilPressure1 / 100 : 0).toFixed(2)} bar`}
                  />
                  <DataRow
                    label="Oil Press 2"
                    value={`${(data.iOilPressure2 ? data.iOilPressure2 / 100 : 0).toFixed(2)} bar`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Clean Analog Section */}
          <div className="p-2.5 flex flex-row justify-between items-center border border-slate-300 rounded-lg bg-white">
            <div className="w-1/2 flex items-center gap-3">
              <SlidersIcon className="w-4 h-4 text-slate-500" />
              <span className="text-[14px] font-semibold tracking-wider uppercase text-slate-800">
                ANALOG INPUTS
              </span>
            </div>
            <div className="w-1/2 flex flex-row justify-between gap-5 bg-[#F8FAFC] px-3 py-1 rounded border border-slate-100">
              <DataRow
                label="Analog 1"
                value={`${(data.iAnalog1 ? data.iAnalog1 / 100 : 0).toFixed(2)} V`}
              />
              <DataRow
                label="Analog 2"
                value={`${(data.iAnalog2 ? data.iAnalog2 / 100 : 0).toFixed(2)} V`}
              />
            </div>
          </div>

          {/* Diagnostics Section */}
          <div className="bg-white border border-slate-300 rounded-lg p-2.5 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-slate-700 border-b border-slate-200 pb-1">
              <ShieldCheckIcon className="w-4 h-4 text-slate-500" />
              <span className="text-[14px] font-semibold tracking-wider uppercase text-slate-800">
                STATUS & DIAGNOSTICS
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <CircleBitRow
                label="Command Echo"
                flags={createBitsForCommandEcho(data.byCmdEcho)}
                val={data.byCmdEcho?.toString(2).padStart(8, "0")}
              />
              <CircleBitRow label="Status Flags" flags={data.aryStatusFlags} />
              <CircleBitRow label="DIP Switches" flags={data.aryDipSwitch} />
              <CircleBitRow label="Digital Inputs" flags={data.aryInputs} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                             HELPER COMPONENTS                              */
/* -------------------------------------------------------------------------- */

// Increased value font by 2px (text-[16px]) while preserving the original styling
const DataRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex gap-3 items-center justify-between">
    <span className="text-[14px] text-slate-600 font-medium">{label}</span>
    <span className="text-[16px] font-semibold text-slate-800">{value}</span>
  </div>
);

interface CircleBitRowProps {
  label: string;
  flags?: SensorBitFlags;
  val?: number | string;
}

const CircleBitRow: React.FC<CircleBitRowProps> = ({ label, flags, val }) => {
  const bits = flags ? bitFlagsToArray(flags) : [];

  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <span className="text-[14px] font-medium text-slate-600 min-w-[120px]">
        {label}
      </span>

      {flags ? (
        <div className="flex items-center gap-1.5">
          {bits.map((isOn, idx) => (
            <div
              key={idx}
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white transition-colors ${
                isOn ? "bg-emerald-500" : "bg-slate-300 text-slate-600"
              }`}
              title={`Bit ${idx + 1}: ${isOn ? "True" : "False"}`}
            >
              {idx + 1}
            </div>
          ))}
        </div>
      ) : (
        <span className="text-[16px] font-semibold text-slate-800">
          {val ?? 0}
        </span>
      )}
    </div>
  );
};

export default SensorsStatus;
