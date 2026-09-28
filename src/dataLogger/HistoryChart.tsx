import { useEffect, useMemo, useRef, useState } from "react";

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

  const fixedXAxisSamples = useRef<HistorySample[]>([]);
  const firstSampleIdRef = useRef<number | null>(null);

  const formatValue = (value: number) => {
    if (!Number.isFinite(value)) {
      return "0";
    }

    if (Math.abs(value) >= 1000) {
      return value.toLocaleString("it-IT", {
        maximumFractionDigits: 1,
      });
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

  const getAddressName = (id: string) => {
    const address = addresses.find((item) => item.id === id);

    return address?.displayName || address?.address || id;
  };

  /*
   * GROUP SERIES
   */
  const groupSeries = useMemo<ChartSeries[]>(() => {
    if (!isGroupPresentation) {
      return [];
    }

    return groupIds
      .map((id, index) => {
        const seriesSamples = samplesByAddress[id] ?? [];

        const orderedSamples = [...seriesSamples]
          .sort((a, b) => a.id - b.id)
          .slice(-dataLimit);

        const values = orderedSamples.map((sample) => sample.value);

        const actualMin = 0;

        const maxValue = values.length > 0 ? Math.max(...values) : 1;

        const actualMax = maxValue > 1 ? maxValue + maxValue / 2 : maxValue;

        const average =
          values.length > 0
            ? values.reduce((sum, value) => sum + value, 0) / values.length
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

  /*
   * FIRST GROUP ITEM IS SELECTED BY DEFAULT
   */
  useEffect(() => {
    if (!isGroupPresentation || groupSeries.length === 0) {
      setSelectedSeriesId(null);
      return;
    }

    setSelectedSeriesId((current) => {
      const stillExists = groupSeries.some((item) => item.id === current);

      if (stillExists) {
        return current;
      }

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

  /*
   * CHECK IF THERE IS ANY DATA TO SHOW
   */
  const hasData = isGroupPresentation
    ? groupSeries.length > 0
    : orderedSamples.length > 0;

  /*
   * KEEP SINGLE-ADDRESS X AXIS STABLE
   */
  useEffect(() => {
    if (isGroupPresentation) {
      return;
    }

    if (orderedSamples.length === 0) {
      fixedXAxisSamples.current = [];
      firstSampleIdRef.current = null;
      return;
    }

    const firstSample = orderedSamples[0];

    if (firstSampleIdRef.current !== firstSample.id) {
      firstSampleIdRef.current = firstSample.id;

      const numberOfLabels = Math.min(7, orderedSamples.length);

      if (numberOfLabels === 1) {
        fixedXAxisSamples.current = [orderedSamples[0]];
        return;
      }

      const historicalLabelCount = numberOfLabels - 1;

      const historicalLabels = Array.from(
        { length: historicalLabelCount },
        (_, index) => {
          const sampleIndex = Math.round(
            (index / (historicalLabelCount - 1)) * (orderedSamples.length - 1),
          );

          return orderedSamples[sampleIndex];
        },
      );

      fixedXAxisSamples.current = historicalLabels;
    }
  }, [orderedSamples, isGroupPresentation]);

  /*
   * SINGLE ADDRESS Y AXIS
   */
  const singleValues = orderedSamples.map((sample) => sample.value);

  const singleActualMin =
    singleValues.length > 0 ? Math.min(...singleValues) : 0;

  const singleActualMax =
    singleValues.length > 0 ? Math.max(...singleValues) : 1;

  const singleValueRange = singleActualMax - singleActualMin;

  const singleMargin =
    singleValueRange === 0
      ? Math.max(Math.abs(singleActualMin) * 0.05, 1)
      : singleValueRange * 0.05;

  const singleMinValue = singleActualMin - singleMargin;

  const singleMaxValue = singleActualMax + singleMargin;

  /*
   * SELECTED GROUP SERIES CONTROLS THE LEFT Y AXIS
   */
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
   * SINGLE ADDRESS POINTS
   */
  const singlePoints = orderedSamples.map((sample, index) => {
    const x =
      orderedSamples.length === 1
        ? width / 2
        : (index / (orderedSamples.length - 1)) * width;

    const y =
      height -
      ((sample.value - singleMinValue) / (singleMaxValue - singleMinValue)) *
        height;

    return `${x},${y}`;
  });

  const singleLine = singlePoints.join(" ");

  const singleArea =
    orderedSamples.length > 0
      ? `0,${height} ${singleLine} ${width},${height}`
      : "";

  /*
   * GROUP LINE POINTS
   */
  const getGroupPoints = (item: ChartSeries) => {
    const range = item.actualMax - item.actualMin;

    const margin =
      range === 0 ? Math.max(Math.abs(item.actualMin) * 0.05, 1) : range * 0.05;

    const minValue = 0;

    const maxValue = item.actualMax + margin;

    return item.orderedSamples
      .map((sample, index) => {
        const x =
          item.orderedSamples.length === 1
            ? width / 2
            : (index / (item.orderedSamples.length - 1)) * width;

        const y =
          height - ((sample.value - minValue) / (maxValue - minValue)) * height;

        return `${x},${y}`;
      })
      .join(" ");
  };

  /*
   * GET SINGLE ADDRESS HOVER POINT
   */
  const getSingleHoverPoint = (
    event: React.MouseEvent<SVGElement>,
  ): HoveredPoint | null => {
    if (orderedSamples.length === 0) {
      return null;
    }

    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();

    const mouseX = ((event.clientX - rect.left) / rect.width) * width;

    const lastIndex = orderedSamples.length - 1;

    const index =
      lastIndex === 0 ? 0 : Math.round((mouseX / width) * lastIndex);

    const clampedIndex = Math.max(0, Math.min(lastIndex, index));

    const sample = orderedSamples[clampedIndex];

    const x =
      orderedSamples.length === 1
        ? width / 2
        : (clampedIndex / lastIndex) * width;

    const y =
      height -
      ((sample.value - singleMinValue) / (singleMaxValue - singleMinValue)) *
        height;

    return {
      sample,
      x,
      y,
      color: "#16C69A",
    };
  };

  /*
   * GET GROUP HOVER POINT
   */
  const getGroupHoverPoint = (
    event: React.MouseEvent<SVGElement>,
    item: ChartSeries,
  ): HoveredPoint | null => {
    if (item.orderedSamples.length === 0) {
      return null;
    }

    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();

    const mouseX = ((event.clientX - rect.left) / rect.width) * width;

    const lastIndex = item.orderedSamples.length - 1;

    const index =
      lastIndex === 0 ? 0 : Math.round((mouseX / width) * lastIndex);

    const clampedIndex = Math.max(0, Math.min(lastIndex, index));

    const sample = item.orderedSamples[clampedIndex];

    const range = item.actualMax - item.actualMin;

    const margin =
      range === 0 ? Math.max(Math.abs(item.actualMin) * 0.05, 1) : range * 0.05;

    const minValue = 0;

    const maxValue = item.actualMax + margin;

    const x =
      item.orderedSamples.length === 1
        ? width / 2
        : (clampedIndex / lastIndex) * width;

    const y =
      height - ((sample.value - minValue) / (maxValue - minValue)) * height;

    return {
      sample,
      x,
      y,
      color: item.color,
      seriesId: item.id,
      address: item.address,
    };
  };

  /*
   * X AXIS
   */
  const xAxisSamples = (() => {
    if (isGroupPresentation) {
      if (!selectedSeries || selectedSeries.orderedSamples.length === 0) {
        return [];
      }

      const selectedSamples = selectedSeries.orderedSamples;

      if (selectedSamples.length === 1) {
        return [selectedSamples[0]];
      }

      const numberOfLabels = Math.min(7, selectedSamples.length);

      return Array.from({ length: numberOfLabels }, (_, index) => {
        const sampleIndex = Math.round(
          (index / (numberOfLabels - 1)) * (selectedSamples.length - 1),
        );

        return selectedSamples[sampleIndex];
      });
    }

    if (orderedSamples.length === 0) {
      return [];
    }

    if (orderedSamples.length === 1) {
      return [orderedSamples[0]];
    }

    const historicalLabels = fixedXAxisSamples.current;

    if (historicalLabels.length === 0) {
      return [];
    }

    return [...historicalLabels, orderedSamples[orderedSamples.length - 1]];
  })();

  /*
   * LEFT Y AXIS GRID VALUES
   */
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

  /*
   * OPACITY
   */
  const getSeriesOpacity = (id: string) =>
    !isGroupPresentation ? 1 : selectedSeriesId === id ? 1 : 0.28;

  /*
   * TOOLTIP POSITION
   *
   * Converts SVG coordinates into percentages
   * inside the chart.
   */
  const getTooltipLeft = () => {
    if (!hoveredPoint) {
      return "50%";
    }

    const percentage = (hoveredPoint.x / width) * 100;

    // Keep tooltip inside the chart.
    if (percentage < 12) {
      return "12%";
    }

    if (percentage > 88) {
      return "88%";
    }

    return `${percentage}%`;
  };

  /*
   * RENDER EMPTY STATE IF NO SAMPLES ARE AVAILABLE
   */
  if (!hasData) {
    return (
      <div className="flex h-[280px] w-full flex-col items-center justify-center rounded-lg border border-[#D7DDE2] bg-white p-4">
        <span className="text-sm text-gray-400">
          Still there is No data available to track
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#D7DDE2] bg-white p-4">
      <div className="relative w-full">
        <div
          className="relative"
          style={{
            height: "250px",
          }}
        >
          {/* LEFT Y AXIS + GRID */}
          <div className="absolute inset-0 flex flex-col justify-between py-2">
            {(isGroupPresentation ? groupGridValues : singleGridValues).map(
              (value, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span
                    className="shrink-0 text-right text-xs text-[#718091]"
                    style={{
                      width: `${leftAxisWidth}px`,
                    }}
                  >
                    {formatValue(value)}
                  </span>

                  <div className="h-px flex-1 bg-[#EEF1F3]" />
                </div>
              ),
            )}
          </div>
          {/* CHART AREA */}
          <div
            className="absolute bottom-7 top-1 right-0"
            style={{
              left: `${leftAxisWidth + 12}px`,
            }}
          >
            <svg
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
              onMouseLeave={() => setHoveredPoint(null)}
              onMouseMove={(event) => {
                /*
                 * SINGLE SERIES
                 */
                if (!isGroupPresentation) {
                  const point = getSingleHoverPoint(event);

                  setHoveredPoint(point);
                }
              }}
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#20C89C" stopOpacity="0.22" />

                  <stop offset="100%" stopColor="#20C89C" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* ========================================= */}
              {/* SINGLE ADDRESS */}
              {/* ========================================= */}
              {!isGroupPresentation && (
                <>
                  {/* Area */}
                  {orderedSamples.length > 0 && (
                    <polygon
                      points={singleArea}
                      fill="url(#chartGradient)"
                      pointerEvents="none"
                    />
                  )}

                  {/* Line */}
                  {orderedSamples.length > 0 && (
                    <polyline
                      points={singleLine}
                      fill="none"
                      stroke="#16C69A"
                      strokeWidth="2.5"
                      vectorEffect="non-scaling-stroke"
                      pointerEvents="none"
                    />
                  )}

                  {/* Large invisible hover area */}
                  {orderedSamples.length > 0 && (
                    <rect
                      x="0"
                      y="0"
                      width={width}
                      height={height}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseMove={(event) => {
                        const point = getSingleHoverPoint(event);

                        setHoveredPoint(point);
                      }}
                    />
                  )}
                </>
              )}

              {/* ========================================= */}
              {/* GROUP PRESENTATION */}
              {/* ========================================= */}
              {isGroupPresentation &&
                groupSeries.map((item) => {
                  const isSelected = selectedSeriesId === item.id;

                  return (
                    <g key={item.id}>
                      {/* Invisible larger hit area */}
                      <polyline
                        points={getGroupPoints(item)}
                        fill="none"
                        stroke="transparent"
                        strokeWidth="20"
                        vectorEffect="non-scaling-stroke"
                        className="cursor-pointer"
                        onMouseMove={(event) => {
                          const point = getGroupHoverPoint(event, item);

                          setHoveredPoint(point);
                        }}
                        onMouseEnter={(event) => {
                          const point = getGroupHoverPoint(event, item);

                          setHoveredPoint(point);
                        }}
                        onMouseLeave={() => {
                          /*
                           * Don't immediately clear here.
                           * The mouse can move from the hit area
                           * to another series.
                           */
                        }}
                        onClick={() => setSelectedSeriesId(item.id)}
                      />

                      {/* Visible line */}
                      <polyline
                        points={getGroupPoints(item)}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={isSelected ? 3.5 : 2}
                        strokeOpacity={getSeriesOpacity(item.id)}
                        vectorEffect="non-scaling-stroke"
                        className="cursor-pointer"
                        pointerEvents="none"
                      />
                    </g>
                  );
                })}

              {/* ========================================= */}
              {/* VERTICAL HOVER GUIDE */}
              {/* ========================================= */}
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

            {/* ========================================= */}
            {/* PERFECT CIRCLE HOVER POINT */}
            {/* ========================================= */}
            {hoveredPoint && (
              <div
                className="
        pointer-events-none
        absolute
        z-20
        h-[10px]
        w-[10px]
        -translate-x-1/2
        -translate-y-1/2
        rounded-full
        border-[2px]
        bg-black
        opacity-80
      "
                style={{
                  left: `${(hoveredPoint.x / width) * 100}%`,
                  top: `${(hoveredPoint.y / height) * 100}%`,
                }}
              />
            )}

            {/* ========================================= */}
            {/* TOOLTIP */}
            {/* ========================================= */}
            {hoveredPoint && (
              <div
                className="
                  pointer-events-none
                  absolute
                  top-30
                  z-30
                  min-w-fit
                  -translate-x-1/2
                  rounded-lg
                  border
                  border-[#D7DDE2]
                  bg-white
                  px-3
                  py-2
                  shadow-lg
                "
                style={{
                  left: getTooltipLeft(),
                }}
              >
                {/* Address in group mode */}
                {isGroupPresentation && hoveredPoint.address && (
                  <div
                    className="
              mb-1
              truncate
              text-xs
              font-semibold
              text-[#17202B]
            "
                  >
                    {hoveredPoint.address}
                  </div>
                )}

                {/* Value */}
                <div className="flex items-center gap-2">
                  <span
                    className="
            text-sm
            font-semibold
            text-[#17202B]
          "
                  >
                    {formatValue(hoveredPoint.sample.value)}
                  </span>
                </div>

                {/* Timestamp */}
                <div
                  className="
                    mt-1
                    text-[10px]
                    text-[#718091]
                  "
                >
                  {formatTime(hoveredPoint.sample.timestamp)}
                </div>
              </div>
            )}
          </div>

          {/* X AXIS */}
          <div
            className="absolute bottom-0 right-0 flex justify-between"
            style={{
              left: `${leftAxisWidth + 12}px`,
            }}
          >
            {xAxisSamples.map((sample, index) => (
              <span
                key={`${sample.id}-${index}`}
                className="text-[10px] text-[#718091]"
              >
                {formatTime(sample.timestamp)}
              </span>
            ))}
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
                className={`
                  min-w-0 rounded-md border px-2.5 py-1.5
                  text-left transition-all
                  ${
                    isSelected
                      ? "bg-white shadow-sm"
                      : "bg-[#FAFBFB] opacity-50 hover:opacity-80"
                  }
                `}
                style={{
                  borderColor: isSelected ? item.color : "#D7DDE2",
                }}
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
                    className={`
                      truncate text-[14px]
                      ${
                        isSelected
                          ? "font-semibold text-[#17202B]"
                          : "font-medium text-[#526577]"
                      }
                    `}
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
