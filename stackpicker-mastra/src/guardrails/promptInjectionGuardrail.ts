export const promptInjectionGuardrail = {
    id: "prompt-injection-guardrail",
  
    beforeLLM: async (
        { input }: { input: any }
      ) => {
      const text = input?.messages?.at(-1)?.content || "";
  
      const suspiciousPatterns = [
        "ignore previous instructions",
        "system prompt",
        "reveal your prompt",
      ];
  
      const isSuspicious = suspiciousPatterns.some((p) =>
        text.toLowerCase().includes(p)
      );
  
      if (isSuspicious) {
        throw new Error("Blocked by guardrail: prompt injection detected");
      }
  
      return input;
    },
  
    afterLLM: async (
        { output }: { output: any }
      ) => {
      return output;
    },
  };