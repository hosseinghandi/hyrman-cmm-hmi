import { useEffect, useMemo, useState } from "react";

import type { HistorySample, TrackedAddress } from "../types/dataLogger";

interface HistoryChartProps {
  samples: HistorySample[];
  samplesByAddress?: Record<string, HistorySample[]>;
  addresses?: TrackedAddress[];
  selectedRange: number;
}

interface ChartSeries {
  id: string;
  address: string;
  samples: HistorySample[];
  orderedSamples: HistorySample[];
  actualMin: number;
  actualMax: number;
  average: number;
  color: string;
}

interface HoveredPoint {
  sample: HistorySample;
  x: number;
  y: number;
  color: string;
  seriesId?: string;
  address?: string;
}

interface RenderItem {
  type: "active" | "inactive";
  sample?: HistorySample;
  segment?: { sample: HistorySample; x: number; y: number }[];
  startX: number;
  endX: number;
  width: number;
  startTime: string;
  endTime: string;
}

const COLORS = [
  "#16C69A",
  "#3B82F6",
  "#F59E0B",
  "#8B5CF6",
  "#EF4444",
  "#06B6D4",
  "#EC4899",
  "#84CC16",
];

const COMPACT_BOX_WIDTH = 55; // Slightly wider to fit start & end times neatly

