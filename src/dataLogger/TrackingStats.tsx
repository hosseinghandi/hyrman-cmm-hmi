import type { TrackingStats as TrackingStatsType } from "../types/dataLogger";

interface TrackingStatsProps {
  stats: TrackingStatsType;
}

const TrackingStats = ({ stats }: TrackingStatsProps) => {
  const cards = [
    {
      label: "Current Value",
      value: `${stats.currentValue.toFixed(1)} °C`,
    },
    {
      label: "Minimum",
      value: `${stats.minimum.toFixed(1)} °C`,
    },
    {
      label: "Maximum",
      value: `${stats.maximum.toFixed(1)} °C`,
    },
    {
      label: "Total Samples",
      value: stats.totalSamples.toLocaleString(),
    },
  ];

  return (
    <div className="flex flxex-row gap-2">
      {cards.map((card) => (
        <div
          key={card.label}
          className="
            flex h-fit p-1 w-fit items-center gap-4
            rounded-lg border border-[#D7DDE2]
            bg-white px-4
          "
        >
          <div className="min-w-0">
            <p className="whitespace-nowrap text-[12px] text-[#718091]">
              {card.label}
            </p>

            <p className="mt-1 whitespace-nowrap text-[12px]  font-semibold text-[#17202B]">
              {card.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrackingStats;
