import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { PUBLIC_DATA_REVALIDATE_SECONDS } from "@/lib/cache/publicData";

describe("public caching safeguards", () => {
  it("keeps claim flows out of crawler indexes", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules?.disallow).toEqual(expect.arrayContaining(["/claim", "/claim-listing", "/basecamp", "/api", "/admin"]));
  });

  it("revalidates public claim and gallery reads instead of forcing no-store", () => {
    expect(PUBLIC_DATA_REVALIDATE_SECONDS).toBeGreaterThan(0);
  });
});
