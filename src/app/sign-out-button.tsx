import { logOut } from "@/app/(app)/actions";

export function SignOutButton() {
  return (
    <form action={logOut}>
      <button
        type="submit"
        className="text-sm underline text-zinc-600 dark:text-zinc-400"
      >
        Sign out
      </button>
    </form>
  );
}
