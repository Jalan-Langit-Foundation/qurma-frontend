import * as React from "react";
import {
  DISTRIBUTION_POINTS,
  DISTRIBUTION_REGENCIES,
  regencyDetail,
} from "../../lib/content/distribution";
import { JAVA_MAP, projectToJavaMap } from "../../lib/content/java-map";
import { Eyebrow } from "../section-intro";

interface DistributionMapProps {
  label: string;
  title: string;
  description: string;
  mapLabel: string;
}

const LABEL_OFFSET: Record<string, { dx: number; dy: number }> = {
  bandung: { dx: 0, dy: 74 },
  boyolali: { dx: 0, dy: 66 },
  tuban: { dx: 0, dy: -34 },
};

export function DistributionMap({
  label,
  title,
  description,
  mapLabel,
}: DistributionMapProps) {
  const points = DISTRIBUTION_POINTS.map((point) => ({
    ...point,
    ...projectToJavaMap(point.lat, point.lng),
  }));

  return (
    <div className="grid grid-cols-1 gap-8 rounded-[20px] bg-brand-mist p-5 sm:rounded-[28px] sm:p-8 lg:grid-cols-[1fr_300px] lg:items-center lg:gap-10 lg:p-10">
      <svg
        viewBox={JAVA_MAP.viewBox}
        role="img"
        aria-label={mapLabel}
        className="h-auto w-full"
      >
        <path
          d={JAVA_MAP.path}
          className="fill-brand-soft-hover stroke-brand-line"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        {points.map((point) => (
          <g key={point.id}>
            <circle
              cx={point.x}
              cy={point.y}
              r={18}
              className="fill-brand/20"
            />
            <circle
              cx={point.x}
              cy={point.y}
              r={8}
              className="fill-brand stroke-white"
              strokeWidth={3}
            />
          </g>
        ))}
        {DISTRIBUTION_REGENCIES.map((regency) => {
          const anchor = points.find((p) => p.regencyId === regency.id);
          if (!anchor) return null;
          const offset = LABEL_OFFSET[regency.id] ?? { dx: 0, dy: 40 };
          return (
            <text
              key={regency.id}
              x={anchor.x + offset.dx}
              y={anchor.y + offset.dy}
              textAnchor="middle"
              aria-hidden="true"
              className="fill-brand-ink stroke-brand-mist font-heading text-[44px] font-bold sm:text-[26px]"
              strokeWidth={8}
              paintOrder="stroke"
            >
              {regency.name}
            </text>
          );
        })}
      </svg>

      <div>
        <Eyebrow>{label}</Eyebrow>
        <h3 className="mt-2 font-heading text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {title}
        </h3>
        <p className="mt-2 font-body text-sm leading-relaxed text-body">
          {description}
        </p>
        <ul className="mt-5 divide-y divide-brand-line border-y border-brand-line">
          {DISTRIBUTION_REGENCIES.map((regency) => {
            const detail = regencyDetail(regency);
            return (
              <li key={regency.id} className="flex items-start gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand ring-4 ring-brand/20"
                />
                <div>
                  <p className="font-heading text-base font-semibold text-ink">
                    {regency.name}
                    <span className="font-normal text-muted">
                      {" "}
                      · {regency.province}
                    </span>
                  </p>
                  {detail && (
                    <p className="mt-0.5 font-body text-sm text-body">
                      {detail}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
