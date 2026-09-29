import React from "react";
import { ChevronDownIcon } from "../../utilits/getIcon";

export interface JointItem {
  id: string | number;
  label: string;
}

interface SensorSidebarProps {
  jointsList: JointItem[];
  selectedJointId: string | number | null;
  onSelectJoint: (id: string | number) => void;
}

export const SensorSidebar: React.FC<SensorSidebarProps> = ({
  jointsList,
  selectedJointId,
  onSelectJoint,
}) => {
  return (
    <div className="w-full md:w-64 shrink-0 bg-[#F8FAFC] border border-[#D7DDE2] rounded-xl p-3 shadow-xs flex flex-col gap-2">
      <div className="px-2 py-1 text-xs font-semibold tracking-wider text-[#526577] uppercase border-b border-[#D7DDE2]/60 mb-1">
        Joint Selection
      </div>
      <div className="flex flex-col gap-1.5 overflow-y-auto flex-1">
        {jointsList.map((joint) => {
          const isSelected = joint.id === selectedJointId;
          return (
            <button
              key={joint.id}
              onClick={() => onSelectJoint(joint.id)}
              type="button"
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                isSelected
                  ? "bg-[#E6F8F3] border-[#80E2BF] text-[#17202B] font-semibold shadow-2xs"
                  : "bg-white border-[#D7DDE2] text-[#526577] hover:border-[#16C69A] hover:text-[#17202B]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`${isSelected ? "text-[#16C69A]" : "text-[#718091]"}`}
                >
                  {joint.label}
                </span>
              </div>
              <ChevronDownIcon
                className={`w-4 h-4 -rotate-90 transition-transform ${
                  isSelected ? "text-[#16C69A]" : "text-[#A0AEC0]"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
