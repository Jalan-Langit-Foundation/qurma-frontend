import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "outline"
  | "ghost"
  | "destructive"
  | "destructive-soft"
  | "white"
  | "soft"
  | "subtle"
  | "line";

export type ButtonSize =
  "sm" | "md" | "lg" | "icon" | "pill" | "pill-sm" | "pill-lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "border border-transparent bg-brand-solid text-white shadow-sm hover:bg-brand-solid-hover hover:shadow active:bg-brand-solid-active",
  outline:
    "border-2 border-brand bg-transparent text-brand-strong hover:bg-brand-soft active:bg-brand-soft-hover",
  ghost:
    "border border-transparent bg-transparent text-body hover:bg-brand-soft hover:text-brand-strong active:bg-brand-soft-hover",
  destructive:
    "border border-transparent bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800",
  /** Aksi berisiko yang tidak dominan, mis. Keluar di menu akun */
  "destructive-soft":
    "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-400",
  white:
    "border border-slate-100 bg-white text-brand-strong shadow-sm hover:bg-brand-mist hover:shadow active:bg-brand-soft",
  soft: "border border-transparent bg-white text-night hover:bg-brand-soft hover:text-brand-strong",
  subtle:
    "border border-transparent bg-surface text-night hover:bg-brand-soft hover:text-brand-strong",
  /** Garis tipis netral, mis. Pengaturan akun di menu akun */
  line: "border border-line bg-transparent text-night hover:bg-surface",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-[34px] gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
  md: "min-h-[42px] gap-2 rounded-full px-5 py-2.5 text-sm font-bold",
  lg: "min-h-[50px] gap-2.5 rounded-full px-7 py-3.5 text-base font-bold",
  icon: "h-10 w-10 items-center justify-center rounded-full p-0",
  /** Tombol pil area penabung (tinggi 44px, teks 14px medium) */
  pill: "min-h-11 gap-2 rounded-full px-5 text-sm font-medium",
  /** Pil ringkas untuk ruang sempit (tinggi 44px, teks 13px semibold) */
  "pill-sm": "min-h-11 gap-2 rounded-full px-3 text-[13px] font-semibold",
  /** Tombol pil utama (tinggi 48px, teks semibold) */
  "pill-lg": "min-h-12 gap-2 rounded-full px-6 text-[15px] font-semibold",
};

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Kelas tombol tanpa komponennya: untuk elemen lain yang harus tampil
 * seperti tombol (mis. tautan WhatsApp, Link dengan isi khusus).
 */
export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: ButtonClassOptions = {}) {
  return cn(
    "inline-flex cursor-pointer select-none items-center justify-center text-center font-heading leading-none tracking-normal transition-all duration-200",
    "focus-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    className,
  );
}

export type IconButtonVariant = "ghost" | "surface" | "muted" | "on-dark";

export type IconButtonSize = "sm" | "md" | "lg" | "xl";

const iconVariantStyles: Record<IconButtonVariant, string> = {
  /** Tanpa latar, latar muncul saat hover */
  ghost: "bg-transparent text-night hover:bg-surface",
  /** Latar abu-abu muda */
  surface: "bg-surface text-night hover:bg-slate-200",
  /** Ikon abu-abu, mis. tombol tutup di kartu terang */
  muted:
    "bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-700",
  /** Di atas latar gelap */
  "on-dark":
    "bg-white/10 text-white hover:bg-white/20 focus-visible:ring-brand-sky",
};

const iconSizeStyles: Record<IconButtonSize, string> = {
  sm: "h-6 w-6 rounded-full",
  md: "h-9 w-9 rounded-full",
  lg: "h-10 w-10 rounded-xl",
  xl: "h-11 w-11 rounded-xl",
};

export interface IconButtonClassOptions {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  className?: string;
}

/** Kelas tombol berisi ikon saja (tutup, menu, ciutkan sidebar). */
export function iconButtonClassName({
  variant = "ghost",
  size = "xl",
  className,
}: IconButtonClassOptions = {}) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center transition-colors focus-ring",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    iconVariantStyles[variant],
    iconSizeStyles[size],
    className,
  );
}
