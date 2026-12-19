import { LoginForm } from "@/components/features/login-form";

export const metadata = {
  title: "Staff sign in",
  description: "Enter the staff passcode to open Ration.",
};

export default function LoginPage() {
  return <LoginForm />;
}
