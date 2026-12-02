import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createCommunicationController } from "../controllers/communication.controller";
import {
  boardCreateSchema,
  boardItemCreateSchema,
  boardItemUpdateSchema,
  boardUpdateSchema,
  phraseCreateSchema,
} from "../validators/schemas";
import type { BoardService } from "../services/board-service";

export function createCommunicationRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  boards: BoardService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const c = createCommunicationController(deps.boards);

  router.get("/boards", requireAuth, (req, res, next) => {
    c.listBoards(req, res).catch(next);
  });
  router.post("/boards", requireAuth, validateBody(boardCreateSchema), (req, res, next) => {
    c.createBoard(req, res).catch(next);
  });
  router.get("/boards/:boardId", requireAuth, (req, res, next) => {
    c.getBoard(req, res).catch(next);
  });
  router.patch(
    "/boards/:boardId",
    requireAuth,
    validateBody(boardUpdateSchema),
    (req, res, next) => {
      c.updateBoard(req, res).catch(next);
    }
  );
  router.delete("/boards/:boardId", requireAuth, (req, res, next) => {
    c.deleteBoard(req, res).catch(next);
  });

  router.get("/boards/:boardId/items", requireAuth, (req, res, next) => {
    c.listItems(req, res).catch(next);
  });
  router.post(
    "/boards/:boardId/items",
    requireAuth,
    validateBody(boardItemCreateSchema),
    (req, res, next) => {
      c.createItem(req, res).catch(next);
    }
  );
  // Item-level update/delete (boardId is resolved from ownership checks).
  router.patch(
    "/items/:itemId",
    requireAuth,
    validateBody(boardItemUpdateSchema),
    (req, res, next) => {
      c.updateItem(req, res).catch(next);
    }
  );
  router.delete("/items/:itemId", requireAuth, (req, res, next) => {
    c.deleteItem(req, res).catch(next);
  });

  router.get("/phrases", requireAuth, (req, res, next) => {
    c.listPhrases(req, res).catch(next);
  });
  router.post("/phrases", requireAuth, validateBody(phraseCreateSchema), (req, res, next) => {
    c.createPhrase(req, res).catch(next);
  });
  router.delete("/phrases/:phraseId", requireAuth, (req, res, next) => {
    c.deletePhrase(req, res).catch(next);
  });

  return router;
}
