"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { WhatsappLink } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { CS_CONTACT } from "@/config/contact";
import { ROUTES } from "@/config/navigation";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { FIELD_LIMITS } from "@/lib/validation";
import { forgotPasswordAction } from "../actions";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from "../lib/schemas";
import { AuthFrame } from "./auth-frame";

const FIELDS = ["email"] as const;

const linkClass =
  "rounded font-semibold text-brand-strong hover:underline focus-ring";

/** Halaman /lupa-kata-sandi: minta tautan atur ulang ke email. */
export function ForgotPasswordForm() {
  const [sent, setSent] = React.useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const { feedback, clearFeedback, run } = useActionFeedback({
    setError,
    fields: FIELDS,
  });

  const onSubmit = (data: ForgotPasswordFormData) =>
    run(() => forgotPasswordAction(data), { onSuccess: () => setSent(true) });

  return (
    <AuthFrame
      title="Lupa kata sandi?"
      description="Masukkan email akun QURMA Anda. Kami kirimkan tautan untuk membuat kata sandi baru."
    >
      {feedback && (
        <FormAlert
          variant={feedback.variant}
          title={sent ? "Periksa email Anda" : undefined}
          message={feedback.message}
          onDismiss={sent ? undefined : clearFeedback}
        />
      )}

      {sent ? (
        <p className="font-body text-sm leading-relaxed text-body">
          Belum menerima email setelah beberapa menit? Periksa folder spam, atau{" "}
          <button
            type="button"
            onClick={() => {
              setSent(false);
              clearFeedback();
            }}
            className={linkClass}
          >
            kirim ulang
          </button>
          .
        </p>
      ) : (
        <form
          method="post"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <Input
            id="forgot-email"
            maxLength={FIELD_LIMITS.email}
            type="email"
            inputMode="email"
            label="Email"
            placeholder="Email yang Anda daftarkan"
            disabled={isSubmitting}
            leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
            error={errors.email?.message}
            autoComplete="email"
            {...register("email")}
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
          >
            Kirim Tautan
          </Button>
        </form>
      )}

      <div className="flex flex-col items-center gap-2 text-center font-body text-sm text-body">
        <Link
          href={ROUTES.login}
          className={`inline-flex items-center gap-1.5 ${linkClass}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke halaman masuk
        </Link>
        <p className="text-xs text-muted">
          Email tidak lagi bisa diakses?{" "}
          <WhatsappLink
            message={WHATSAPP_MESSAGES.forgotPassword}
            srHint={`hubungi ${CS_CONTACT.salutation} via WhatsApp, tab baru`}
            className={linkClass}
          >
            Hubungi {CS_CONTACT.salutation}
          </WhatsappLink>
        </p>
      </div>
    </AuthFrame>
  );
}
