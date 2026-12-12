import { BentoCard } from "@/components/ui/bento-card";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { ACCOUNT_SECTION_IDS } from "@/config/navigation";
import type { AuthUser } from "@/features/auth";
import { AccountDetailList } from "./account-detail-list";
import { CsHelp } from "./cs-help";
import { ProfileForm } from "./profile-form";

export function PersonalDataCard({
  user,
  canEdit,
}: {
  user: AuthUser;
  canEdit: boolean;
}) {
  return (
    <BentoCard
      id={ACCOUNT_SECTION_IDS.personal}
      title="Data Pribadi"
      description={
        canEdit
          ? "Pastikan nomor WhatsApp aktif agar info setoran sampai ke Anda."
          : "Data yang terdaftar di akun Anda."
      }
      className="scroll-mt-6"
    >
      {canEdit ? (
        <ProfileForm
          defaultValues={{
            name: user.name,
            email: user.email,
            phone: user.phone,
          }}
        />
      ) : (
        <>
          <AccountDetailList
            items={[
              { label: "Nama Lengkap", value: user.name },
              { label: "Alamat Email", value: user.email },
              { label: "Nomor WhatsApp", value: user.phone },
            ]}
          />
          <CsHelp
            text="Perubahan data pribadi saat ini dibantu CS QURMA."
            label="Ajukan perubahan"
            message={WHATSAPP_MESSAGES.profileChange({
              name: user.name,
              email: user.email,
            })}
          />
        </>
      )}
    </BentoCard>
  );
}