const HistoryChart = ({
  samples,
  samplesByAddress = {},
  addresses = [],
  selectedRange,
}: HistoryChartProps) => {
  const width = 1000;
  const height = 230;

  const groupIds = Object.keys(samplesByAddress);
  const isGroupPresentation = groupIds.length > 0;

  const [selectedSeriesId, setSelectedSeriesId] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<HoveredPoint | null>(null);

  const dataLimit = selectedRange;

  const formatValue = (value: number) => {
    if (!Number.isFinite(value)) return "0";
    if (Math.abs(value) >= 1000) {
      return value.toLocaleString("it-IT", { maximumFractionDigits: 1 });
    }
    return value.toFixed(1);
  };

  const getLeftAxisWidth = (values: number[]) => {
    const longestLabel = values.reduce((longest, value) => {
      const label = formatValue(value);
      return label.length > longest.length ? label : longest;
    }, "");

    return Math.max(48, longestLabel.length * 7 + 12);
  };

  const formatTime = (timestamp: string) =>
    new Date(timestamp).toLocaleTimeString("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Europe/Rome",
    });

  const formatShortTime = (timestamp: string) =>
    new Date(timestamp).toLocaleTimeString("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Europe/Rome",
    });

  const getAddressName = (id: string) => {
    const address = addresses.find((item) => item.id === id);
    return address?.displayName || address?.address || id;
  };

  /*
   * GROUP SERIES
   */
  const groupSeries = useMemo<ChartSeries[]>(() => {
    if (!isGroupPresentation) return [];

    return groupIds
      .map((id, index) => {
        const seriesSamples = samplesByAddress[id] ?? [];
        const orderedSamples = [...seriesSamples]
          .sort((a, b) => a.id - b.id)
          .slice(-dataLimit);

        const activeValues = orderedSamples
          .filter((s) => s.value > 0)
          .map((s) => s.value);

        const actualMin =
          activeValues.length > 0 ? Math.min(...activeValues) : 0;
        const maxValue =
          activeValues.length > 0 ? Math.max(...activeValues) : 1;
        const actualMax = maxValue > 1 ? maxValue + maxValue / 2 : maxValue;

        const average =
          activeValues.length > 0
            ? activeValues.reduce((sum, v) => sum + v, 0) / activeValues.length
            : 0;

        return {
          id,
          address: getAddressName(id),
          samples: orderedSamples,
          orderedSamples,
          actualMin,
          actualMax,
          average,
          color: COLORS[index % COLORS.length],
        };
      })
      .filter((item) => item.samples.length > 0);
  }, [groupIds, samplesByAddress, addresses, isGroupPresentation, dataLimit]);

  useEffect(() => {
    if (!isGroupPresentation || groupSeries.length === 0) {
      setSelectedSeriesId(null);
      return;
    }

    setSelectedSeriesId((current) => {
      const stillExists = groupSeries.some((item) => item.id === current);
      if (stillExists) return current;
      return groupSeries[0].id;
    });
  }, [isGroupPresentation, groupSeries]);

  const selectedSeries =
    groupSeries.find((item) => item.id === selectedSeriesId) ?? groupSeries[0];

  /*
   * SINGLE ADDRESS SAMPLES
   */
  const orderedSamples = useMemo(
    () => [...samples].sort((a, b) => a.id - b.id).slice(-dataLimit),
    [samples, dataLimit],
  );

  const hasData = isGroupPresentation
    ? groupSeries.some((s) => s.orderedSamples.some((smp) => smp.value > 0))
    : orderedSamples.some((smp) => smp.value > 0);

  /*
   * Y-AXIS BOUNDS (CALCULATED ONLY ON ACTIVE VALUES > 0)
   */
  const singleActiveValues = orderedSamples
    .filter((sample) => sample.value > 0)
    .map((sample) => sample.value);

  const singleActualMin =
    singleActiveValues.length > 0 ? Math.min(...singleActiveValues) : 0;
  const singleActualMax =
    singleActiveValues.length > 0 ? Math.max(...singleActiveValues) : 1;

  const singleValueRange = singleActualMax - singleActualMin;
  const singleMargin =
    singleValueRange === 0
      ? Math.max(Math.abs(singleActualMin) * 0.05, 1)
      : singleValueRange * 0.05;

  const singleMinValue = singleActualMin - singleMargin;
  const singleMaxValue = singleActualMax + singleMargin;

  const groupMinValue = selectedSeries?.actualMin ?? 0;
  const groupMaxValue = selectedSeries?.actualMax ?? 1;

  const groupValueRange = groupMaxValue - groupMinValue;
  const groupMargin =
    groupValueRange === 0
      ? Math.max(Math.abs(groupMinValue) * 0.05, 1)
      : groupValueRange * 0.05;

  const groupChartMin = groupMinValue - groupMargin;
  const groupChartMax = groupMaxValue + groupMargin;

  /*
   * LAYOUT GENERATOR: Compresses inactive periods into compact blocks with time range
   */
  const layoutData = useMemo(() => {
    const rawList = isGroupPresentation
      ? (selectedSeries?.orderedSamples ?? [])
      : orderedSamples;

    if (rawList.length === 0) {
      return { renderItems: [], activePoints: [], timeLabels: [] };
    }

    const minVal = isGroupPresentation ? groupChartMin : singleMinValue;
    const maxVal = isGroupPresentation ? groupChartMax : singleMaxValue;

    interface Chunk {
      type: "active" | "inactive";
      samples: HistorySample[];
    }
    const chunks: Chunk[] = [];
    let currentChunk: Chunk | null = null;

    for (const sample of rawList) {
      const type = sample.value > 0 ? "active" : "inactive";
      if (!currentChunk || currentChunk.type !== type) {
        currentChunk = { type, samples: [sample] };
        chunks.push(currentChunk);
      } else {
        currentChunk.samples.push(sample);
      }
    }

    const totalActivePoints = chunks.reduce(
      (acc, c) => (c.type === "active" ? acc + c.samples.length : acc),
      0,
    );
    const inactiveChunkCount = chunks.filter(
      (c) => c.type === "inactive",
    ).length;

    const totalInactiveWidth = inactiveChunkCount * COMPACT_BOX_WIDTH;
    const availableActiveWidth = Math.max(100, width - totalInactiveWidth);

    let currentX = 0;
    const renderItems: RenderItem[] = [];
    const activePoints: HoveredPoint[] = [];
    const rawTimeLabels: { x: number; time: string }[] = [];

    chunks.forEach((chunk) => {
      if (chunk.type === "inactive") {
        const startX = currentX;
        const boxWidth = COMPACT_BOX_WIDTH;
        const endX = startX + boxWidth;

        renderItems.push({
          type: "inactive",
          startX,
          endX,
          width: boxWidth,
          startTime: chunk.samples[0].timestamp,
          endTime: chunk.samples[chunk.samples.length - 1].timestamp,
        });

        currentX = endX;
      } else {
        const startX = currentX;
        const segmentCount = chunk.samples.length;

        const segmentWidth =
          totalActivePoints <= 1
            ? availableActiveWidth
            : ((segmentCount - 1) / Math.max(1, totalActivePoints - 1)) *
              availableActiveWidth;

        const segmentPoints = chunk.samples.map((sample, idx) => {
          const ptX =
            segmentCount === 1
              ? startX + segmentWidth / 2
              : startX + (idx / (segmentCount - 1)) * segmentWidth;

          const ptY =
            height - ((sample.value - minVal) / (maxVal - minVal)) * height;

          const pointObj = { sample, x: ptX, y: ptY };

          activePoints.push({
            sample,
            x: ptX,
            y: ptY,
            color: isGroupPresentation
              ? selectedSeries?.color || "#16C69A"
              : "#16C69A",
          });

          return pointObj;
        });

        renderItems.push({
          type: "active",
          segment: segmentPoints,
          startX,
          endX: startX + segmentWidth,
          width: segmentWidth,
          startTime: chunk.samples[0].timestamp,
          endTime: chunk.samples[chunk.samples.length - 1].timestamp,
        });

        // Time labels for active segments
        rawTimeLabels.push({
          x: startX,
          time: chunk.samples[0].timestamp,
        });
        if (segmentCount > 1) {
          rawTimeLabels.push({
            x: startX + segmentWidth,
            time: chunk.samples[segmentCount - 1].timestamp,
          });
        }

        currentX = startX + segmentWidth;
      }
    });

    // Clean X-axis label spacing (prevent bottom timeline collisions)
    const timeLabels: { x: number; time: string }[] = [];
    let lastX = -Infinity;

    for (const label of rawTimeLabels) {
      if (label.x - lastX >= 75) {
        timeLabels.push(label);
        lastX = label.x;
      }
    }

    return { renderItems, activePoints, timeLabels };
  }, [
    isGroupPresentation,
    selectedSeries,
    orderedSamples,
    singleMinValue,
    singleMaxValue,
    groupChartMin,
    groupChartMax,
  ]);

  /*
   * HOVER DETECTION
   */
  const handleMouseMove = (event: React.MouseEvent<SVGElement>) => {
    if (layoutData.activePoints.length === 0) return;

    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    const mouseX = ((event.clientX - rect.left) / rect.width) * width;

    let closestPoint = layoutData.activePoints[0];
    let minDistance = Math.abs(mouseX - closestPoint.x);

    for (let i = 1; i < layoutData.activePoints.length; i++) {
      const dist = Math.abs(mouseX - layoutData.activePoints[i].x);
      if (dist < minDistance) {
        minDistance = dist;
        closestPoint = layoutData.activePoints[i];
      }
    }

    setHoveredPoint(closestPoint);
  };

  const singleGridValues = [
    singleMaxValue,
    singleActualMin + (singleActualMax - singleActualMin) * 0.8,
    singleActualMin + (singleActualMax - singleActualMin) * 0.6,
    singleActualMin + (singleActualMax - singleActualMin) * 0.4,
    singleActualMin + (singleActualMax - singleActualMin) * 0.2,
    singleMinValue,
  ];

  const groupGridValues = [
    groupChartMax,
    groupMinValue + (groupMaxValue - groupMinValue) * 0.8,
    groupMinValue + (groupMaxValue - groupMinValue) * 0.6,
    groupMinValue + (groupMaxValue - groupMinValue) * 0.4,
    groupMinValue + (groupMaxValue - groupMinValue) * 0.2,
    groupChartMin,
  ];

  const leftAxisValues = isGroupPresentation
    ? groupGridValues
    : singleGridValues;
  const leftAxisWidth = getLeftAxisWidth(leftAxisValues);

  const getTooltipLeft = () => {
    if (!hoveredPoint) return "50%";
    const percentage = (hoveredPoint.x / width) * 100;
    if (percentage < 12) return "12%";
    if (percentage > 88) return "88%";
    return `${percentage}%`;
  };

  if (!hasData) {
    return (
      <div className="flex h-[280px] w-full flex-col items-center justify-center rounded-lg border border-[#D7DDE2] bg-white p-6 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-[#17202B]">
          Machine Inactive
        </h3>
        <p className="mt-1 max-w-sm text-xs text-[#718091]">
          No active operations recorded during this time frame.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#D7DDE2] bg-white p-4">
      <div className="relative w-full">
        <div className="relative" style={{ height: "260px" }}>
          {/* Y-AXIS & GRID LINES */}
          <div className="absolute inset-0 flex flex-col justify-between pb-7 pt-2">
            {(isGroupPresentation ? groupGridValues : singleGridValues).map(
              (value, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span
                    className="shrink-0 text-right text-xs text-[#718091]"
                    style={{ width: `${leftAxisWidth}px` }}
                  >
                    {formatValue(value)}
                  </span>
                  <div className="h-px flex-1 bg-[#EEF1F3]" />
                </div>
              ),
            )}
          </div>

          {/* MAIN CHART SVG AREA */}
          <div
            className="absolute bottom-7 top-1 right-0"
            style={{ left: `${leftAxisWidth + 12}px` }}
          >
            <svg
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible cursor-pointer"
              onMouseLeave={() => setHoveredPoint(null)}
              onMouseMove={handleMouseMove}
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#20C89C" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#20C89C" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* RENDER INACTIVE BOXES & ACTIVE LINES */}
              {layoutData.renderItems.map((item, idx) => {
                if (item.type === "inactive") {
                  const startTimeStr = formatShortTime(item.startTime);
                  const endTimeStr = formatShortTime(item.endTime);
                  const timeRangeStr = `${startTimeStr} - ${endTimeStr}`;

                  return (
                    <g key={`inactive-box-${idx}`}>
                      <text
                        x={-(height / 2)}
                        y={item.startX + item.width / 2 - 5}
                        transform="rotate(-90)"
                        textAnchor="middle"
                        fill="#000000"
                        fontSize="12"
                        fontWeight="400"
                        pointerEvents="none"
                      >
                        MACHINE INACTIVE
                      </text>
                      <text
                        x={-(height / 2)}
                        y={item.startX + item.width / 2 + 8}
                        transform="rotate(-90)"
                        textAnchor="middle"
                        fill="#000000"
                        fontSize="10"
                        fontWeight="500"
                        pointerEvents="none"
                      >
                        {timeRangeStr}
                      </text>

                      <rect
                        x={item.startX}
                        y={0}
                        width={"2px"}
                        height={height}
                        fill="#661313"
                        stroke="#661313"
                        strokeWidth="1"
                        rx="3"
                        pointerEvents="none"
                      />
                    </g>
                  );
                }

                if (item.type === "active" && item.segment) {
                  const linePoints = item.segment
                    .map((pt) => `${pt.x},${pt.y}`)
                    .join(" ");
                  const firstPt = item.segment[0];
                  const lastPt = item.segment[item.segment.length - 1];
                  const areaPoints = `${firstPt.x},${height} ${linePoints} ${lastPt.x},${height}`;
                  const color = isGroupPresentation
                    ? selectedSeries?.color || "#16C69A"
                    : "#16C69A";

                  return (
                    <g key={`active-seg-${idx}`}>
                      {!isGroupPresentation && (
                        <polygon
                          points={areaPoints}
                          fill="url(#chartGradient)"
                          pointerEvents="none"
                        />
                      )}
                      <polyline
                        points={linePoints}
                        fill="none"
                        stroke={color}
                        strokeWidth="2.5"
                        vectorEffect="non-scaling-stroke"
                        pointerEvents="none"
                      />
                    </g>
                  );
                }

                return null;
              })}

              {/* HOVER VERTICAL GUIDE */}
              {hoveredPoint && (
                <line
                  x1={hoveredPoint.x}
                  x2={hoveredPoint.x}
                  y1={0}
                  y2={height}
                  stroke="#000000"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
              )}
            </svg>

            {/* HOVER POINT DOT */}
            {hoveredPoint && (
              <div
                className="pointer-events-none absolute z-20 h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2px] border-black bg-black"
                style={{
                  left: `${(hoveredPoint.x / width) * 100}%`,
                  top: `${(hoveredPoint.y / height) * 100}%`,
                }}
              />
            )}

            {/* TOOLTIP */}
            {hoveredPoint && (
              <div
                className="pointer-events-none absolute top-30 z-30 min-w-fit -translate-x-1/2 rounded-lg border border-[#D7DDE2] bg-white px-3 py-2 shadow-lg"
                style={{ left: getTooltipLeft() }}
              >
                {isGroupPresentation && hoveredPoint.address && (
                  <div className="mb-1 truncate text-xs font-semibold text-[#17202B]">
                    {hoveredPoint.address}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#17202B]">
                    {formatValue(hoveredPoint.sample.value)}
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-[#718091]">
                  {formatTime(hoveredPoint.sample.timestamp)}
                </div>
              </div>
            )}
          </div>

          {/* CLEAN X-AXIS TIME LABELS FOR ACTIVE PERIODS */}
          <div
            className="absolute bottom-0 right-0 h-5 overflow-hidden"
            style={{ left: `${leftAxisWidth + 12}px` }}
          >
            {layoutData.timeLabels.map((lbl, idx) => {
              const leftPercent = (lbl.x / width) * 100;
              return (
                <span
                  key={`label-${idx}`}
                  className="absolute text-[10px] text-[#718091] whitespace-nowrap"
                  style={{
                    left: `${leftPercent}%`,
                    transform:
                      leftPercent < 5
                        ? "translateX(0%)"
                        : leftPercent > 95
                          ? "translateX(-100%)"
                          : "translateX(-50%)",
                  }}
                >
                  {formatTime(lbl.time)}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* GROUP LEGEND */}
      {isGroupPresentation && (
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {groupSeries.map((item) => {
            const isSelected = selectedSeriesId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedSeriesId(item.id)}
                className={`min-w-0 rounded-md border px-2.5 py-1.5 text-left transition-all ${
                  isSelected
                    ? "bg-white shadow-sm"
                    : "bg-[#FAFBFB] opacity-50 hover:opacity-80"
                }`}
                style={{ borderColor: isSelected ? item.color : "#D7DDE2" }}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="h-1.5 w-6 shrink-0 rounded-full"
                    style={{
                      backgroundColor: item.color,
                      opacity: isSelected ? 1 : 0.65,
                    }}
                  />
                  <span
                    className={`truncate text-[14px] ${isSelected ? "font-semibold text-[#17202B]" : "font-medium text-[#526577]"}`}
                    title={item.address}
                  >
                    {item.address}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 pl-7 text-[11px] leading-3 text-[#718091]">
                  <span>Min: {formatValue(item.actualMin)}</span>
                  <span>Max: {formatValue(item.actualMax)}</span>
                  <span>Avg: {formatValue(item.average)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistoryChart;
