"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { CS_CONTACT } from "@/config/contact";
import type { PaymentMethod } from "@/config/payment";
import { formatAngka, formatRupiah } from "@/lib/format";
import type { DepositAction } from "../lib/deposit-action";
import {
  AMOUNT_INPUT_ID,
  minDepositAmount,
  parseRupiahInput,
  validateDepositInput,
  type DepositField,
} from "../lib/deposit-input";
import { BankTransferDetails } from "./bank-transfer-details";
import { PaymentMethodPicker } from "./payment-method-picker";
import { ProofUpload } from "./proof-upload";

interface DepositProofFormProps {
  remaining: number;
  qrisPanel: React.ReactNode;
  action: DepositAction;
  amountLabel: string;
  successUrlPrefix: string;
}

const SUBMIT_FAILED_MESSAGE =
  "Pengajuan belum terkirim karena koneksi terputus. Periksa internet Anda, lalu coba lagi.";

const formatAmountInput = (value: string) => {
  const amount = parseRupiahInput(value);
  return amount ? formatAngka(amount) : "";
};

export function DepositProofForm({
  remaining,
  qrisPanel,
  action,
  amountLabel,
  successUrlPrefix,
}: DepositProofFormProps) {
  const router = useRouter();
  const [method, setMethod] = React.useState<PaymentMethod>("bsi");
  const [amount, setAmount] = React.useState("");
  const [proof, setProof] = React.useState<File | null>(null);
  const [errors, setErrors] = React.useState<
    Partial<Record<DepositField, string>>
  >({});
  const [message, setMessage] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const min = minDepositAmount(remaining);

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

    const formData = new FormData();
    formData.set("method", local.data.method);
    formData.set("amount", String(local.data.amount));
    formData.set("proof", local.data.proof);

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

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {message && (
        <FormAlert
          variant="error"
          message={message}
          onDismiss={() => setMessage(null)}
        />
      )}

      <fieldset className="min-w-0 space-y-4">
        <legend className="mb-3 font-heading text-sm font-semibold text-ink">
          Metode pembayaran
        </legend>
        <PaymentMethodPicker
          value={method}
          onChange={setMethod}
          disabled={isPending}
        />
        {method === "bsi" ? <BankTransferDetails /> : qrisPanel}
      </fieldset>

      <Input
        id={AMOUNT_INPUT_ID}
        name="amount"
        label={amountLabel}
        inputMode="numeric"
        autoComplete="off"
        placeholder={formatAngka(min)}
        leftIcon={
          <span className="font-heading text-sm font-semibold">Rp</span>
        }
        value={amount}
        onChange={(event) => setAmount(formatAmountInput(event.target.value))}
        helperText={`Minimal ${formatRupiah(min)}, maksimal sisa harga paket ${formatRupiah(remaining)}. Isi sesuai nominal yang Anda transfer.`}
        error={errors.amount}
        disabled={isPending}
      />

      <ProofUpload
        file={proof}
        onChange={(file) => {
          setProof(file);
          setErrors((prev) => ({ ...prev, proof: undefined }));
        }}
        error={errors.proof}
        disabled={isPending}
      />

      <div className="space-y-3">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isPending}
          leftIcon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}

          className="w-full bg-whatsapp px-4 text-[15px] whitespace-nowrap hover:bg-whatsapp-hover active:bg-whatsapp-hover sm:px-7 sm:text-base"
        >
          Buka WhatsApp {CS_CONTACT.salutation} &amp; Konfirmasi
        </Button>
        <p className="text-center font-body text-xs leading-relaxed text-muted">
          Pengajuan & bukti disimpan dulu, lalu WhatsApp terbuka berisi ID
          Transaksi Anda.
        </p>
      </div>
    </form>
  );
}
