const { AIRouter, CacheLayer, UsageTracker, providers } = require("../lib/gateway");

describe("AIRouter", () => {
  test("uses the selected strategy without making provider requests", () => {
    expect(providers.length).toBeGreaterThan(0);
    expect(new AIRouter("cost").selectProvider().costPer1MTokens).toBe(Math.min(...providers.map(p => p.costPer1MTokens)));
    expect(new AIRouter("speed").selectProvider().avgLatencyMs).toBe(Math.min(...providers.map(p => p.avgLatencyMs)));
    expect(new AIRouter("quality").selectProvider().qualityScore).toBe(Math.max(...providers.map(p => p.qualityScore)));
  });
});

describe("CacheLayer", () => {
  afterEach(() => jest.useRealTimers());

  test("retains a hit until expiry then evicts it", () => {
    jest.useFakeTimers().setSystemTime(10000);
    const cache = new CacheLayer(100);
    expect(cache.get("x")).toBeNull();
    cache.set("x", { content: "fixture" });
    expect(cache.get("x")).toEqual({ content: "fixture" });
    jest.setSystemTime(10101);
    expect(cache.get("x")).toBeNull();
    expect(cache.size()).toBe(0);
  });

  test("clear removes every item", () => {
    const cache = new CacheLayer();
    cache.set("x", 1);
    cache.set("y", 2);
    cache.clear();
    expect(cache.size()).toBe(0);
    expect(cache.get("y")).toBeNull();
  });
});

describe("UsageTracker", () => {
  test("isolates providers and aggregates cost, tokens, and latency", () => {
    const usage = new UsageTracker();
    expect(usage.getStats("absent")).toBeNull();
    usage.track("a", 20, 0.1, 100);
    usage.track("a", 30, 0.2, 300);
    usage.track("b", 40, 0.5, 200);
    expect(usage.getStats("a")).toMatchObject({ totalRequests: 2, totalTokens: 50, avgLatency: 200 });
    expect(usage.getStats("a").totalCost).toBeCloseTo(0.3);
    expect(usage.getStats("b")).toMatchObject({ totalRequests: 1, totalTokens: 40 });
    expect(Object.keys(usage.getAllStats()).sort()).toEqual(["a", "b"]);
  });
});
