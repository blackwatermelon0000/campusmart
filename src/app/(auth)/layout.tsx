import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="auth-wrap">
      <div className="auth-content">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">C</span>
          CampusMart
        </Link>
        {children}
      </div>
    </main>
  );
}
