import type { Motor } from "../../types/motor";

interface VirtualMotorProps {
  motor: Motor;
}

export function VirtualMotor({ motor }: VirtualMotorProps) {
  return (
    <div className="border-gray-400 p-3">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          Virtual Motor
        </span>

        <span className="h-2 w-2 rounded-full bg-green-600" />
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
