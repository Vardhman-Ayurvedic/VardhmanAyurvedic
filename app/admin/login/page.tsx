import { Suspense } from "react";
import { Lock } from "lucide-react";
import { login } from "@/app/admin/actions";
import { Notice } from "@/components/admin/sections";

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <section className="container-x py-16">
      <Suspense fallback={<div className="card mx-auto h-64 max-w-md animate-pulse" />}>
        <LoginCard searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function LoginCard({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  if (!process.env.ADMIN_PASSWORD) {
    return (
      <Notice title="Admin is not set up yet" icon={<Lock className="h-8 w-8" />}>
        Add an <code>ADMIN_PASSWORD</code> environment variable (in <code>.env.local</code> locally, or in Vercel project settings) and reload this page.
      </Notice>
    );
  }
  return (
    <div className="card mx-auto max-w-md p-8 sm:p-10">
      <Lock className="h-8 w-8 text-botanical" />
      <h1 className="mt-4 font-serif text-3xl text-forest">Admin login</h1>
      <form action={login} className="mt-6 space-y-4">
        <input name="password" type="password" required autoComplete="current-password" placeholder="Password" className="h-12 w-full rounded-2xl border border-line bg-white px-4 outline-none focus:border-botanical" />
        {error === "1" && <p className="text-sm text-rx">Incorrect password.</p>}
        <button className="h-12 w-full rounded-full bg-forest font-semibold text-ivory hover:bg-forest-deep">Log in</button>
      </form>
    </div>
  );
}
