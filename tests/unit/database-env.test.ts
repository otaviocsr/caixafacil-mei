import { afterEach, describe, expect, it, vi } from "vitest";
import { checkedDatabaseUrls, databaseTarget, productionReleaseUrls } from "../../src/lib/database-env.ts";

const fakeUrl = (endpoint: string) => `postgresql://fake:fake@${endpoint}.example.aws.neon.tech/fake?sslmode=require`;

function fixtures() {
  vi.stubEnv("GITHUB_ACTIONS", undefined);
  vi.stubEnv("DB_EPHEMERAL_CI", undefined);
  vi.stubEnv("DATABASE_URL", fakeUrl("ep-dev-pooler"));
  vi.stubEnv("DIRECT_URL", fakeUrl("ep-dev"));
  vi.stubEnv("TEST_DATABASE_URL", fakeUrl("ep-test-pooler"));
  vi.stubEnv("TEST_DIRECT_URL", fakeUrl("ep-test"));
}

afterEach(() => vi.unstubAllEnvs());

describe("Isolamento da configuração de testes", () => {
  it("CFG-01 falha quando uma variável de teste está ausente", () => {
    fixtures();
    vi.stubEnv("TEST_DATABASE_URL", undefined);
    expect(checkedDatabaseUrls).toThrow("TEST_DATABASE_URL ausente ou inválida.");
  });

  it("CFG-02 rejeita o mesmo endpoint, inclusive na variante pooler", () => {
    fixtures();
    vi.stubEnv("TEST_DATABASE_URL", fakeUrl("ep-dev-pooler"));
    vi.stubEnv("TEST_DIRECT_URL", fakeUrl("ep-dev"));
    expect(checkedDatabaseUrls).toThrow("Development e testing devem usar endpoints distintos.");
  });

  it("CFG-03 rejeita selecionar development em um processo de testes", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DB_TARGET", "development");
    expect(databaseTarget).toThrow("DB_TARGET inválido para operações locais.");
  });
});

function bancosCi() {
  vi.stubEnv("CI", "true");
  vi.stubEnv("GITHUB_ACTIONS", "true");
  vi.stubEnv("DB_EPHEMERAL_CI", "1");
  const dev = new URL("postgresql://127.0.0.1:15432/dev_ci");
  dev.username = "ci";
  dev.password = "fixture";
  const test = new URL(dev);
  test.port = "15433";
  test.pathname = "/test_ci";
  for (const key of ["DATABASE_URL", "DIRECT_URL"]) vi.stubEnv(key, dev.href);
  for (const key of ["TEST_DATABASE_URL", "TEST_DIRECT_URL"]) vi.stubEnv(key, test.href);
}

describe("Isolamento dos serviços efêmeros e release", () => {
  it("CFG-04 aceita dois serviços locais distintos somente no modo explícito", () => {
    bancosCi();
    expect(checkedDatabaseUrls().testing.direct.port).toBe("15433");
    vi.stubEnv("GITHUB_ACTIONS", undefined);
    expect(checkedDatabaseUrls).toThrow("modo explícito do GitHub Actions");
  });

  it("CFG-05 rejeita Neon, fallback e endereço compartilhado na CI", () => {
    bancosCi();
    vi.stubEnv("TEST_DIRECT_URL", fakeUrl("ep-test"));
    expect(checkedDatabaseUrls).toThrow("127.0.0.1");
    vi.stubEnv("TEST_DIRECT_URL", undefined);
    expect(checkedDatabaseUrls).toThrow("TEST_DIRECT_URL ausente");
    for (const key of ["TEST_DATABASE_URL", "TEST_DIRECT_URL"]) vi.stubEnv(key, process.env.DIRECT_URL);
    expect(checkedDatabaseUrls).toThrow("endpoints distintos");
    vi.stubEnv("DB_EPHEMERAL_CI", undefined);
    expect(checkedDatabaseUrls).toThrow("modo explícito do GitHub Actions");
  });

  it("CFG-06 rejeita pares de CI em bancos distintos ou redirecionados por parâmetros", () => {
    bancosCi();
    const url = new URL(process.env.TEST_DIRECT_URL!);
    url.pathname = "/outro";
    vi.stubEnv("TEST_DIRECT_URL", url.href);
    expect(checkedDatabaseUrls).toThrow("mesmo banco");
    url.search = "?host=example.invalid";
    vi.stubEnv("TEST_DIRECT_URL", url.href);
    expect(checkedDatabaseUrls).toThrow("127.0.0.1");
  });

  it("CFG-07 exige autorização explícita de release e rejeita o mesmo endpoint local", () => {
    fixtures();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DB_TARGET", undefined);
    vi.stubEnv("DB_RELEASE_TARGET", undefined);
    vi.stubEnv("PRODUCTION_DIRECT_URL", fakeUrl("ep-dev"));
    expect(productionReleaseUrls).toThrow("release explícito");
    vi.stubEnv("DB_RELEASE_TARGET", "production");
    expect(productionReleaseUrls).toThrow("distinto dos endpoints locais");
    vi.stubEnv("DATABASE_URL", fakeUrl("ep-release-pooler"));
    vi.stubEnv("PRODUCTION_DIRECT_URL", fakeUrl("ep-release"));
    expect(productionReleaseUrls().direct.hostname).toBe("ep-release.example.aws.neon.tech");
    vi.stubEnv("GITHUB_ACTIONS", "true");
    vi.stubEnv("CI", "true");
    vi.stubEnv("DB_EPHEMERAL_CI", "1");
    expect(productionReleaseUrls).toThrow("release explícito");
  });
});
