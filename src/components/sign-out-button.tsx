import { logoutAction } from "@/app/(auth)/actions";

export function SignOutButton() {
  return (
    <form action={logoutAction}>
      <button className="button-secondary" type="submit">Sign out</button>
    </form>
  );
}
