import { handlers } from "@/lib/auth";
import { getAuthenticatedUserId } from "@/lib/session";
import { origemPermitida } from "@/modules/auth/security";

export const GET = handlers.GET;

export async function POST(request: Parameters<typeof handlers.POST>[0]) {
  if (!origemPermitida(request.headers)) {
    return Response.json({ erro: "Origem não autorizada." }, { status: 403 });
  }
  const action = new URL(request.url).pathname.split("/").at(-1);
  if ((action === "session" || action === "signout") && !await getAuthenticatedUserId()) {
    return Response.json({ erro: "Sessão necessária." }, { status: 401 });
  }
  return handlers.POST(request);
}
