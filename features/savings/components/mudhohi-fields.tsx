"use client";

import * as React from "react";
import { UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FIELD_LIMITS } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { QURBAN_FOR_OPTIONS, type QurbanFor } from "../lib/mudhohi";

type NameInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "id" | "label" | "type" | "leftIcon" | "maxLength" | "error" | "disabled"
>;

interface MudhohiFieldsProps {
  idPrefix: string;
  qurbanFor: QurbanFor;
  onQurbanForChange: (value: QurbanFor) => void;
  /** Nama pendaftar; tampil sebagai nama mudhohi bila atas nama sendiri */
  registrantName: string;
  /** Props kolom nama mudhohi (register() RHF atau value/onChange) */
  nameInputProps: NameInputProps;
  nameError?: string;
  disabled?: boolean;
}

/**
 * Pilihan "atas nama sendiri / orang lain". Kolom nama mudhohi hanya
 * muncul untuk "orang lain"; untuk "sendiri" nama pendaftar dipakai.
 */
export function MudhohiFields({
  idPrefix,
  qurbanFor,
  onQurbanForChange,
  registrantName,
  nameInputProps,
  nameError,
  disabled,
}: MudhohiFieldsProps) {
  const selfName = registrantName.trim();
  // Unik per instance: Next menyimpan halaman lain tersembunyi di DOM, dan dua
  // grup radio dengan name sama saling mengosongkan pilihan.
  const uid = React.useId();
  const groupName = `${idPrefix}-${uid}-qurban-for`;
  const nameInputId = `${idPrefix}-${uid}-mudhohi-name`;

  return (
    <div className="space-y-4">
      <div
        role="radiogroup"
        aria-label="Atas nama siapa qurban ini"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {QURBAN_FOR_OPTIONS.map((option) => {
          const active = option.value === qurbanFor;
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand",
                active
                  ? "border-brand bg-brand-mist"
                  : "border-slate-200 bg-white hover:border-brand",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={active}
                onChange={() => onQurbanForChange(option.value)}
                disabled={disabled}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
              />
              <span className="min-w-0">
                <span className="block font-heading text-sm font-semibold text-ink">
                  {option.label}
                </span>
                <span className="mt-0.5 block font-body text-xs leading-relaxed text-muted">
                  {option.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {qurbanFor === "other" ? (
        <Input
          id={nameInputId}
          type="text"
          label="Nama Mudhohi"
          placeholder="Mis. Siti Aminah"
          helperText="Nama yang disebut saat penyembelihan dan tercatat di laporan qurban."
          maxLength={FIELD_LIMITS.name}
          leftIcon={<UserRound className="h-4 w-4" aria-hidden="true" />}
          error={nameError}
          disabled={disabled}
          autoComplete="off"
          {...nameInputProps}
        />
      ) : (
        <p
          aria-live="polite"
          className="rounded-xl border border-slate-100 bg-canvas px-4 py-3 font-body text-sm text-body"
        >
          Nama mudhohi:{" "}
          <span className="font-heading font-semibold wrap-anywhere text-ink">
            {selfName || "mengikuti Nama Lengkap di atas"}
          </span>
        </p>
      )}
    </div>
  );
}
