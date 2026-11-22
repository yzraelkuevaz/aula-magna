import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({ available: true }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    get auth() {
      if (!client.available) throw new Error("Missing Supabase environment variable(s)");
      return {};
    },
  },
}));

import { BACKEND_CONFIGURATION_MESSAGE, getBackendConfigurationError } from "./backend-error";

describe("connection availability", () => {
  beforeEach(() => { client.available = true; });
  it("allows access when the generated client initializes", () => {
    expect(getBackendConfigurationError()).toBeNull();
  });
  it("returns a controlled error when the client cannot initialize", () => {
    client.available = false;
    expect(getBackendConfigurationError()?.message).toBe(BACKEND_CONFIGURATION_MESSAGE);
  });
});