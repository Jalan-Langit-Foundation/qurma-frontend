"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { PaymentMethod } from "@/config/payment";
import { formatAngka } from "@/lib/format";
import type { DepositAction } from "../lib/deposit-action";
import {
  minDepositAmount,
  parseRupiahInput,
  validateDepositInput,
  type DepositField,
  type ValidDepositInput,
} from "../lib/deposit-input";

export const SUBMIT_FAILED_MESSAGE =
  "Pengajuan belum terkirim karena koneksi terputus. Periksa internet Anda, lalu coba lagi.";

export const formatAmountInput = (value: string) => {
  const amount = parseRupiahInput(value);
  return amount ? formatAngka(amount) : "";
};

function toFormData(data: ValidDepositInput): FormData {
  const formData = new FormData();
  formData.set("method", data.method);
  formData.set("amount", String(data.amount));
  formData.set("proof", data.proof);
  return formData;
}

interface UseDepositSubmitOptions {
  remaining: number;
  action: DepositAction;

  successUrlPrefix: string;
}

export function useDepositSubmit({
  remaining,
  action,
  successUrlPrefix,
}: UseDepositSubmitOptions) {
  const router = useRouter();
  const [method, setMethod] = React.useState<PaymentMethod>("bsi");
  const [amount, setAmountState] = React.useState("");
  const [proof, setProofState] = React.useState<File | null>(null);
  const [errors, setErrors] = React.useState<
    Partial<Record<DepositField, string>>
  >({});
  const [message, setMessage] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const setAmount = (value: string) => setAmountState(formatAmountInput(value));

  const setProof = (file: File | null) => {
    setProofState(file);
    setErrors((prev) => ({ ...prev, proof: undefined }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);

    const local = validateDepositInput(
      { method, amount: parseRupiahInput(amount), proof },
      remaining,
    );
    if (!local.ok) {
      setErrors(local.fieldErrors);
      return;
    }
    setErrors({});

    // Jendela dibuka sinkron saat klik agar tidak diblokir browser; alamat
    // WhatsApp baru diisi setelah pengajuan tersimpan.
    const popup = window.open("", "_blank");
    const formData = toFormData(local.data);

    startTransition(async () => {
      let result: Awaited<ReturnType<DepositAction>>;
      try {
        result = await action(formData);
      } catch {
        // Koneksi putus / server tidak merespons: tutup tab kosong & beri tahu
        popup?.close();
        setMessage(SUBMIT_FAILED_MESSAGE);
        return;
      }
      if (!result.ok) {
        popup?.close();
        setErrors(result.fieldErrors ?? {});
        setMessage(result.message);
        return;
      }
      if (popup) {
        popup.opener = null;
        popup.location.href = result.whatsappUrl;
      }
      // Popup diblokir → tombol WhatsApp tetap tersedia di halaman tujuan
      router.push(
        `${successUrlPrefix}${encodeURIComponent(result.submissionCode)}`,
      );
    });
  };

  return {
    method,
    setMethod,
    amount,
    setAmount,
    proof,
    setProof,
    errors,
    message,
    clearMessage: () => setMessage(null),
    minAmount: minDepositAmount(remaining),
    isPending,
    submit,
  };
}
