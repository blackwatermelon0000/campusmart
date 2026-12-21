import { UserRole } from "@/generated/prisma/client";

const localOrigin = "https://campusmart.invalid";

export function safeInternalPath(value?: string | null): string | null {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f]/.test(value)
  ) {
    return null;
  }

  const url = new URL(value, localOrigin);
  if (url.origin !== localOrigin) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

export function defaultPathForRole(role: UserRole): string {
  switch (role) {
    case UserRole.BUYER:
      return "/account";
    case UserRole.VENDOR:
      return "/vendor/dashboard";
    case UserRole.ADMIN:
      return "/admin";
  }
}

export function postLoginPath(
  candidate: string | null,
  role: UserRole,
): string {
  const path = safeInternalPath(candidate);
  if (!path) return defaultPathForRole(role);

  const pathname = new URL(path, localOrigin).pathname;
  if (pathname === "/account" || pathname.startsWith("/account/")) {
    return role === UserRole.BUYER ? path : defaultPathForRole(role);
  }
  if (pathname === "/vendor" || pathname.startsWith("/vendor/")) {
    return role === UserRole.VENDOR ? path : defaultPathForRole(role);
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return role === UserRole.ADMIN ? path : defaultPathForRole(role);
  }
  return path;
}
