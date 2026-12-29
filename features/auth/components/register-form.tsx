"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmailSuggestion } from "@/components/ui/email-suggestion";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { PhoneInput } from "@/components/ui/phone-input";
import { EMPTY_MUDHOHI_FIELDS, MudhohiFieldsInput } from "@/features/savings";
import { applyFieldErrors } from "@/lib/forms/apply-field-errors";
import { FIELD_LIMITS, PASSWORD_MIN_LENGTH } from "@/lib/validation";
import { useAuthParams } from "../hooks/use-auth-params";
import { registerStepHref } from "../lib/register-flow";
import {
  REGISTER_FIELDS,
  registerSchema,
  type RegisterFormData,
} from "../lib/schemas";
import { AuthCard } from "./auth-card";
import { AuthFieldset } from "./auth-fieldset";
import { useRegisterFlow } from "./register-flow/register-flow-provider";
import { RegisterSteps } from "./register-flow/register-steps";

const EMPTY_ACCOUNT: RegisterFormData = {
  name: "",
  email: "",
  phone: "",
  password: "",
  password_confirmation: "",
  ...EMPTY_MUDHOHI_FIELDS,
};

/** Langkah 1 dari 3: isi data akun. Akun baru dibuat di langkah Rekap Order. */
function RegisterFormView({ next }: { next: string | null }) {
  const router = useRouter();
  const { account, accountErrors, saveAccount } = useRegisterFlow();
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),

    defaultValues: account ?? EMPTY_ACCOUNT,
  });

  React.useEffect(() => {
    if (accountErrors)
      applyFieldErrors(accountErrors, REGISTER_FIELDS, setError);
  }, [accountErrors, setError]);

  const qurbanFor = useWatch({ control, name: "qurban_for" });
  const registrantName = useWatch({ control, name: "name" });
  const email = useWatch({ control, name: "email" });

  const onSubmit = (data: RegisterFormData) => {
    saveAccount(data);
    router.push(registerStepHref("persetujuan", next));
  };

  return (
    <AuthCard
      mode="register"
      next={next}
      size="md"
      steps={<RegisterSteps current="data" />}
      title="Buat akun mudhohi"
      description="Hanya butuh satu menit. Data Anda dipakai CS QURMA untuk mencatat setoran."
    >
      {accountErrors && (
        <FormAlert
          variant="error"
          message="Ada data yang perlu diperbaiki sebelum akun dibuat. Silakan periksa kolom yang ditandai."
        />
      )}

      <form
        method="post"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
        noValidate
      >
        <AuthFieldset legend="Data diri">
          <Input
            id="register-name"
            maxLength={FIELD_LIMITS.name}
            type="text"
            label="Nama Lengkap"
            placeholder="Mis. Ahmad Fauzi"
            helperText="Tulis sesuai KTP."
            disabled={isSubmitting}
            leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
            error={errors.name?.message}
            autoComplete="name"
            {...register("name")}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <Input
                id="register-email"
                maxLength={FIELD_LIMITS.email}
                type="email"
                inputMode="email"
                label="Email"
                placeholder="nama@email.com"
                helperText="Dipakai untuk masuk dan reset kata sandi."
                disabled={isSubmitting}
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                error={errors.email?.message}
                autoComplete="email"
                {...register("email")}
              />
              <EmailSuggestion
                email={email ?? ""}
                onAccept={(value) =>
                  setValue("email", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
            </div>

            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  id="register-phone"
                  label="Nomor WhatsApp"
                  helperText="Untuk konfirmasi setoran."
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  disabled={isSubmitting}
                  error={errors.phone?.message}
                />
              )}
            />
          </div>
        </AuthFieldset>

        <div className="h-px bg-slate-100" />

        <AuthFieldset legend="Qurban atas nama">
          <MudhohiFieldsInput
            idPrefix="register"
            qurbanFor={qurbanFor}
            onQurbanForChange={(value) =>
              setValue("qurban_for", value, { shouldValidate: false })
            }
            registrantName={registrantName}
            nameInputProps={register("mudhohi_name")}
            nameError={errors.mudhohi_name?.message}
            disabled={isSubmitting}
          />
        </AuthFieldset>

        <div className="h-px bg-slate-100" />

        <AuthFieldset legend="Keamanan akun">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PasswordInput
              id="register-password"
              maxLength={FIELD_LIMITS.newPassword}
              label="Kata Sandi"
              placeholder={`Min. ${PASSWORD_MIN_LENGTH} karakter`}
              disabled={isSubmitting}
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              error={errors.password?.message}
              autoComplete="new-password"
              {...register("password")}
            />

            <PasswordInput
              id="register-password-confirmation"
              maxLength={FIELD_LIMITS.newPassword}
              label="Ulangi Kata Sandi"
              placeholder="Ketik ulang kata sandi"
              disabled={isSubmitting}
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              error={errors.password_confirmation?.message}
              autoComplete="new-password"
              {...register("password_confirmation")}
            />
          </div>
        </AuthFieldset>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Lanjut: Baca &amp; Setujui S&amp;K
        </Button>
      </form>
    </AuthCard>
  );
}

function RegisterFormWithParams() {
  const { next } = useAuthParams();
  return <RegisterFormView next={next} />;
}

export function RegisterForm() {
  return (
    <React.Suspense fallback={<RegisterFormView next={null} />}>
      <RegisterFormWithParams />
    </React.Suspense>
  );
}
