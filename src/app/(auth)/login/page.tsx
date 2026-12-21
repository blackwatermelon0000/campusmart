import Link from "next/link";
import { loginAction } from "../actions";
import { safeInternalPath } from "@/lib/auth-redirect";

type Props = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const safeNext = safeInternalPath(next) ?? "";
  const errorMessage =
    error === "invalid"
      ? "Email or password is incorrect."
      : error === "rate-limit"
        ? "Too many sign-in attempts. Try again in 15 minutes."
        : error === "setup"
          ? "Sign-in is not configured. Contact the site administrator."
          : null;

  return (
    <section className="auth-card">
      <h1>Welcome back</h1>
      <p>Sign in to manage your CampusMart activity.</p>
      <form className="auth-form" action={loginAction}>
        <input type="hidden" name="next" value={safeNext} />
        <label>
          Email address
          <input className="form-control" type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          Password
          <input className="form-control" type="password" name="password" autoComplete="current-password" required maxLength={72} />
        </label>
        <button className="button" type="submit">Sign in</button>
      </form>
      {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
      <p>New to CampusMart? <Link className="text-link" href="/register">Create an account</Link></p>
    </section>
  );
}
