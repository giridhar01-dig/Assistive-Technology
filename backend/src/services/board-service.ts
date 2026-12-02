/** Communication boards + items + saved phrases service. */

import type { Repositories } from "../repositories/interfaces";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";
import type {
  BoardItem,
  CommunicationBoard,
  Locale,
  SavedPhrase,
  UserRecord,
} from "../types";

export class BoardService {
  constructor(private readonly repos: Repositories) {}

  // ---- boards ----

  listBoards(user: UserRecord): Promise<CommunicationBoard[]> {
    return this.repos.boards.listByUser(user.id);
  }

  async getBoard(user: UserRecord, id: string): Promise<CommunicationBoard> {
    const board = await this.repos.boards.findById(id);
    if (!board || board.userId !== user.id) {
      throw ApiError.notFound("board_not_found", "Board not found");
    }
    return board;
  }

  createBoard(
    user: UserRecord,
    input: { title: string; language?: Locale }
  ): Promise<CommunicationBoard> {
    return this.repos.boards.create({
      id: newId("brd"),
      userId: user.id,
      title: input.title,
      language: input.language ?? "en",
      createdAt: new Date().toISOString(),
    });
  }

  async updateBoard(
    user: UserRecord,
    id: string,
    patch: Partial<Pick<CommunicationBoard, "title" | "language">>
  ): Promise<CommunicationBoard> {
    await this.getBoard(user, id);
    return this.repos.boards.update(id, patch);
  }

  async deleteBoard(user: UserRecord, id: string): Promise<void> {
    await this.getBoard(user, id);
    await this.repos.boards.delete(id);
  }

  // ---- items ----

  async listItems(user: UserRecord, boardId: string): Promise<BoardItem[]> {
    await this.getBoard(user, boardId);
    return this.repos.boardItems.listByBoard(boardId);
  }

  async createItem(
    user: UserRecord,
    boardId: string,
    input: { label: string; spokenText?: string; symbol: string }
  ): Promise<BoardItem> {
    await this.getBoard(user, boardId);
    const position = (await this.repos.boardItems.maxPosition(boardId)) + 1;
    return this.repos.boardItems.create({
      id: newId("itm"),
      boardId,
      userId: user.id,
      label: input.label,
      spokenText: input.spokenText ?? input.label,
      symbol: input.symbol,
      position,
    });
  }

  private async ownedItem(
    user: UserRecord,
    itemId: string
  ): Promise<BoardItem> {
    const item = await this.repos.boardItems.findById(itemId);
    if (!item || item.userId !== user.id) {
      throw ApiError.notFound("item_not_found", "Board item not found");
    }
    return item;
  }

  async updateItem(
    user: UserRecord,
    itemId: string,
    patch: Partial<Pick<BoardItem, "label" | "spokenText" | "symbol" | "position">>
  ): Promise<BoardItem> {
    await this.ownedItem(user, itemId);
    return this.repos.boardItems.update(itemId, patch);
  }

  async deleteItem(user: UserRecord, itemId: string): Promise<void> {
    await this.ownedItem(user, itemId);
    await this.repos.boardItems.delete(itemId);
  }

  // ---- phrases ----

  listPhrases(user: UserRecord): Promise<SavedPhrase[]> {
    return this.repos.phrases.listByUser(user.id);
  }

  createPhrase(
    user: UserRecord,
    input: { phrase: string; category: string }
  ): Promise<SavedPhrase> {
    return this.repos.phrases.create({
      id: newId("phr"),
      userId: user.id,
      phrase: input.phrase,
      category: input.category,
      createdAt: new Date().toISOString(),
    });
  }

  async deletePhrase(user: UserRecord, id: string): Promise<void> {
    const phrase = await this.repos.phrases.findById(id);
    if (!phrase || phrase.userId !== user.id) {
      throw ApiError.notFound("phrase_not_found", "Saved phrase not found");
    }
    await this.repos.phrases.delete(id);
  }
}
