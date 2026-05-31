export type Board = number[][];
export type MemoBoard = boolean[][][];
export type Difficulty = "easy" | "medium" | "hard" | "expert";

export const DIFFICULTY_HOLES: Record<Difficulty, number> = {
    easy: 35,
    medium: 45,
    hard: 55,
    expert: 70,
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
    easy: "増量期",
    medium: "維持期",
    hard: "減量期",
    expert: "大会当日",
};

export const MAX_MISTAKES = 3;

// フィッシャー・イエーツのシャッフルアルゴリズム
// 配列をインプレースで並び替え
function shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

export function isValid(
    b: Board,
    row: number,
    col: number,
    num: number,
): boolean {
    for (let i = 0; i < 9; i++) {
        if (b[row][i] === num && i !== col) return false;
        if (b[i][col] === num && i !== row) return false;
    }
    const sR = Math.floor(row / 3) * 3;
    const sC = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (
                b[sR + i][sC + j] === num &&
                (sR + i !== row || sC + j !== col)
            ) {
                return false;
            }
        }
    }
    return true;
}

export function solveSudoku(b: Board): boolean {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (b[r][c] === 0) {
                // 1から9の配列を作成し、フィッシャー・イエーツでシャッフル
                const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                for (const n of nums) {
                    if (isValid(b, r, c, n)) {
                        b[r][c] = n;
                        if (solveSudoku(b)) return true;
                        b[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

export function countSolutions(b: Board): number {
    let count = 0;

    function backtrack(tempBoard: Board): void {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (tempBoard[r][c] === 0) {
                    for (let n = 1; n <= 9; n++) {
                        if (isValid(tempBoard, r, c, n)) {
                            tempBoard[r][c] = n;
                            backtrack(tempBoard);
                            tempBoard[r][c] = 0;
                            if (count > 1) return;
                        }
                    }
                    return;
                }
            }
        }
        count++;
    }

    const copy: Board = b.map((row) => [...row]);
    backtrack(copy);
    return count;
}

export function pokeHoles(board: Board, targetHoles: number): void {
    let holes = 0;
    let attempts = 0;
    const maxAttempts = 150;

    // 0〜80のインデックス配列を作成し、フィッシャー・イエーツでシャッフル
    const positions: number[] = shuffle(
        Array.from({ length: 81 }, (_, i) => i),
    );

    for (const pos of positions) {
        if (holes >= targetHoles || attempts > maxAttempts) break;
        const r = Math.floor(pos / 9);
        const c = pos % 9;
        const temp = board[r][c];
        board[r][c] = 0;
        if (countSolutions(board) !== 1) {
            board[r][c] = temp;
            attempts++;
        } else {
            holes++;
        }
    }
}

export function createEmptyBoard(): Board {
    return Array.from({ length: 9 }, () => Array(9).fill(0));
}

export function createEmptyMemoBoard(): MemoBoard {
    return Array.from({ length: 9 }, () =>
        Array.from({ length: 9 }, () => Array(10).fill(false)),
    );
}

export function generateGame(level: Difficulty): {
    board: Board;
    solution: Board;
    initialBoard: Board;
} {
    const board = createEmptyBoard();
    solveSudoku(board);
    const solution: Board = board.map((row) => [...row]);
    pokeHoles(board, DIFFICULTY_HOLES[level]);
    const initialBoard: Board = board.map((row) => [...row]);
    return { board, solution, initialBoard };
}

export function formatTime(seconds: number): string {
    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
}

export function getBestTime(difficulty: Difficulty): number | null {
    const val = localStorage.getItem(`macho_best_${difficulty}`);
    return val ? parseInt(val) : null;
}

export function saveBestTime(difficulty: Difficulty, seconds: number): boolean {
    const current = getBestTime(difficulty);
    if (current === null || seconds < current) {
        localStorage.setItem(`macho_best_${difficulty}`, String(seconds));
        return true;
    }
    return false;
}

export function getMachoRank(seconds: number): string {
    if (seconds < 180) return "伝説のプロビルダー";
    if (seconds < 300) return "期待の超新星";
    if (seconds < 600) return "仕上がってるよ！";
    return "努力の塊";
}

export function countNumberInBoard(
    board: Board,
    solution: Board,
    num: number,
): number {
    if (board.length === 0 || solution.length === 0) return 0;
    let count = 0;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r]?.[c] === num && board[r]?.[c] === solution[r]?.[c])
                count++;
        }
    }
    return count;
}
