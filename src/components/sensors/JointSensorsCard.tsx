import React from "react";
import type { BoardSensors } from "../../types/SensorsST";
import { SensorCard } from "./SensorCard";

interface JointSensorsCardProps {
  label: string;
  sensor1?: BoardSensors;
  sensor2?: BoardSensors;
}

export const JointSensorsCard: React.FC<JointSensorsCardProps> = ({
  label,
  sensor1,
  sensor2,
}) => {
  return (
    <div className="bg-[#F8FAFC] border border-[#D7DDE2] rounded-xl p-3 sm:p-4 shadow-xs text-[#17202B] flex flex-col flex-1 h-full gap-3 overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-row items-center justify-between pb-2 border-b border-[#D7DDE2] shrink-0">
        <div className="px-3 py-1 bg-white border border-[#D7DDE2] rounded-lg text-xs font-bold text-[#17202B] tracking-wider uppercase flex items-center gap-2 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-[#16C69A] animate-pulse" />
          {label}
        </div>
      </div>

      {/* Side-by-Side Sensor Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5 flex-1 min-h-0 items-stretch">
        <SensorCard title="SENSOR 1" data={sensor1} />
        <SensorCard title="SENSOR 2" data={sensor2} />
      </div>
    </div>
  );
};
