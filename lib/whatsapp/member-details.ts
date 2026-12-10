export interface MemberMessageDetails {
  name: string;
  email: string;
  participantCode?: string | null;
  saving?: { id: number; packageName: string; mudhohiName?: string | null };
}

export function toMemberMessageDetails(
  user: { name: string; email: string; participantCode?: string | null },
  saving?: {
    id: number;
    packageName: string;
    mudhohiName?: string | null;
  } | null,
): MemberMessageDetails {
  return {
    name: user.name,
    email: user.email,
    participantCode: user.participantCode ?? null,
    ...(saving
      ? {
          saving: {
            id: saving.id,
            packageName: saving.packageName,
            mudhohiName: saving.mudhohiName ?? null,
          },
        }
      : {}),
  };
}

export function memberIdentity({
  name,
  email,
  participantCode,
  saving,
}: MemberMessageDetails) {
  const lines = [`Nama: ${name}`];
  if (participantCode) lines.push(`ID Peserta: ${participantCode}`);
  lines.push(`Email akun: ${email}`);
  if (saving) {
    lines.push(`Paket: ${saving.packageName} (ID tabungan #${saving.id})`);
    if (saving.mudhohiName)
      lines.push(`Atas nama (mudhohi): ${saving.mudhohiName}`);
  }
  return lines;
}
