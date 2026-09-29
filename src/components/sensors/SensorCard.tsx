import React from "react";
import type { BoardSensors, SensorBitFlags } from "../../types/SensorsST";
import {
  ActivityIcon,
  CpuIcon,
  GaugeIcon,
  ShieldCheckIcon,
  SlidersIcon,
  ZapIcon,
} from "../../utilits/getIcon";

export interface SensorCardProps {
  title: string;
  data?: BoardSensors;
}

interface CircleBitRowProps {
  label: string;
  flags?: SensorBitFlags;
  val?: number | string;
}

interface SectionContainerProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}

interface DataRowProps {
  label: string;
  value: string;
}

/* -------------------------------------------------------------------------- */
/*                              HELPER FUNCTIONS                              */
/* -------------------------------------------------------------------------- */

export const bitFlagsToArray = (flags?: SensorBitFlags): boolean[] => {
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

export const createBitsForCommandEcho = (value?: number): SensorBitFlags => {
  const safeValue = value ?? 0;

  return {
    bBit1: Boolean(safeValue & (1 << 7)),
    bBit2: Boolean(safeValue & (1 << 6)),
    bBit3: Boolean(safeValue & (1 << 5)),
    bBit4: Boolean(safeValue & (1 << 4)),
    bBit5: Boolean(safeValue & (1 << 3)),
    bBit6: Boolean(safeValue & (1 << 2)),
    bBit7: Boolean(safeValue & (1 << 1)),
    bBit8: Boolean(safeValue & (1 << 0)),
  };
};

/* -------------------------------------------------------------------------- */
/*                              HELPER COMPONENTS                             */
/* -------------------------------------------------------------------------- */

const SectionContainer: React.FC<SectionContainerProps> = ({
  icon: Icon,
  title,
  children,
}) => (
  <div className="flex flex-col gap-1.5 min-w-0">
    <div className="flex items-center gap-1.5 min-w-0">
      <Icon className="w-4 h-4 text-[#16C69A] shrink-0" />

      <span className="text-[12px] sm:text-[13px] font-semibold tracking-wide uppercase text-[#526577] truncate">
        {title}
      </span>
    </div>

    {children}
  </div>
);

const DataRow: React.FC<DataRowProps> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 min-w-0 leading-6">
    <span className="text-[12px] text-[#718091] font-medium truncate">
      {label}
    </span>

    <span className="text-[12px] font-semibold text-[#17202B] font-mono tabular-nums whitespace-nowrap">
      {value}
    </span>
  </div>
);

/* -------------------------------------------------------------------------- */
/*                              BIT ROW                                        */
/* -------------------------------------------------------------------------- */

