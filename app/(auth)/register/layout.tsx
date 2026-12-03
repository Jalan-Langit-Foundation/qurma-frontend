import { RegisterFlowProvider } from "@/features/auth";

export default function RegisterLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RegisterFlowProvider>{children}</RegisterFlowProvider>;
}
