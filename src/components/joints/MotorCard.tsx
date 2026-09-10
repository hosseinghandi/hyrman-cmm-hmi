import { useEffect, useState } from "react";

import { useWritePLC } from "../../hooks/useWritePLC";
import { ServoMotorIcon } from "../../utilits/getIcon";
import type { PlcAxis } from "../../types/JointST";

interface MotorCardProps {
  motorNumber: 1 | 2;
  enableMotor: boolean;
  joint: PlcAxis;
}

export function MotorCard({ motorNumber, enableMotor, joint }: MotorCardProps) {
  const [enabled, setEnabled] = useState(enableMotor);
  const [writing, setWriting] = useState(false);
  const motor = joint;
  const { writePLC } = useWritePLC();

  useEffect(() => {
    setEnabled(enableMotor);
  }, [enableMotor]);

  const handleToggleMotor = async () => {
    if (writing) return;

    const newValue = !enabled;

    setWriting(true);

    const path = motorNumber === 1 ? "gAxis[0].bPowerOn" : "gAxis[1].bPowerOn";

    const success = await writePLC(path, newValue);

    if (success) {
      setEnabled(newValue);
    }

    setWriting(false);
  };

  return (
    <div className="p-3">
      {/* Motor title */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[14px] font-semibold uppercase tracking-wider">
          Motor {motorNumber}
        </span>

        <button
          type="button"
          onClick={handleToggleMotor}
          disabled={writing}
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-md
            transition-all
            duration-150
            hover:scale-105
            cursor-pointer
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
          aria-label={
            enabled
              ? `Disable motor ${motorNumber}`
              : `Enable motor ${motorNumber}`
          }
        >
          <ServoMotorIcon
            online={enabled}
            className="
              transition-transform
              duration-150
              group-hover:scale-110
            "
          />
        </button>
      </div>

      {/* Position */}
      <div className="mb-3">
        <div className="text-[10px] text-gray-500">POSITION</div>

        <div className="text-base font-semibold text-gray-900">
          {motor.rActualPosition.toFixed(4)}°
        </div>
      </div>

      {/* Speed + Current */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-[10px] text-gray-500">SPEED</div>

          <div className="text-xs font-medium text-gray-900">
            {motor.rActualVelocity.toFixed(4)} °/s
          </div>
        </div>

        <div>
          <div className="text-[10px] text-gray-500">CURRENT</div>

          <div className="text-xs font-medium text-gray-900">
            {motor.rIq.toFixed(2)} A
          </div>
        </div>
      </div>
    </div>
  );
}
