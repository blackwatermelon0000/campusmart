import Link from "next/link";
import { registerAction } from "../actions";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { error } = await searchParams;
  const errorMessage =
    error === "invalid"
      ? "Check your details. Use a valid email and a password of at least 8 characters."
      : error === "exists"
        ? "An account with that email already exists. Please sign in."
        : error === "setup"
          ? "Registration is not configured. Contact the site administrator."
          : null;

  return (
    <section className="auth-card">
      <h1>Create an account</h1>
      <p>Join the campus marketplace as a buyer or vendor.</p>
      <form className="auth-form" action={registerAction}>
        <label>
          Your name
          <input className="form-control" type="text" name="name" autoComplete="name" required minLength={2} maxLength={80} />
        </label>
        <label>
          Email address
          <input className="form-control" type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          Password
          <input className="form-control" type="password" name="password" autoComplete="new-password" required minLength={8} maxLength={72} />
        </label>
        <label>
          Account type
          <select className="form-control" name="role" defaultValue="buyer">
            <option value="buyer">Buyer</option>
            <option value="vendor">Vendor</option>
          </select>
        </label>
        <button className="button" type="submit">Create account</button>
      </form>
      {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
      <p>Already registered? <Link className="text-link" href="/login">Sign in</Link></p>
    </section>
  );
}
