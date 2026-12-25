const { AIRouter } = require("../lib/gateway");

test("AIRouter instantiates", () => {
  const r = new AIRouter();
  expect(r).toBeDefined();
});
