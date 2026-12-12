"use client";

import * as React from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { CS_CONTACT } from "@/config/contact";
import { formatAngka, formatRupiah } from "@/lib/format";
import { useDepositSubmit } from "../hooks/use-deposit-submit";
import type { DepositAction } from "../lib/deposit-action";
import { AMOUNT_INPUT_ID } from "../lib/deposit-input";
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

export function DepositProofForm({
  remaining,
  qrisPanel,
  action,
  amountLabel,
  successUrlPrefix,
}: DepositProofFormProps) {
  const deposit = useDepositSubmit({ remaining, action, successUrlPrefix });
  const { errors, isPending } = deposit;
  const min = deposit.minAmount;

  return (
    <form onSubmit={deposit.submit} noValidate className="space-y-6">
      {deposit.message && (
        <FormAlert
          variant="error"
          message={deposit.message}
          onDismiss={deposit.clearMessage}
        />
      )}

      <fieldset className="min-w-0 space-y-4">
        <legend className="mb-3 font-heading text-sm font-semibold text-ink">
          Metode pembayaran
        </legend>
        <PaymentMethodPicker
          value={deposit.method}
          onChange={deposit.setMethod}
          disabled={isPending}
        />
        {deposit.method === "bsi" ? <BankTransferDetails /> : qrisPanel}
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
        value={deposit.amount}
        onChange={(event) => deposit.setAmount(event.target.value)}
        helperText={`Minimal ${formatRupiah(min)}, maksimal sisa harga paket ${formatRupiah(remaining)}. Isi sesuai nominal yang Anda transfer.`}
        error={errors.amount}
        disabled={isPending}
      />

      <ProofUpload
        file={deposit.proof}
        onChange={deposit.setProof}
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
