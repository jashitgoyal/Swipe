const { generateProfileEmbedding } = require("./embedder");

// Mock the Google SDK
jest.mock("@google/generative-ai", () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
      getGenerativeModel: () => ({
        embedContent: jest.fn().mockResolvedValue({
          embedding: { values: [0.1, -0.2, 0.5, 0.99] },
        }),
      }),
    })),
  };
});

describe("AI Embedder Service", () => {
  const originalEnv = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    process.env.GEMINI_API_KEY = "mock_test_key";
  });

  afterAll(() => {
    process.env.GEMINI_API_KEY = originalEnv;
  });

  it("should return null if no text is provided", async () => {
    expect(await generateProfileEmbedding("")).toBeNull();
    expect(await generateProfileEmbedding(null)).toBeNull();
    expect(await generateProfileEmbedding(123)).toBeNull();
  });

  it("should securely fetch a vector array for valid string inputs", async () => {
    const vector = await generateProfileEmbedding("React Native Senior Engineer");
    expect(vector).toEqual([0.1, -0.2, 0.5, 0.99]);
    expect(vector.length).toBe(4);
  });
});
