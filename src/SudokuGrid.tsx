import React from "react";
import type { Board, MemoBoard } from "./sudokuUtils";
import type { SelectedCell } from "./useGame";

interface Props {
  board: Board;
  solution: Board;
  initialBoard: Board;
  memoBoard: MemoBoard;
  selectedCell: SelectedCell | null;
  shakeCell: SelectedCell | null;
  onSelect: (row: number, col: number) => void;
}

const SudokuGrid: React.FC<Props> = ({
  board,
  solution,
  initialBoard,
  memoBoard,
  selectedCell,
  shakeCell,
  onSelect,
}) => {
  const getCellClasses = (r: number, c: number): string[] => {
    const classes = ["cell"];
    const isFixed = initialBoard[r][c] !== 0;
    const selNum = selectedCell ? board[selectedCell.row][selectedCell.col] : 0;
    const isSelected = selectedCell?.row === r && selectedCell?.col === c;
    const isSameNum = selNum !== 0 && board[r][c] === selNum;
    const isShaking =
      shakeCell?.row === r && shakeCell?.col === c;

    if (isFixed) classes.push("fixed");
    if (isSelected) classes.push("selected");
    else if (
      selectedCell &&
      (r === selectedCell.row || c === selectedCell.col)
    ) {
      classes.push("primary-line");
    }
    if (isSameNum && !isSelected) classes.push("same-number");
    if (isShaking) classes.push("shake-mini");

    return classes;
  };

  const getCellColor = (r: number, c: number): string | undefined => {
    if (initialBoard[r][c] !== 0) return undefined;
    if (board[r][c] !== 0 && board[r][c] !== solution[r][c]) {
      return "var(--macho-red)";
    }
    return undefined;
  };

  return (
    <div id="grid">
      {Array.from({ length: 9 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => {
          const val = board[r]?.[c];
          const memo = memoBoard[r]?.[c];
          return (
            <div
              key={`${r}-${c}`}
              className={getCellClasses(r, c).join(" ")}
              style={{ color: getCellColor(r, c) }}
              onClick={() => onSelect(r, c)}
            >
              {val !== 0 ? (
                val
              ) : (
                <div className="memo-grid">
                  {Array.from({ length: 9 }, (_, i) => (
                    <div key={i + 1}>{memo?.[i + 1] ? i + 1 : ""}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default SudokuGrid;
