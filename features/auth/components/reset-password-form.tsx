"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { PasswordInput } from "@/components/ui/password-input";
import { ROUTES } from "@/config/navigation";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { FIELD_LIMITS, PASSWORD_MIN_LENGTH } from "@/lib/validation";
import { resetPasswordAction } from "../actions";
import { RESET_LINK_INVALID_MESSAGE } from "../lib/password-reset";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "../lib/schemas";
import { AuthFrame } from "./auth-frame";

const FIELDS = ["password", "password_confirmation"] as const;

/** Tautan kosong/kedaluwarsa: arahkan untuk meminta tautan baru. */
function InvalidLink() {
  return (
    <AuthFrame
      title="Tautan tidak berlaku"
      description={RESET_LINK_INVALID_MESSAGE}
    >
      <Button
        href={ROUTES.forgotPassword}
        variant="primary"
        size="lg"
        className="w-full"
      >
        Minta Tautan Baru
      </Button>
      <p className="text-center font-body text-sm">
        <Link
          href={ROUTES.login}
          className="rounded font-semibold text-brand-strong hover:underline focus-ring"
        >
          Kembali ke halaman masuk
        </Link>
      </p>
    </AuthFrame>
  );
}

/** Halaman /reset-password?token=…&email=… dari tautan email backend. */
export function ResetPasswordForm({
  link,
}: {
  link: { token: string; email: string } | null;
}) {
  const [linkInvalid, setLinkInvalid] = React.useState(link === null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", password_confirmation: "" },
  });

  const { feedback, clearFeedback, run } = useActionFeedback({
    setError,
    fields: FIELDS,
  });

  if (linkInvalid || !link) return <InvalidLink />;

  // Sukses → action mengarahkan ke halaman masuk
  const onSubmit = (data: ResetPasswordFormData) =>
    run(async () => {
      const result = await resetPasswordAction(link, data);
      if (result.linkInvalid) setLinkInvalid(true);
      return result;
    });

  return (
    <AuthFrame
      title="Buat kata sandi baru"
      description={`Untuk akun ${link.email}. Setelah disimpan, semua perangkat lain otomatis keluar.`}
    >
      {feedback && (
        <FormAlert
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={clearFeedback}
        />
      )}

      <form
        method="post"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >
        <PasswordInput
          id="reset-password"
          maxLength={FIELD_LIMITS.newPassword}
          label="Kata Sandi Baru"
          placeholder={`Minimal ${PASSWORD_MIN_LENGTH} karakter`}
          disabled={isSubmitting}
          leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
          error={errors.password?.message}
          autoComplete="new-password"
          {...register("password")}
        />
        <PasswordInput
          id="reset-password-confirmation"
          maxLength={FIELD_LIMITS.newPassword}
          label="Ulangi Kata Sandi Baru"
          placeholder="Ketik ulang kata sandi baru"
          disabled={isSubmitting}
          leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
          error={errors.password_confirmation?.message}
          autoComplete="new-password"
          {...register("password_confirmation")}
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
        >
          Simpan Kata Sandi
        </Button>
      </form>
    </AuthFrame>
  );
}
