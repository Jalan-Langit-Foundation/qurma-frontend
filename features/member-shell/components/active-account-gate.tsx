import "server-only";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { getCurrentUser } from "@/features/auth/server";
import { isAccountActive } from "@/features/activation/server";

export async function ActiveAccountGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!isAccountActive(user.accountStatus)) {
    redirect(ROUTES.activationStatus);
  }
  return children;
}
