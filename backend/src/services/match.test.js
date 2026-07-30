const { computeMatch, calculateScoreFromDistance } = require("./match");

describe("AI Match Logic Service", () => {
  it("should convert vector distances into valid 0-100 scores cleanly", () => {
    // 0 distance is identical match
    expect(calculateScoreFromDistance(0)).toBe(100);
    // 0.25 distance is semi-close
    expect(calculateScoreFromDistance(0.25)).toBe(75);
    // 1.0+ distance is totally unrelated
    expect(calculateScoreFromDistance(1.2)).toBe(0);
  });

  it("should return AI metadata if vectorDistance is supplied", () => {
    const aiResult = computeMatch({}, {}, 0.15); // Distance of 0.15 -> Score 85
    expect(aiResult.score).toBe(85);
    expect(aiResult.label).toBe("🔥 Strong Match");
    expect(aiResult.reason).toContain("AI profile similarity");
  });

  it("should smoothly degrade to keyword computation if vector distance is missing", () => {
    const p = { skills: ["react", "node"], role: "developer" };
    const j = { title: "react developer", description: "looking for node dev" };
    const naiveResult = computeMatch(p, j, null);
    
    // Skills (40) + Role (30) = 70
    expect(naiveResult.score).toBe(70);
    expect(naiveResult.label).toBe("👍 Good Match");
  });
});
