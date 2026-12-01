import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getAuthenticatedUser() {
  const user = (await auth())?.user;
  if (!user?.id) return null;
  return { id: user.id, name: user.name };
}

export async function getAuthenticatedUserId() {
  return (await getAuthenticatedUser())?.id ?? null;
}

export async function requireAuthenticatedUser() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return user;
}
