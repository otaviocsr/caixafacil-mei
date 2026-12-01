"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { signOut } from "@/lib/auth";
import { requireAuthenticatedUser } from "@/lib/session";
import { origemPermitida } from "@/modules/auth/security";

export async function sair() {
  if (!origemPermitida(await headers())) redirect("/dashboard");
  await requireAuthenticatedUser();
  await signOut({ redirectTo: "/login" });
}
