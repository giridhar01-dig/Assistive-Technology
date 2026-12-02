/**
 * Express application factory.
 *
 * createApp(deps) wires config → repositories → providers → services →
 * controllers → routes. Tests call createApp with fake repositories /
 * AI clients; server.ts builds the production wiring.
 */

import express from "express";
import helmet from "helmet";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import type { AppConfig } from "./config/env";
import { createInMemoryRepositories } from "./repositories/in-memory";
import { createPostgresRepositories } from "./repositories/postgres";
import type { Repositories } from "./repositories/interfaces";
import { createStorageProvider, type StorageProvider } from "./storage/provider";
import type { AiClient } from "./ai/client";
import { HttpAiClient } from "./ai/http-client";
import { LocalAuthProvider } from "./services/local-auth";
import { SupabaseAuthProvider, type SupabaseAuthClient } from "./services/supabase-auth";
import type { AuthProvider } from "./services/auth-provider";
import { AuthService } from "./services/auth";
import { UserService } from "./services/user-service";
import { FileService } from "./services/file-service";
import { JobService } from "./services/job-service";
import { BoardService } from "./services/board-service";
import { DailyLifeService } from "./services/daily-life-service";
import { GeneralService } from "./services/general-service";
import { CmsService } from "./services/cms-service";
import { createUploader } from "./middleware/upload";
import { createApiLimiter } from "./middleware/rate-limit";
import { requestLogger } from "./middleware/request-logger";
import { errorHandler, notFoundHandler } from "./middleware/error";
import { createAuthRoutes } from "./routes/auth.routes";
import { createUsersRoutes } from "./routes/users.routes";
import { createVisionRoutes } from "./routes/vision.routes";
import { createHearingRoutes } from "./routes/hearing.routes";
import { createCommunicationRoutes } from "./routes/communication.routes";
import { createLearningRoutes } from "./routes/learning.routes";
import { createDailyLifeRoutes } from "./routes/daily-life.routes";
import { createGeneralRoutes } from "./routes/general.routes";
import { createJobsRoutes } from "./routes/jobs.routes";
import { createKnowledgeRoutes } from "./routes/knowledge.routes";
import { createCmsRoutes } from "./routes/cms.routes";

export interface AppDeps {
  config: AppConfig;
  /**
   * Persistence override for tests. Defaults to PostgreSQL when
   * DATABASE_URL is configured, otherwise the TEMPORARY in-memory adapter.
   */
  repos?: Repositories;
  /** Injectable for tests; defaults to the HTTP FastAPI client. */
  aiClient?: AiClient;
  /** Injectable for tests; defaults to local/supabase per config. */
  authProvider?: AuthProvider;
  /** Optional Supabase client factory (see SupabaseAuthProvider). */
  supabaseClient?: ConstructorParameters<typeof SupabaseAuthProvider>[2];
  /** Injectable storage for tests; defaults per config.storageProvider. */
  storage?: StorageProvider;
}

export function createApp(deps: AppDeps): express.Express {
  const { config } = deps;
  const repos =
    deps.repos ??
    (config.databaseUrl
      ? createPostgresRepositories(config.databaseUrl)
      : createInMemoryRepositories());
  const storage = deps.storage ?? createStorageProvider(config);
  const ai = deps.aiClient ?? new HttpAiClient(config.aiServiceUrl);

  let authProvider = deps.authProvider;
  if (!authProvider) {
    if (config.authProvider === "supabase" && config.supabaseUrl && config.supabaseServiceRoleKey) {
      const client =
        deps.supabaseClient ??
        (createClient(config.supabaseUrl, config.supabaseServiceRoleKey) as unknown as SupabaseAuthClient);
      authProvider = new SupabaseAuthProvider(config, repos, client);
    } else {
      authProvider = new LocalAuthProvider(config, repos);
    }
  }

  const auth = new AuthService(repos, authProvider);
  const users = new UserService(repos);
  const files = new FileService(repos, storage);
  const jobs = new JobService(repos, ai, config.aiTimeoutMs, config.allowAiSimulation);
  const boards = new BoardService(repos);
  const reminders = new DailyLifeService(repos);
  const general = new GeneralService(repos);
  const cms = new CmsService(repos);
  const upload = createUploader();

  const app = express();
  app.disable("x-powered-by");
  // Behind a reverse proxy set TRUST_PROXY=true so rate limits see real
  // client IPs (X-Forwarded-For) instead of the proxy's address.
  if (config.trustProxy) {
    app.set("trust proxy", 1);
  }

  // Security headers + CORS (explicit allowlist; credentials supported).
  // API-only responses: never allow framing (DENY, stricter than the
  // helmet default of SAMEORIGIN).
  app.use(helmet({ frameguard: { action: "deny" } }));
  // Reject disallowed cross-origin requests with 403. The cors package
  // alone would let them through header-less and return 200.
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && !config.corsOrigins.includes("*") && !config.corsOrigins.includes(origin)) {
      res.status(403).json({
        error: { code: "forbidden", message: "Origin not allowed" },
      });
      return;
    }
    next();
  });
  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin/non-browser requests (no Origin header).
        if (!origin || config.corsOrigins.includes("*") || config.corsOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(requestLogger);
  app.use("/api/v1", createApiLimiter(config));

  const router = express.Router();

  router.use(
    "/auth",
    createAuthRoutes({ config, auth, authProvider, repos })
  );
  router.use(
    "/users",
    createUsersRoutes({ authProvider, repos, users })
  );
  router.use(
    "/vision",
    createVisionRoutes({ authProvider, repos, files, jobs, upload, config })
  );
  router.use(
    "/hearing",
    createHearingRoutes({ authProvider, repos, files, jobs, upload })
  );
  router.use(
    "/communication",
    createCommunicationRoutes({ authProvider, repos, boards })
  );
  router.use(
    "/learning",
    createLearningRoutes({ authProvider, repos, jobs })
  );
  router.use(
    "/daily-life",
    createDailyLifeRoutes({ authProvider, repos, reminders })
  );
  router.use(
    "/",
    createGeneralRoutes({ config, authProvider, repos, general })
  );
  router.use(
    "/jobs",
    createJobsRoutes({ authProvider, repos, jobs })
  );
  router.use(
    "/knowledge",
    createKnowledgeRoutes({ repos })
  );
  router.use(
    "/admin/cms",
    createCmsRoutes({ authProvider, repos, cms, files, upload })
  );

  app.use("/api/v1", router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  // Expose services for server boot (demo seeding) and integration tests.
  app.locals.services = {
    auth,
    users,
    files,
    jobs,
    boards,
    reminders,
    general,
    cms,
    repos,
    authProvider,
    storage,
    config,
  };

  return app;
}
