"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/ui/card";
import { Select, TextInput, TextArea } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/contexts/toast-context";
import { useAccessibility } from "@/contexts/accessibility-context";
import api, { ApiFailure } from "@/lib/api/client";
import { useAsync } from "@/lib/hooks";
import { LOCALES } from "@/lib/utils/constants";
import { hasErrors, validateBoard, validateBoardItem, validatePhrase, type FieldErrors } from "@/lib/utils/validation";
import type { BoardItem, CommunicationBoard, Locale, SavedPhrase } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { speak, stopSpeaking } from "@/lib/utils/speech";

const SYMBOL_SUGGESTIONS = ["💬", "👋", "🙏", "💧", "🍽️", "🤕", "✅", "❌", "❤️", "☀️", "🌙", "📞", "🏠", "🛒", "💊", "🎵"];

type DialogState =
  | { kind: "none" }
  | { kind: "create-board" }
  | { kind: "edit-board"; board: CommunicationBoard }
  | { kind: "delete-board"; board: CommunicationBoard }
  | { kind: "add-item" }
  | { kind: "edit-item"; item: BoardItem };

export function CommunicationPageView() {
  const { success, error: showError } = useToast();
  const { prefs } = useAccessibility();

  const boardsState = useAsync(() => api.boards.list(), []);
  const phrasesState = useAsync(() => api.phrases.list(), []);

  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [items, setItems] = useState<BoardItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>({ kind: "none" });

  // Sentence builder buffer.
  const [sentence, setSentence] = useState("");

  const boards = boardsState.data ?? [];
  // Auto-select the first board by deriving it — no effect needed.
  const effectiveBoardId = activeBoardId ?? boards[0]?.id ?? null;
  const activeBoard = boards.find((b) => b.id === effectiveBoardId) ?? null;

  const loadItems = useCallback(async (boardId: string) => {
    // Deferred so the calling effect performs no synchronous state updates.
    await Promise.resolve();
    setItemsLoading(true);
    setItemsError(null);
    try {
      const next = await api.boardItems.list(boardId);
      setItems(next);
    } catch (err) {
      setItemsError(err instanceof Error ? err.message : "Could not load board items.");
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Entire body deferred: the effect itself performs no synchronous
    // state updates (react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      if (effectiveBoardId) {
        void loadItems(effectiveBoardId);
      } else {
        setItems([]);
      }
    });
  }, [effectiveBoardId, loadItems]);

  const speakText = (text: string) => {
    speak(text, { rate: prefs.speechRate, lang: prefs.preferredLanguage });
  };

  const appendToSentence = (text: string) => {
    setSentence((prev) => (prev ? `${prev} ${text}` : text));
  };

  const handleSpeakSentence = () => {
    if (!sentence.trim()) return;
    speakText(sentence);
    success("Speaking your sentence.");
  };

  const handleClearSentence = () => {
    stopSpeaking();
    setSentence("");
  };

  /* --------------------------- Board dialogs --------------------------- */

  const closeDialog = () => setDialog({ kind: "none" });

  const handleDeleteBoard = async () => {
    if (dialog.kind !== "delete-board") return;
    try {
      await api.boards.delete(dialog.board.id);
      success(`Board "${dialog.board.title}" deleted.`);
      if (effectiveBoardId === dialog.board.id) setActiveBoardId(null);
      closeDialog();
      boardsState.reload();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Delete failed.");
      throw err;
    }
  };

  const handleDeleteItem = async (item: BoardItem) => {
    try {
      await api.boardItems.delete(item.id);
      success(`"${item.label}" removed.`);
      if (effectiveBoardId) void loadItems(effectiveBoardId);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not remove the item.");
    }
  };

  return (
    <>
      <PageHeader
        title="Communication Assistant"
        description="Build sentences from picture tiles, speak them aloud, and keep frequently used phrases one tap away."
        icon="message"
        actions={
          <Button
            iconLeft="plus"
            onClick={() => setDialog({ kind: "create-board" })}
            disabled={!boardsState.data}
          >
            New board
          </Button>
        }
      />

      {/* --------------------------- Boards ---------------------------- */}
      <section aria-labelledby="boards-heading">
        <h2 id="boards-heading" className="mb-3 text-lg font-bold">
          Your boards
        </h2>
        {boardsState.loading ? (
          <LoadingState label="Loading boards…" />
        ) : boardsState.error ? (
          <ErrorState message={boardsState.error} onRetry={boardsState.reload} />
        ) : boards.length === 0 ? (
          <EmptyState
            icon="message"
            title="No boards yet"
            description="Create your first picture board to start communicating with taps."
            action={
              <Button onClick={() => setDialog({ kind: "create-board" })} iconLeft="plus">
                Create board
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-wrap gap-2">
            {boards.map((board) => {
              const active = board.id === effectiveBoardId;
              return (
                <li key={board.id} className="flex items-stretch">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveBoardId(board.id)}
                    className={cn(
                      "rounded-l-lg border-2 px-4 py-2.5 text-sm font-bold transition-colors",
                      active
                        ? "border-primary bg-primary-soft text-primary-text"
                        : "border-border bg-surface text-text hover:bg-surface-2"
                    )}
                  >
                    {board.title}
                  </button>
                  <div className="flex overflow-hidden rounded-r-lg border-2 border-l-0 border-border">
                    <button
                      type="button"
                      aria-label={`Edit board ${board.title}`}
                      onClick={() => setDialog({ kind: "edit-board", board })}
                      className="px-2.5 text-muted hover:bg-surface-2 hover:text-text"
                    >
                      <Icon name="pencil" size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete board ${board.title}`}
                      onClick={() => setDialog({ kind: "delete-board", board })}
                      className="px-2.5 text-danger-text hover:bg-danger-soft"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {activeBoard ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* --------------------------- Tiles --------------------------- */}
          <section aria-labelledby="tiles-heading">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="tiles-heading" className="text-lg font-bold">
                {activeBoard.title}
                <Badge tone="neutral" className="ml-2">
                  {items.length} tiles
                </Badge>
              </h2>
              <Button
                size="sm"
                iconLeft="plus"
                onClick={() => setDialog({ kind: "add-item" })}
              >
                Add tile
              </Button>
            </div>

            {itemsLoading ? (
              <LoadingState label="Loading tiles…" />
            ) : itemsError ? (
              <ErrorState message={itemsError} onRetry={() => effectiveBoardId && void loadItems(effectiveBoardId)} />
            ) : items.length === 0 ? (
              <EmptyState
                icon="plus"
                title="This board is empty"
                description="Add picture tiles with a label and the words that should be spoken."
                action={
                  <Button onClick={() => setDialog({ kind: "add-item" })} iconLeft="plus">
                    Add first tile
                  </Button>
                }
              />
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {items.map((item) => (
                  <li key={item.id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => {
                        speakText(item.spokenText);
                        appendToSentence(item.spokenText);
                      }}
                      aria-label={`Speak: ${item.spokenText}`}
                      className="flex flex-col items-center gap-1.5 rounded-xl border-2 border-border bg-surface p-4 text-center transition-colors hover:border-primary hover:bg-primary-soft"
                    >
                      <span aria-hidden="true" className="text-3xl">
                        {item.symbol}
                      </span>
                      <span className="text-sm font-bold">{item.label}</span>
                    </button>
                    <div className="mt-1 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDialog({ kind: "edit-item", item })}
                        aria-label={`Edit tile ${item.label}`}
                        className="rounded p-1.5 text-muted hover:bg-surface-2 hover:text-text"
                      >
                        <Icon name="pencil" size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteItem(item)}
                        aria-label={`Delete tile ${item.label}`}
                        className="rounded p-1.5 text-muted hover:bg-danger-soft hover:text-danger-text"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ------------------- Sentence + phrases column ---------------- */}
          <div className="space-y-6">
            <section
              aria-labelledby="sentence-heading"
              className="ui-card p-5"
              aria-live="polite"
            >
              <h2 id="sentence-heading" className="text-lg font-bold">
                My sentence
              </h2>
              <p className="mt-2 min-h-16 rounded-lg bg-surface-2 p-3 text-text">
                {sentence || (
                  <span className="text-muted">Tap tiles to build a sentence…</span>
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  onClick={handleSpeakSentence}
                  disabled={!sentence.trim()}
                  iconLeft="volume"
                >
                  Speak sentence
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setSentence((prev) => prev.split(" ").slice(0, -1).join(" "))}
                  disabled={!sentence.trim()}
                  iconLeft="x"
                >
                  Undo word
                </Button>
                <Button variant="ghost" onClick={handleClearSentence} disabled={!sentence.trim()}>
                  Clear
                </Button>
              </div>
            </section>

            <section aria-labelledby="phrases-heading" className="ui-card p-5">
              <div className="flex items-center justify-between">
                <h2 id="phrases-heading" className="text-lg font-bold">
                  Saved phrases
                </h2>
                <AddPhraseButton onAdded={() => phrasesState.reload()} />
              </div>

              {phrasesState.loading ? (
                <LoadingState label="Loading phrases…" />
              ) : phrasesState.error ? (
                <ErrorState message={phrasesState.error} onRetry={phrasesState.reload} />
              ) : (phrasesState.data ?? []).length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  No saved phrases yet. Add sentences you use often.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {(phrasesState.data ?? []).map((phrase) => (
                    <PhraseRow
                      key={phrase.id}
                      phrase={phrase}
                      onSpeak={speakText}
                      onSpoken={() => success("Speaking phrase.")}
                      onDelete={async () => {
                        try {
                          await api.phrases.delete(phrase.id);
                          success("Phrase deleted.");
                          phrasesState.reload();
                        } catch (err) {
                          showError(err instanceof Error ? err.message : "Delete failed.");
                        }
                      }}
                    />
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      ) : boards.length > 0 && !boardsState.loading ? (
        <div className="mt-8">
          <EmptyState
            icon="message"
            title="Select a board"
            description="Choose one of your boards above to start tapping out sentences."
          />
        </div>
      ) : null}

      {/* --------------------------- Dialogs ----------------------------
          Dialogs mount fresh (via key) whenever one opens, so their form
          state always starts from the right initial values. */}
      {dialog.kind === "create-board" || dialog.kind === "edit-board" ? (
        <BoardDialog
          key={dialog.kind === "edit-board" ? `edit-${dialog.board.id}` : "create"}
          mode={dialog.kind === "edit-board" ? "edit" : "create"}
          board={dialog.kind === "edit-board" ? dialog.board : null}
          onClose={closeDialog}
          onSaved={(message) => {
            success(message);
            closeDialog();
            boardsState.reload();
          }}
          onError={showError}
        />
      ) : null}

      {dialog.kind === "delete-board" ? (
        <ConfirmDialog
          open
          title="Delete board?"
          message={`"${dialog.board.title}" and all of its tiles will be permanently deleted.`}
          confirmLabel="Delete board"
          destructive
          onConfirm={handleDeleteBoard}
          onCancel={closeDialog}
        />
      ) : null}

      {dialog.kind === "add-item" || dialog.kind === "edit-item" ? (
        <ItemDialog
          key={dialog.kind === "edit-item" ? `edit-${dialog.item.id}` : "add"}
          mode={dialog.kind === "edit-item" ? "edit" : "add"}
          item={dialog.kind === "edit-item" ? dialog.item : null}
          boardId={effectiveBoardId}
          onClose={closeDialog}
          onSaved={(message) => {
            success(message);
            closeDialog();
            if (effectiveBoardId) void loadItems(effectiveBoardId);
          }}
          onError={showError}
        />
      ) : null}
    </>
  );
}

/* ----------------------------- Board dialog ----------------------------- */

function BoardDialog({
  mode,
  board,
  onClose,
  onSaved,
  onError,
}: {
  mode: "create" | "edit";
  board: CommunicationBoard | null;
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}) {
  const isEdit = mode === "edit";

  // The parent mounts this component fresh per dialog session, so plain
  // initial state is correct — no reset effect required.
  const [title, setTitle] = useState(board?.title ?? "");
  const [language, setLanguage] = useState<Locale>(board?.language ?? "en");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateBoard({ title });
    setErrors(validation);
    if (hasErrors(validation)) return;

    setBusy(true);
    try {
      if (isEdit) {
        if (!board) return;
        await api.boards.update(board.id, { title, language });
        onSaved("Board updated.");
      } else {
        await api.boards.create({ title, language });
        onSaved("Board created.");
      }
    } catch (err) {
      if (err instanceof ApiFailure && err.fields) setErrors(err.fields);
      onError(err instanceof Error ? err.message : "Could not save the board.");
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit board" : "Create a board"}
      description="Boards group tiles for different situations."
      busy={busy}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="board-form" loading={busy}>
            {isEdit ? "Save changes" : "Create board"}
          </Button>
        </>
      }
    >
      <form id="board-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextInput
          label="Board title"
          name="board-title"
          required
          value={title}
          error={errors.title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g., At the restaurant"
        />
        <Select
          label="Board language"
          name="board-language"
          value={language}
          options={LOCALES.map((l) => ({ value: l.value, label: l.label }))}
          onChange={(event) => setLanguage(event.target.value as Locale)}
        />
      </form>
    </Modal>
  );
}

/* ------------------------------ Item dialog ----------------------------- */

function ItemDialog({
  mode,
  item,
  boardId,
  onClose,
  onSaved,
  onError,
}: {
  mode: "add" | "edit";
  item: BoardItem | null;
  boardId: string | null;
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}) {
  const isEdit = mode === "edit";

  // Mounted fresh per dialog session — initial state needs no reset effect.
  const [label, setLabel] = useState(item?.label ?? "");
  const [spokenText, setSpokenText] = useState(item?.spokenText ?? "");
  const [symbol, setSymbol] = useState(item?.symbol ?? "💬");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  if (!boardId) return null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateBoardItem({ label, spokenText });
    setErrors(validation);
    if (hasErrors(validation)) return;

    setBusy(true);
    try {
      if (isEdit && item) {
        await api.boardItems.update(item.id, { label, spokenText, symbol });
        onSaved("Tile updated.");
      } else {
        await api.boardItems.create(boardId, { label, spokenText, symbol });
        onSaved("Tile added.");
      }
    } catch (err) {
      if (err instanceof ApiFailure && err.fields) setErrors(err.fields);
      onError(err instanceof Error ? err.message : "Could not save the tile.");
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit tile" : "Add a tile"}
      description="The spoken text is what you hear when the tile is tapped."
      busy={busy}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="item-form" loading={busy}>
            {isEdit ? "Save tile" : "Add tile"}
          </Button>
        </>
      }
    >
      <form id="item-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="flex gap-4">
          <div className="w-28">
            <TextInput
              label="Symbol"
              name="item-symbol"
              value={symbol}
              maxLength={4}
              onChange={(event) => setSymbol(event.target.value)}
            />
          </div>
          <div className="flex-1">
            <TextInput
              label="Label"
              name="item-label"
              required
              value={label}
              error={errors.label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="e.g., Water"
            />
          </div>
        </div>

        <div aria-label="Symbol suggestions" className="flex flex-wrap gap-1.5" role="group">
          {SYMBOL_SUGGESTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setSymbol(emoji)}
              aria-label={`Use symbol ${emoji}`}
              aria-pressed={symbol === emoji}
              className={cn(
                "rounded border p-1.5 text-xl",
                symbol === emoji
                  ? "border-primary bg-primary-soft"
                  : "border-border bg-surface hover:bg-surface-2"
              )}
            >
              {emoji}
            </button>
          ))}
        </div>

        <TextArea
          label="Spoken text"
          name="item-spoken"
          required
          rows={3}
          showCount
          maxLength={200}
          value={spokenText}
          error={errors.spokenText}
          onChange={(event) => setSpokenText(event.target.value)}
          placeholder="e.g., I would like some water, please."
        />
      </form>
    </Modal>
  );
}

/* ------------------------------ Phrases --------------------------------- */

function AddPhraseButton({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [phrase, setPhrase] = useState("");
  const [category, setCategory] = useState("Needs");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const { success, error: showError } = useToast();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validatePhrase({ phrase, category });
    setErrors(validation);
    if (hasErrors(validation)) return;
    setBusy(true);
    try {
      await api.phrases.create({ phrase, category });
      success("Phrase saved.");
      setPhrase("");
      setOpen(false);
      onAdded();
    } catch (err) {
      if (err instanceof ApiFailure && err.fields) setErrors(err.fields);
      showError(err instanceof Error ? err.message : "Could not save the phrase.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="secondary" iconLeft="plus" onClick={() => setOpen(true)}>
        Add phrase
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Save a phrase"
        description="Keep sentences you use often within easy reach."
        busy={busy}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" form="phrase-form" loading={busy}>
              Save phrase
            </Button>
          </>
        }
      >
        <form id="phrase-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <TextArea
            label="Phrase"
            name="phrase"
            required
            rows={3}
            showCount
            maxLength={200}
            value={phrase}
            error={errors.phrase}
            onChange={(event) => setPhrase(event.target.value)}
            placeholder="e.g., Could you speak more slowly, please?"
          />
          <TextInput
            label="Category"
            name="phrase-category"
            required
            value={category}
            error={errors.category}
            onChange={(event) => setCategory(event.target.value)}
            hint="Used to group phrases (Needs, Conversation, Routine…)."
          />
        </form>
      </Modal>
    </>
  );
}

function PhraseRow({
  phrase,
  onSpeak,
  onSpoken,
  onDelete,
}: {
  phrase: SavedPhrase;
  onSpeak: (text: string) => void;
  onSpoken: () => void;
  onDelete: () => void | Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="flex items-start gap-2 rounded-lg border border-border bg-surface-2 p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{phrase.phrase}</p>
        <p className="mt-0.5 text-xs text-muted">{phrase.category}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          onSpeak(phrase.phrase);
          onSpoken();
        }}
        aria-label={`Speak phrase: ${phrase.phrase}`}
        className="rounded-lg border border-border bg-surface p-2 text-primary-text hover:bg-primary-soft"
      >
        <Icon name="volume" size={16} />
      </button>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete phrase: ${phrase.phrase}`}
        className="rounded-lg border border-border bg-surface p-2 text-danger-text hover:bg-danger-soft"
      >
        <Icon name="trash" size={16} />
      </button>
      {confirming ? (
        <ConfirmDialog
          open
          title="Delete phrase?"
          message={`"${phrase.phrase}" will be permanently removed.`}
          confirmLabel="Delete"
          destructive
          onConfirm={async () => {
            await onDelete();
            setConfirming(false);
          }}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </li>
  );
}
