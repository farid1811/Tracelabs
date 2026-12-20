import { isSupabaseConfigured } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return <LoginForm supabase={isSupabaseConfigured()} />;
}
