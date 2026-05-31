import { useState, useEffect, useCallback, useRef } from "react";
import type { Board, MemoBoard, Difficulty } from "./sudokuUtils";
import {
  MAX_MISTAKES,
  isValid,
  createEmptyMemoBoard,
  generateGame,
  saveBestTime,
  countNumberInBoard,
} from "./sudokuUtils";

export type GamePhase = "start" | "playing" | "paused" | "gameover" | "clear";

export interface SelectedCell {
  row: number;
  col: number;
}

export interface GameState {
  board: Board;
  solution: Board;
  initialBoard: Board;
  memoBoard: MemoBoard;
  selectedCell: SelectedCell | null;
  isMemoMode: boolean;
  mistakeCount: number;
  elapsedSeconds: number;
  phase: GamePhase;
  difficulty: Difficulty;
  isNewRecord: boolean;
  shakeCell: SelectedCell | null;
}

const initialState: GameState = {
  board: [],
  solution: [],
  initialBoard: [],
  memoBoard: [],
  selectedCell: null,
  isMemoMode: false,
  mistakeCount: 0,
  elapsedSeconds: 0,
  phase: "start",
  difficulty: "medium",
  isNewRecord: false,
  shakeCell: null,
};

export function useGame() {
  const [state, setState] = useState<GameState>(initialState);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(
    (fromSeconds = 0) => {
      stopTimer();
      startTimeRef.current = Date.now() - fromSeconds * 1000;
      timerRef.current = setInterval(() => {
        setState((prev) => ({
          ...prev,
          elapsedSeconds: Math.floor((Date.now() - startTimeRef.current) / 1000),
        }));
      }, 1000);
    },
    [stopTimer]
  );

  const initGame = useCallback(
    (level: Difficulty) => {
      stopTimer();
      const { board, solution, initialBoard } = generateGame(level);
      const memoBoard = createEmptyMemoBoard();

      setState((prev) => ({
        ...prev,
        board,
        solution,
        initialBoard,
        memoBoard,
        selectedCell: null,
        isMemoMode: false,
        mistakeCount: 0,
        elapsedSeconds: 0,
        difficulty: level,
        isNewRecord: false,
        shakeCell: null,
        phase: prev.phase === "start" ? "start" : "playing",
      }));

      if (state.phase !== "start") {
        startTimer(0);
      }
    },
    [stopTimer, startTimer, state.phase]
  );

  const startGame = useCallback(() => {
    const { board, solution, initialBoard } = generateGame("medium");
    const memoBoard = createEmptyMemoBoard();
    setState((prev) => ({
      ...prev,
      board,
      solution,
      initialBoard,
      memoBoard,
      selectedCell: null,
      isMemoMode: false,
      mistakeCount: 0,
      elapsedSeconds: 0,
      phase: "playing",
      isNewRecord: false,
      shakeCell: null,
    }));
    startTimer(0);
  }, [startTimer]);

  const selectCell = useCallback((row: number, col: number) => {
    setState((prev) => ({
      ...prev,
      selectedCell: { row, col },
    }));
  }, []);

  const handleInput = useCallback(
    (num: number) => {
      setState((prev) => {
        if (!prev.selectedCell || prev.phase !== "playing") return prev;
        const { row, col } = prev.selectedCell;
        if (prev.initialBoard[row][col] !== 0) return prev;

        const newBoard = prev.board.map((r) => [...r]);
        const newMemoBoard = prev.memoBoard.map((r) => r.map((c) => [...c]));
        let newMistakeCount = prev.mistakeCount;
        let newPhase: GamePhase = prev.phase;
        let shakeCell: SelectedCell | null = null;

        if (num === 0) {
          newBoard[row][col] = 0;
          newMemoBoard[row][col] = Array(10).fill(false);
        } else if (prev.isMemoMode) {
          if (newBoard[row][col] === 0) {
            if (isValid(newBoard, row, col, num)) {
              newMemoBoard[row][col][num] = !newMemoBoard[row][col][num];
            } else {
              shakeCell = { row, col };
            }
          }
        } else {
          if (num !== prev.solution[row][col]) {
            newMistakeCount++;
            newBoard[row][col] = num;
            if (newMistakeCount >= MAX_MISTAKES) {
              newPhase = "gameover";
            }
          } else {
            newBoard[row][col] = num;
            newMemoBoard[row][col] = Array(10).fill(false);
            // remove related memos
            for (let i = 0; i < 9; i++) {
              newMemoBoard[row][i][num] = false;
              newMemoBoard[i][col][num] = false;
            }
            const sR = Math.floor(row / 3) * 3;
            const sC = Math.floor(col / 3) * 3;
            for (let i = 0; i < 3; i++)
              for (let j = 0; j < 3; j++)
                newMemoBoard[sR + i][sC + j][num] = false;
          }
        }

        // check clear
        let isNewRecord = prev.isNewRecord;
        if (
          newPhase === "playing" &&
          newBoard.every((r, ri) => r.every((n, ci) => n === prev.solution[ri][ci]))
        ) {
          newPhase = "clear";
          isNewRecord = saveBestTime(prev.difficulty, prev.elapsedSeconds);
        }

        return {
          ...prev,
          board: newBoard,
          memoBoard: newMemoBoard,
          mistakeCount: newMistakeCount,
          phase: newPhase,
          isNewRecord,
          shakeCell,
        };
      });

      // clear shakeCell after animation
      setTimeout(() => {
        setState((prev) => ({ ...prev, shakeCell: null }));
      }, 600);
    },
    []
  );

  const togglePause = useCallback(() => {
    setState((prev) => {
      if (prev.phase === "playing") {
        stopTimer();
        return { ...prev, phase: "paused" };
      } else if (prev.phase === "paused") {
        startTimer(prev.elapsedSeconds);
        return { ...prev, phase: "playing" };
      }
      return prev;
    });
  }, [stopTimer, startTimer]);

  const toggleMemo = useCallback(() => {
    setState((prev) => ({ ...prev, isMemoMode: !prev.isMemoMode }));
  }, []);

  // keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      setState((prev) => {
        if (prev.phase !== "playing" || !prev.selectedCell) return prev;
        const { row, col } = prev.selectedCell;

        if (e.key >= "1" && e.key <= "9") {
          // handled via handleInput below
          return prev;
        }
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          let newR = row;
          let newC = col;
          if (e.key === "ArrowUp") newR = Math.max(0, row - 1);
          if (e.key === "ArrowDown") newR = Math.min(8, row + 1);
          if (e.key === "ArrowLeft") newC = Math.max(0, col - 1);
          if (e.key === "ArrowRight") newC = Math.min(8, col + 1);
          return { ...prev, selectedCell: { row: newR, col: newC } };
        }
        return prev;
      });

      if (e.key >= "1" && e.key <= "9") handleInput(parseInt(e.key));
      if (e.key === "0" || e.key === "Backspace" || e.key === "Delete") handleInput(0);
      if (e.key.toLowerCase() === "m") toggleMemo();
      if (e.key.toLowerCase() === "p") togglePause();
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleInput, toggleMemo, togglePause]);

  // stop timer when phase changes away from playing
  useEffect(() => {
    if (state.phase === "gameover" || state.phase === "clear") {
      stopTimer();
    }
  }, [state.phase, stopTimer]);

  const getNumberCounts = useCallback(() => {
    const counts: Record<number, number> = {};
    if (state.board.length === 0) {
      for (let i = 1; i <= 9; i++) counts[i] = 0;
      return counts;
    }
    for (let i = 1; i <= 9; i++) {
      counts[i] = countNumberInBoard(state.board, state.solution, i);
    }
    return counts;
  }, [state.board, state.solution]);

  return {
    state,
    initGame,
    startGame,
    selectCell,
    handleInput,
    togglePause,
    toggleMemo,
    getNumberCounts,
  };
}
