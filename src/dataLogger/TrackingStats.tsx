import type { TrackingStats as TrackingStatsType } from "../types/dataLogger";

interface TrackingStatsProps {
  stats: TrackingStatsType;
}

const TrackingStats = ({ stats }: TrackingStatsProps) => {
  const cards = [
    {
      label: "Current Value",
      value: `${stats.currentValue.toFixed(1)} °C`,
      icon: "♨",
    },
    {
      label: "Minimum",
      value: `${stats.minimum.toFixed(1)} °C`,
      icon: "↑",
    },
    {
      label: "Maximum",
      value: `${stats.maximum.toFixed(1)} °C`,
      icon: "↓",
    },
    {
      label: "Total Samples",
      value: stats.totalSamples.toLocaleString(),
      icon: "▦",
    },
    {
      label: "Database Size",
      value: `${stats.databaseSize.toFixed(2)} MB`,
      icon: "▤",
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="
            flex h-[82px] items-center gap-4
            rounded-lg border border-[#D7DDE2]
            bg-white px-4
          "
        >
          <div
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-full bg-[#F1F4F6]
              text-xl text-[#607284]
            "
          >
            {card.icon}
          </div>

          <div className="min-w-0">
            <p className="whitespace-nowrap text-xs text-[#718091]">
              {card.label}
            </p>

            <p className="mt-1 whitespace-nowrap text-lg font-semibold text-[#17202B]">
              {card.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrackingStats;
