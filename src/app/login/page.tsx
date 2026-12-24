import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:px-6">
      <Suspense fallback={<div className="glass mt-8 rounded-3xl p-8 text-sm text-muted">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
