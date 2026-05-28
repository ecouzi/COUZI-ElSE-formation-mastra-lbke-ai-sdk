import { tool } from "ai";
import z from "zod";

export const calculatorTool = tool({
  description: "Simple calculator",

  inputSchema: z.object({
    a: z.number(),
    b: z.number(),
    operation: z.enum(["add", "sub", "mul", "div"]),
  }),

  execute: async ({ a, b, operation }) => {
    const result =
      operation === "add" ? a + b :
      operation === "sub" ? a - b :
      operation === "mul" ? a * b :
      a / b;

    return { result };
  },
});