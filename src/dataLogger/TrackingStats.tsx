import type { TrackingStats as TrackingStatsType } from "../types/dataLogger";

interface TrackingStatsProps {
  stats: TrackingStatsType;
}

const TrackingStats = ({ stats }: TrackingStatsProps) => {
  const cards = [
    {
      label: "Current",
      value: stats.currentValue.toFixed(1),
    },
    {
      label: "Minimum",
      value: stats.minimum.toFixed(1),
    },
    {
      label: "Maximum",
      value: stats.maximum.toFixed(1),
    },
    {
      label: "Samples",
      value: stats.totalSamples.toLocaleString(),
    },
  ];

  return (
    <div className="mt-3 grid grid-cols-4 gap-2 border-t border-[#E7EBEE] pt-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="min-w-0 rounded-md bg-[#F7F9FA] px-2 py-2"
        >
          <p className="truncate text-[10px] font-medium text-[#8A97A5]">
            {card.label}
          </p>

          <p className="mt-1 truncate text-[12px] font-semibold text-[#17202B]">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
};

export default TrackingStats;
