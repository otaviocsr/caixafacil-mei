import { afterEach, describe, expect, it, vi } from "vitest";
import { checkedDatabaseUrls, databaseTarget } from "../../src/lib/database-env.ts";

const fakeUrl = (endpoint: string) => `postgresql://fake:fake@${endpoint}.example.aws.neon.tech/fake?sslmode=require`;

function fixtures() {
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