const CircleBitRow: React.FC<CircleBitRowProps> = ({ label, flags, val }) => {
  const bits = flags ? bitFlagsToArray(flags) : [];

  return (
    <div className="flex items-center gap-4 py-1 w-full min-w-0">
      {/* Label */}
      <span className="text-[12px] sm:text-[13px] font-medium text-[#526577] w-[105px] sm:w-[120px] shrink-0 truncate">
        {label}
      </span>

      {flags ? (
        <div
          className="
            flex
            items-center
            justify-end
            gap-2
            flex-1
            min-w-0
            overflow-hidden
          "
        >
          {bits.map((isOn, idx) => (
            <div
              key={idx}
              className={`
                w-6 h-6
                rounded-full
                flex items-center justify-center
                text-[10px]
                font-bold
                transition-all
                shrink-0
                ${
                  isOn
                    ? "bg-[#16C69A] text-white shadow-sm"
                    : "bg-[#E2E8F0] text-[#718091]"
                }
              `}
              title={`Bit ${idx + 1}: ${isOn ? "True" : "False"}`}
            >
              {idx + 1}
            </div>
          ))}
        </div>
      ) : (
        <span className="text-[12px] font-semibold text-[#17202B] font-mono">
          {val ?? 0}
        </span>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                               MAIN COMPONENT                               */
/* -------------------------------------------------------------------------- */

export const SensorCard: React.FC<SensorCardProps> = ({ title, data }) => {
  if (!data) {
    return (
      <div className="border border-dashed border-[#D7DDE2] rounded-xl bg-white p-6 text-center text-sm text-[#718091] italic shadow-2xs">
        {title} Disconnected or Missing Data
      </div>
    );
  }

  const isEmergencyActive = !data.byEmergency;

  return (
    <div
      className="
        border border-[#D7DDE2]
        rounded-xl
        bg-white
        overflow-hidden
        shadow-2xs
        flex flex-col
        gap-3
        p-3
        min-w-0
        hover:border-[#CBD5E1]
        transition-all
      "
    >
      {/* ------------------------------------------------------------------ */}
      {/* HEADER                                                              */}
      {/* ------------------------------------------------------------------ */}

      <div
        className="
          flex flex-col
          xl:flex-row
          xl:items-center
          justify-between
          gap-2.5
          bg-[#F8FAFC]
          border border-gray-300
          rounded-lg
          p-2.5
          shrink-0
          min-w-0
        "
      >
        {/* Sensor title */}
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="
              p-1.5
              rounded-md
              bg-white
              border border-gray-300
              text-[#16C69A]
              shadow-2xs
              shrink-0
            "
          >
            <CpuIcon className="w-4 h-4" />
          </div>

          <h3 className="text-[14px] sm:text-[15px] font-bold text-[#17202B] tracking-wide uppercase truncate">
            {title}
          </h3>
        </div>

        {/* Header badges */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] min-w-0">
          {/* Status */}
          <div
            className={`
              flex items-center gap-1
              px-2.5 py-1
              rounded-full
              border
              font-medium
              whitespace-nowrap
              ${
                isEmergencyActive
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-[#E6F8F3] border-[#80E2BF] text-[#0D6E53]"
              }
            `}
          >
            <span
              className={`
                w-1.5 h-1.5
                rounded-full
                ${isEmergencyActive ? "bg-red-500" : "bg-[#16C69A]"}
              `}
            />

            {isEmergencyActive ? "Emergency" : "Normal"}
          </div>

          {/* Firmware */}
          <div className="bg-white border border-gray-300 px-2.5 py-1 rounded-md text-[#526577] font-medium shadow-2xs whitespace-nowrap">
            FW:{" "}
            <span className="text-[#17202B] font-semibold">
              {data.byFwMaj ?? 0}.{data.byFwMin ?? 0}
            </span>
          </div>

          {/* Temperature */}
          <div className="bg-white border border-gray-300 px-2.5 py-1 rounded-md text-[#526577] font-medium shadow-2xs whitespace-nowrap">
            Temp:{" "}
            <span className="text-[#17202B] font-semibold">
              {(data.iThemperature ? data.iThemperature / 100 : 0).toFixed(1)}{" "}
              °C
            </span>
          </div>

          {/* Increment */}
          <div className="bg-white border border-gray-300 px-2.5 py-1 rounded-md text-[#526577] font-medium shadow-2xs whitespace-nowrap">
            Inc:{" "}
            <span className="text-[#17202B] font-semibold">
              {data.byIncremented ?? 0}
            </span>
          </div>

          {/* Vitality */}
          <div className="bg-white border border-gray-300 px-2.5 py-1 rounded-md text-[#526577] font-medium shadow-2xs whitespace-nowrap">
            Vitality:{" "}
            <span className="text-[#17202B] font-bold">
              {data.byVitality ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* METRICS                                                             */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex flex-col gap-3 min-w-0">
        {/* ================================================================ */}
        {/* MOTION & ACCELERATION                                           */}
        {/* ================================================================ */}

        <SectionContainer icon={ActivityIcon} title="Motion & Acceleration">
          <div
            className="
              grid
              grid-cols-2
              gap-3
              p-3
              bg-[#F8FAFC]
              rounded-lg
              border border-[#F1F5F9]
              min-w-0
            "
          >
            {/* Real-time */}
            <div className="flex flex-col gap-1.5 min-w-0">
              <span className="text-[11px] font-semibold text-[#718091] uppercase tracking-wide">
                Real-time (mg)
              </span>

              <DataRow
                label="X Axis"
                value={(data.fAccelerationX ?? 0).toFixed(0)}
              />

              <DataRow
                label="Y Axis"
                value={(data.fAccelerationY ?? 0).toFixed(0)}
              />

              <DataRow
                label="Z Axis"
                value={(data.fAccelerationZ ?? 0).toFixed(0)}
              />
            </div>

            {/* Average */}
            <div className="flex flex-col gap-1.5 border-l border-gray-300 pl-4 min-w-0">
              <span className="text-[11px] font-semibold text-[#718091] uppercase tracking-wide">
                Average (mg)
              </span>

              <DataRow
                label="Avg X"
                value={(data.fAvgAccelerationX ?? 0).toFixed(0)}
              />

              <DataRow
                label="Avg Y"
                value={(data.fAvgAccelerationY ?? 0).toFixed(0)}
              />

              <DataRow
                label="Avg Z"
                value={(data.fAvgAccelerationZ ?? 0).toFixed(0)}
              />
            </div>
          </div>
        </SectionContainer>

        {/* ================================================================ */}
        {/* ELECTRICAL + PRESSURE                                            */}
        {/* ================================================================ */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
          {/* Electrical */}
          <SectionContainer icon={ZapIcon} title="Electrical">
            <div
              className="
                flex flex-col
                gap-1.5
                p-3
                bg-[#F8FAFC]
                rounded-lg
                border border-[#F1F5F9]
              "
            >
              <DataRow
                label="24V Current"
                value={`${(data.iCurrent24 ? data.iCurrent24 / 100 : 0).toFixed(
                  2,
                )} A`}
              />

              <DataRow
                label="24V Voltage"
                value={`${(data.iTension24 ? data.iTension24 / 100 : 0).toFixed(
                  2,
                )} V`}
              />
            </div>
          </SectionContainer>

          {/* Pressure */}
          <SectionContainer icon={GaugeIcon} title="Pressure">
            <div
              className="
                flex flex-col
                gap-1.5
                p-3
                bg-[#F8FAFC]
                rounded-lg
                border border-[#F1F5F9]
              "
            >
              <DataRow
                label="Oil Press 1"
                value={`${(data.iOilPressure1
                  ? data.iOilPressure1 / 100
                  : 0
                ).toFixed(2)} bar`}
              />

              <DataRow
                label="Oil Press 2"
                value={`${(data.iOilPressure2
                  ? data.iOilPressure2 / 100
                  : 0
                ).toFixed(2)} bar`}
              />
            </div>
          </SectionContainer>
        </div>

        {/* ================================================================ */}
        {/* ANALOG INPUTS                                                    */}
        {/* ================================================================ */}

        <SectionContainer icon={SlidersIcon} title="Analog Inputs">
          <div
            className="
              grid
              grid-cols-2
              gap-4
              p-3
              bg-[#F8FAFC]
              rounded-lg
              border border-[#F1F5F9]
              min-w-0
            "
          >
            <DataRow
              label="Analog 1"
              value={`${(data.iAnalog1 ? data.iAnalog1 / 100 : 0).toFixed(
                2,
              )} V`}
            />

            <DataRow
              label="Analog 2"
              value={`${(data.iAnalog2 ? data.iAnalog2 / 100 : 0).toFixed(
                2,
              )} V`}
            />
          </div>
        </SectionContainer>

        {/* ================================================================ */}
        {/* STATUS & DIAGNOSTICS                                             */}
        {/* ================================================================ */}

        <SectionContainer icon={ShieldCheckIcon} title="Status & Diagnostics">
          <div
            className="
              flex flex-col
              gap-2
              p-3
              bg-[#F8FAFC]
              rounded-lg
              border border-[#F1F5F9]
              overflow-hidden
              min-w-0
            "
          >
            <CircleBitRow
              label="Command Echo"
              flags={createBitsForCommandEcho(data.byCmdEcho)}
            />

            <CircleBitRow label="Status Flags" flags={data.aryStatusFlags} />

            <CircleBitRow label="DIP Switches" flags={data.aryDipSwitch} />

            <CircleBitRow label="Digital Inputs" flags={data.aryInputs} />
          </div>
        </SectionContainer>
      </div>
    </div>
  );
};

export default SensorCard;
