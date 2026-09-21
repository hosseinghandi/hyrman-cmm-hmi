import type { HistorySample } from "../types/dataLogger";

interface HistoryChartProps {
  samples: HistorySample[];
}

const HistoryChart = ({ samples }: HistoryChartProps) => {
  const width = 1000;
  const height = 230;

  const minValue = 20;
  const maxValue = 60;

  const points = samples.map((sample, index) => {
    const x =
      samples.length === 1 ? width / 2 : (index / (samples.length - 1)) * width;

    const y =
      height - ((sample.value - minValue) / (maxValue - minValue)) * height;

    return `${x},${y}`;
  });

  const line = points.join(" ");

  const area = `
    0,${height}
    ${line}
    ${width},${height}
  `;

  return (
    <div className="rounded-lg border border-[#D7DDE2] bg-white p-4">
      <div className="relative h-[250px] w-full overflow-hidden">
        {/* GRID */}
        <div className="absolute inset-0 flex flex-col justify-between py-1">
          {[60, 50, 40, 30, 20].map((value) => (
            <div key={value} className="flex items-center gap-3">
              <span className="w-5 text-xs text-[#718091]">{value}</span>

              <div className="h-px flex-1 bg-[#EEF1F3]" />
            </div>
          ))}
        </div>

        {/* CHART */}
        <div className="absolute bottom-7 left-8 right-0 top-1">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#20C89C" stopOpacity="0.22" />

                <stop offset="100%" stopColor="#20C89C" stopOpacity="0" />
              </linearGradient>
            </defs>

            <polygon points={area} fill="url(#chartGradient)" />

            <polyline
              points={line}
              fill="none"
              stroke="#16C69A"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />

            {samples.length > 0 && (
              <circle
                cx={
                  ((samples.length - 1) / Math.max(samples.length - 1, 1)) *
                  width
                }
                cy={
                  height -
                  ((samples[samples.length - 1].value - minValue) /
                    (maxValue - minValue)) *
                    height
                }
                r="6"
                fill="#16C69A"
                stroke="white"
                strokeWidth="2"
              />
            )}
          </svg>
        </div>

        {/* X AXIS */}
        <div className="absolute bottom-0 left-8 right-0 flex justify-between">
          {[
            "10:45:00",
            "10:45:10",
            "10:45:20",
            "10:45:30",
            "10:45:40",
            "10:45:50",
            "10:46:00",
          ].map((time) => (
            <span key={time} className="text-xs text-[#718091]">
              {time}
            </span>
          ))}
        </div>

        {/* UNIT */}
        <span className="absolute left-8 top-1 text-xs text-[#718091]">°C</span>
      </div>
    </div>
  );
};

export default HistoryChart;
