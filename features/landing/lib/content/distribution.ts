import { PROGRAM } from "@/config/program";
import { formatDaftar } from "@/lib/format";

export interface DistributionPoint {
  id: string;
  name: string;
  regencyId: string;
  lat: number;
  lng: number;
}

export interface DistributionRegency {
  id: string;
  name: string;
  fullName: string;
  province: string;
}

export const DISTRIBUTION_REGENCIES = [
  {
    id: "bandung",
    name: "Kab. Bandung",
    fullName: "Kabupaten Bandung",
    province: "Jawa Barat",
  },
  {
    id: "boyolali",
    name: "Kab. Boyolali",
    fullName: "Kabupaten Boyolali",
    province: "Jawa Tengah",
  },
  {
    id: "tuban",
    name: "Kab. Tuban",
    fullName: "Kabupaten Tuban",
    province: "Jawa Timur",
  },
] as const satisfies readonly DistributionRegency[];

export const DISTRIBUTION_POINTS = [
  {
    id: "pangalengan",
    name: "Pangalengan",
    regencyId: "bandung",
    lat: -7.1773,
    lng: 107.5703,
  },
  {
    id: "ciwidey",
    name: "Ciwidey",
    regencyId: "bandung",
    lat: -7.0997,
    lng: 107.4467,
  },
  {
    id: "cimaung",
    name: "Cimaung",
    regencyId: "bandung",
    lat: -7.0956,
    lng: 107.5594,
  },
  {
    id: "boyolali",
    name: "Boyolali",
    regencyId: "boyolali",
    lat: -7.5333,
    lng: 110.6,
  },
  { id: "tuban", name: "Tuban", regencyId: "tuban", lat: -6.8972, lng: 112.05 },
] as const satisfies readonly DistributionPoint[];

function pointsInRegency(regencyId: string): string[] {
  return DISTRIBUTION_POINTS.filter(
    (point) => point.regencyId === regencyId,
  ).map((point) => point.name);
}

export function regencyDetail(regency: DistributionRegency): string | null {
  const names = pointsInRegency(regency.id);
  return names.length > 1 ? names.join(", ") : null;
}

export function describeDistributionAreas(): string {
  return formatDaftar(
    DISTRIBUTION_REGENCIES.map((regency) => {
      const detail = regencyDetail(regency);
      return detail ? `${regency.fullName} (${detail})` : regency.fullName;
    }),
  );
}

export const DISTRIBUTION_SUMMARY = {
  year: PROGRAM.previousName,
  pointCount: DISTRIBUTION_POINTS.length,
  regencyCount: DISTRIBUTION_REGENCIES.length,
} as const;
