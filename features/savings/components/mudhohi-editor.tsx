"use client";

import * as React from "react";
import { BadgeCheck, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { closeOnBackdropClick, useModalDialog } from "@/hooks/use-modal-dialog";
import { updateMudhohiAction } from "../actions";
import { validateMudhohiInput, type QurbanFor } from "../lib/mudhohi";
import { MudhohiFields } from "./mudhohi-fields";

interface MudhohiEditorProps {
  savingId: number;
  qurbanFor: QurbanFor | null;
  mudhohiName: string;
  /** Nama akun; dipakai bila atas nama sendiri */
  registrantName: string;
  /** Sudah dikonfirmasi final oleh CS → tidak bisa diubah peserta */
  confirmed: boolean;
  /** Tabungan masih bisa diubah (bukan dibatalkan) */
  editable: boolean;
}

/**
 * Baris "Nama mudhohi" di kartu Paket Saya. Peserta bisa mengubahnya sendiri
 * sampai CS mengonfirmasi nama final menjelang pelaksanaan qurban.
 */
export function MudhohiEditor({
  savingId,
  qurbanFor,
  mudhohiName,
  registrantName,
  confirmed,
  editable,
}: MudhohiEditorProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="py-3.5">
      <div className="flex items-center justify-between gap-3">
        <dt className="shrink-0 text-sm text-muted">Nama mudhohi</dt>
        <dd className="flex min-w-0 items-center gap-2 font-heading text-sm font-medium text-ink">
          <span className="min-w-0 wrap-anywhere text-right">
            {mudhohiName}
          </span>
          {confirmed && (
            <BadgeCheck
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-label="Sudah dikonfirmasi CS"
            />
          )}
        </dd>
      </div>
      <p className="mt-1 text-right text-xs text-muted">
        {confirmed ? (
          "Sudah dikonfirmasi final oleh CS. Perubahan lewat CS QURMA."
        ) : editable ? (
          <>
            Salah nama?{" "}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1 rounded font-semibold text-brand-strong underline-offset-2 hover:underline focus-ring"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              Ubah nama
            </button>
          </>
        ) : null}
      </p>

      {editable && !confirmed && (
        <MudhohiDialog
          key={`${qurbanFor}-${mudhohiName}`}
          open={open}
          onClose={() => setOpen(false)}
          savingId={savingId}
          initialQurbanFor={qurbanFor ?? "self"}
          initialName={qurbanFor === "other" ? mudhohiName : ""}
          registrantName={registrantName}
        />
      )}
    </div>
  );
}

function MudhohiDialog({
  open,
  onClose,
  savingId,
  initialQurbanFor,
  initialName,
  registrantName,
}: {
  open: boolean;
  onClose: () => void;
  savingId: number;
  initialQurbanFor: QurbanFor;
  initialName: string;
  registrantName: string;
}) {
  const dialogRef = useModalDialog(open);
  const titleId = React.useId();
  const [qurbanFor, setQurbanFor] = React.useState<QurbanFor>(initialQurbanFor);
  const [name, setName] = React.useState(initialName);
  const [nameError, setNameError] = React.useState<string>();
  const [message, setMessage] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const close = () => {
    if (isPending) return;
    setNameError(undefined);
    setMessage(null);
    onClose();
  };

  const submit = () => {
    const error = validateMudhohiInput({
      qurban_for: qurbanFor,
      mudhohi_name: name,
    });
    setNameError(error ?? undefined);
    if (error) return;

    setMessage(null);
    startTransition(async () => {
      const result = await updateMudhohiAction({
        savingId,
        qurbanFor,
        mudhohiName: name,
      });
      if (result.ok) {
        onClose();
      } else {
        setMessage(result.message);
      }
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={close}
      onClick={closeOnBackdropClick(close)}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-left shadow-pop backdrop:bg-night/40 backdrop:backdrop-blur-sm open:animate-pop-in"
    >
      <div className="space-y-4 p-6">
        <div className="space-y-1.5">
          <h2
            id={titleId}
            className="font-heading text-lg font-semibold text-ink"
          >
            Ubah nama mudhohi
          </h2>
          <p className="text-sm text-body">
            Nama ini yang disebut saat penyembelihan. Bisa diubah sampai CS
            mengonfirmasi nama final menjelang pelaksanaan qurban.
          </p>
        </div>

        {message && (
          <FormAlert
            variant="error"
            message={message}
            onDismiss={() => setMessage(null)}
          />
        )}

        <MudhohiFields
          idPrefix={`mudhohi-edit-${savingId}`}
          qurbanFor={qurbanFor}
          onQurbanForChange={(value) => {
            setQurbanFor(value);
            setNameError(undefined);
          }}
          registrantName={registrantName}
          nameInputProps={{
            value: name,
            onChange: (event) => setName(event.target.value),
          }}
          nameError={nameError}
          disabled={isPending}
        />

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="subtle"
            size="pill"
            onClick={close}
            disabled={isPending}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="primary"
            size="pill"
            isLoading={isPending}
            onClick={submit}
          >
            Simpan Nama
          </Button>
        </div>
      </div>
    </dialog>
  );
}
