import type { Motor } from "../../types/motor";
import { ServoMotorIcon } from "../../utilits/getIcon";
import { useState } from "react";
interface VirtualMotorProps {
  motor: Motor;
}

export function VirtualMotor({ motor }: VirtualMotorProps) {
  const [enabled, setEnabled] = useState(motor.enabled);
  const handleToggleMotor = () => {
    setEnabled((current) => !current);
  };
  return (
    <div className="border-gray-400 p-3">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[14px] font-semibold uppercase tracking-wider ">
          Virtual Motor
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
          // aria-label={
          //   enabled
          //     ? `Disable motor ${motorNumber}`
          //     : `Enable motor ${motorNumber}`
          // }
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

      {/* Metrics */}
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
