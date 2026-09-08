import { useState } from "react";

import type { Motor } from "../../types/motor";
import { ServoMotorIcon } from "../../utilits/getIcon";

interface MotorCardProps {
  motorNumber: 1 | 2;
  motor: Motor;
}

export function MotorCard({ motorNumber, motor }: MotorCardProps) {
  const [enabled, setEnabled] = useState(motor.enabled);

  const handleToggleMotor = () => {
    setEnabled((current) => !current);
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
          {motor.position.toFixed(1)}°
        </div>
      </div>

      {/* Speed + Current */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-[10px] text-gray-500">SPEED</div>

          <div className="text-xs font-medium text-gray-900">
            {motor.speed.toFixed(1)}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-gray-500">CURRENT</div>

          <div className="text-xs font-medium text-gray-900">
            {motor.current.toFixed(3)} A
          </div>
        </div>
      </div>
    </div>
  );
}
