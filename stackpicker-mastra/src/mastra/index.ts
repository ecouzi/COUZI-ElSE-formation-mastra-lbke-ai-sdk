import 'dotenv/config';
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { DuckDBStore } from "@mastra/duckdb";
import { MastraCompositeStore } from '@mastra/core/storage';
import { Observability, MastraStorageExporter, MastraPlatformExporter, SensitiveDataFilter } from '@mastra/observability';
import { stackpickerWorkflow } from './workflows/stackpicker-workflow';
import { stackPickerAgent } from './agents/stackpicker-agent';
import { calculatorAgent } from './agents/calculator-agent';
import { toolCallAppropriatenessScorer, completenessScorer, translationScorer } from './scorers/weather-scorer';
import { promptInjectionGuardrail } from "../guardrails/promptInjectionGuardrail";

export const mastra = new Mastra({
  workflows: { stackpickerWorkflow },
  agents:{
    stackpicker: stackPickerAgent,
    calculator: calculatorAgent,
  },
  processors: { 
    promptInjectionGuardrail,
  },
  server: {
    middleware: [
      async (context, next) => {
        const cookieHeader = context.req.header("Cookie") || "";
  
        const isPaidUser = cookieHeader.includes("paid-user=true");
  
        // ⚠️ extension safe du context
        (context as any).requestContext = {
          paidUser: isPaidUser,
        };
  
        await next();
      },
    ],
  },
  scorers: { toolCallAppropriatenessScorer, completenessScorer, translationScorer },
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({
      id: "mastra-storage",
      url: "file:./mastra.db",
    }),
    domains: {
      observability: await new DuckDBStore().getStore('observability'),
    }
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new MastraStorageExporter(), // Persists observability events to Mastra Storage
          new MastraPlatformExporter(), // Sends observability events to Mastra Platform (if MASTRA_PLATFORM_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
});
