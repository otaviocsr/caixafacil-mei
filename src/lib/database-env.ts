export type DatabaseTarget = "development" | "testing";

function readNeonUrl(name: string) {
  let url: URL;
  try {
    url = new URL(process.env[name] ?? "");
  } catch {
    throw new Error(`${name} ausente ou inválida.`);
  }

  if (!["postgres:", "postgresql:"].includes(url.protocol) ||
      !/^ep-[a-z0-9-]+\.[a-z0-9.-]+\.neon\.tech$/.test(url.hostname) ||
      (url.port && url.port !== "5432") ||
      !url.username || !url.password || !/^\/[a-zA-Z0-9_-]+$/.test(url.pathname) ||
      url.hash ||
      [...url.searchParams.keys()].some((key) => !["sslmode", "channel_binding"].includes(key)) ||
      !["require", "verify-ca", "verify-full"].includes(url.searchParams.get("sslmode") ?? "")) {
    throw new Error(`${name} deve ser uma URL PostgreSQL do Neon com TLS e banco explícito.`);
  }
  url.searchParams.set("sslmode", "verify-full");
  return url;
}

function endpoint(url: URL) {
  return url.hostname.replace(/-pooler\./, ".");
}

export function checkedDatabaseUrls() {
  const development = { runtime: readNeonUrl("DATABASE_URL"), direct: readNeonUrl("DIRECT_URL") };
  const testing = { runtime: readNeonUrl("TEST_DATABASE_URL"), direct: readNeonUrl("TEST_DIRECT_URL") };

  for (const [target, pair] of Object.entries({ development, testing })) {
    if (pair.direct.hostname !== endpoint(pair.direct) ||
        endpoint(pair.runtime) !== pair.direct.hostname ||
        pair.runtime.pathname !== pair.direct.pathname) {
      throw new Error(`As URLs de ${target} devem identificar o mesmo banco e a URL direta não pode usar pooler.`);
    }
  }
  if (endpoint(development.direct) === endpoint(testing.direct)) {
    throw new Error("Development e testing devem usar endpoints distintos.");
  }
  return { development, testing };
}

export function databaseTarget(): DatabaseTarget {
  const target = process.env.DB_TARGET ?? (process.env.NODE_ENV === "test" ? "testing" : "development");
  if ((target !== "development" && target !== "testing") ||
      (process.env.NODE_ENV === "test" && target !== "testing")) {
    throw new Error("DB_TARGET inválido para operações locais.");
  }
  return target;
}
