import React, { useState, useEffect } from "react";
import type { SensorsST, BoardSensors } from "../../types/SensorsST";
import { SensorSidebar } from "./SensorSidebar";
import type { JointItem } from "./SensorSidebar";
import { JointSensorsCard } from "./JointSensorsCard";

export interface SensorsStatusProps {
  sensorsData?: SensorsST | SensorsST[] | Record<string, SensorsST | unknown>;
  connected?: boolean;
}

interface ParsedJointItem extends JointItem {
  board1?: BoardSensors;
  board2?: BoardSensors;
}

const parseJointsData = (
  data?: SensorsST | SensorsST[] | Record<string, unknown>,
): ParsedJointItem[] => {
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
    const joints: ParsedJointItem[] = [];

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
  const [selectedJointId, setSelectedJointId] = useState<
    string | number | null
  >(null);

  useEffect(() => {
    if (jointsList.length > 0 && selectedJointId === null) {
      setSelectedJointId(jointsList[0].id);
    }
  }, [jointsList, selectedJointId]);

  if (jointsList.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-center text-[#718091] bg-white border border-[#D7DDE2] rounded-xl shadow-xs">
        No joint sensor data available.
      </div>
    );
  }

  const activeJoint =
    jointsList.find((j) => j.id === selectedJointId) || jointsList[0];

  return (
    <div className="w-full flex h-[calc(100vh-8rem)] min-h-0 overflow-hidden select-none flex-col md:flex-row gap-4 items-stretch bg-transparent p-0">
      {/* Sidebar */}
      <SensorSidebar
        jointsList={jointsList}
        selectedJointId={activeJoint.id}
        onSelectJoint={setSelectedJointId}
      />

      {/* Main Content Area */}
      <div className="flex-1 w-full h-full flex flex-col min-w-0">
        <JointSensorsCard
          key={activeJoint.id}
          label={activeJoint.label}
          sensor1={activeJoint.board1}
          sensor2={activeJoint.board2}
        />
      </div>
    </div>
  );
};

export default SensorsStatus;
