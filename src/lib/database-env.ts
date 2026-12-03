export type DatabaseTarget = "development" | "testing";

function readPostgresUrl(name: string) {
  let url: URL;
  try {
    url = new URL(process.env[name] ?? "");
  } catch {
    throw new Error(`${name} ausente ou inválida.`);
  }
  if (!["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.username || !url.password || !/^\/[a-zA-Z0-9_-]+$/.test(url.pathname) ||
      url.hash) {
    throw new Error(`${name} deve ser uma URL PostgreSQL com banco explícito.`);
  }
  return url;
}

function readNeonUrl(name: string) {
  const url = readPostgresUrl(name);
  if (!/^ep-[a-z0-9-]+\.[a-z0-9.-]+\.neon\.tech$/.test(url.hostname) ||
      (url.port && url.port !== "5432") ||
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

export function ciDatabaseMode() {
  if (process.env.DB_EPHEMERAL_CI === undefined && process.env.GITHUB_ACTIONS !== "true") return false;
  if (process.env.GITHUB_ACTIONS !== "true" || process.env.CI !== "true" || process.env.DB_EPHEMERAL_CI !== "1") {
    throw new Error("Os bancos efêmeros exigem o modo explícito do GitHub Actions.");
  }
  return true;
}

function readCiUrl(name: string) {
  const url = readPostgresUrl(name);
  if (url.hostname !== "127.0.0.1" || !url.port || url.port === "0" || url.search) {
    throw new Error(`${name} deve apontar para um serviço PostgreSQL efêmero em 127.0.0.1 com porta explícita.`);
  }
  return url;
}

function validarParNeon(runtime: URL, direct: URL, target: string) {
  if (direct.hostname !== endpoint(direct) ||
      endpoint(runtime) !== direct.hostname ||
      runtime.pathname !== direct.pathname) {
    throw new Error(`As URLs de ${target} devem identificar o mesmo banco e a URL direta não pode usar pooler.`);
  }
}

export function checkedDatabaseUrls() {
  const ci = ciDatabaseMode();
  const read = ci ? readCiUrl : readNeonUrl;
  const development = { runtime: read("DATABASE_URL"), direct: read("DIRECT_URL") };
  const testing = { runtime: read("TEST_DATABASE_URL"), direct: read("TEST_DIRECT_URL") };

  for (const [target, pair] of Object.entries({ development, testing })) {
    if (ci) {
      if (pair.runtime.host !== pair.direct.host || pair.runtime.pathname !== pair.direct.pathname) {
        throw new Error(`As URLs efêmeras de ${target} devem identificar o mesmo banco.`);
      }
    } else {
      validarParNeon(pair.runtime, pair.direct, target);
    }
  }
  const identity = ci ? (url: URL) => url.host : endpoint;
  if (identity(development.direct) === identity(testing.direct)) {
    throw new Error("Development e testing devem usar endpoints distintos.");
  }
  return { development, testing };
}

export function productionReleaseUrls() {
  if (process.env.NODE_ENV !== "production" || ciDatabaseMode() ||
      process.env.DB_RELEASE_TARGET !== "production" || process.env.DB_TARGET !== undefined) {
    throw new Error("A manutenção de produção exige um ambiente de release explícito e separado.");
  }
  const runtime = readNeonUrl("DATABASE_URL");
  const direct = readNeonUrl("PRODUCTION_DIRECT_URL");
  validarParNeon(runtime, direct, "production");
  for (const name of ["DIRECT_URL", "TEST_DATABASE_URL", "TEST_DIRECT_URL"]) {
    if (process.env[name] && endpoint(readNeonUrl(name)) === endpoint(direct)) {
      throw new Error("O endpoint de produção deve ser distinto dos endpoints locais.");
    }
  }
  return { runtime, direct };
}

export function databaseTarget(): DatabaseTarget {
  const target = process.env.DB_TARGET ?? (process.env.NODE_ENV === "test" ? "testing" : "development");
  if ((target !== "development" && target !== "testing") ||
      (process.env.NODE_ENV === "test" && target !== "testing")) {
    throw new Error("DB_TARGET inválido para operações locais.");
  }
  return target;
}
