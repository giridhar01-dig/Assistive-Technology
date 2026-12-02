/** Communication module: boards CRUD, board items CRUD, saved phrases. */

import type { Request, Response } from "express";
import type { BoardService } from "../services/board-service";
import { ok } from "../utils/responses";

export function createCommunicationController(boards: BoardService) {
  return {
    // boards
    async listBoards(req: Request, res: Response): Promise<void> {
      ok(res, await boards.listBoards(req.user!));
    },
    async getBoard(req: Request, res: Response): Promise<void> {
      ok(res, await boards.getBoard(req.user!, req.params.boardId!));
    },
    async createBoard(req: Request, res: Response): Promise<void> {
      ok(res, await boards.createBoard(req.user!, req.body), 201);
    },
    async updateBoard(req: Request, res: Response): Promise<void> {
      ok(res, await boards.updateBoard(req.user!, req.params.boardId!, req.body));
    },
    async deleteBoard(req: Request, res: Response): Promise<void> {
      await boards.deleteBoard(req.user!, req.params.boardId!);
      ok(res, { message: "Board deleted" });
    },
    // items
    async listItems(req: Request, res: Response): Promise<void> {
      ok(res, await boards.listItems(req.user!, req.params.boardId!));
    },
    async createItem(req: Request, res: Response): Promise<void> {
      ok(res, await boards.createItem(req.user!, req.params.boardId!, req.body), 201);
    },
    async updateItem(req: Request, res: Response): Promise<void> {
      ok(res, await boards.updateItem(req.user!, req.params.itemId!, req.body));
    },
    async deleteItem(req: Request, res: Response): Promise<void> {
      await boards.deleteItem(req.user!, req.params.itemId!);
      ok(res, { message: "Board item deleted" });
    },
    // phrases
    async listPhrases(req: Request, res: Response): Promise<void> {
      ok(res, await boards.listPhrases(req.user!));
    },
    async createPhrase(req: Request, res: Response): Promise<void> {
      ok(res, await boards.createPhrase(req.user!, req.body), 201);
    },
    async deletePhrase(req: Request, res: Response): Promise<void> {
      await boards.deletePhrase(req.user!, req.params.phraseId!);
      ok(res, { message: "Saved phrase deleted" });
    },
  };
}
