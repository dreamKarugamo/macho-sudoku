import React, { useEffect } from "react";
import { useGame } from "./useGame";
import SudokuGrid from "./SudokuGrid";
import type { Difficulty } from "./sudokuUtils";
import {
    DIFFICULTY_LABELS,
    MAX_MISTAKES,
    getBestTime,
    formatTime,
    getMachoRank,
} from "./sudokuUtils";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "expert"];

const App: React.FC = () => {
    const {
        state,
        initGame,
        startGame,
        selectCell,
        handleInput,
        togglePause,
        toggleMemo,
        getNumberCounts,
    } = useGame();

    const {
        board,
        solution,
        initialBoard,
        memoBoard,
        selectedCell,
        isMemoMode,
        mistakeCount,
        elapsedSeconds,
        phase,
        difficulty,
        isNewRecord,
        shakeCell,
    } = state;

    const numberCounts = getNumberCounts();
    const bestTime = getBestTime(difficulty);

    useEffect(() => {
        const gridContainer = document.getElementById("grid-container");
        if (!gridContainer) return;
        if (phase === "gameover") {
            gridContainer.classList.add("game-over-shake");
        } else {
            gridContainer.classList.remove("game-over-shake");
        }
    }, [phase]);

    return (
        <div className="gym-container">
            <header>
                <div className="header-eyebrow">SUDOKU TRAINING</div>
                <h1 className="macho-title">カルガモくんのマッチョ数独</h1>
                <div className="header-rule" />
            </header>

            <div className="info-panel">
                <div className="stats">
                    <div id="timer" className="stat-box">
                        <div className="stat-label">TIME</div>
                        <div className="stat-value">
                            {formatTime(elapsedSeconds)}
                        </div>
                    </div>
                    <div className="stat-box gold-rim">
                        <div className="stat-label">BEST</div>
                        <div className="stat-value">
                            {bestTime !== null ? formatTime(bestTime) : "--:--"}
                        </div>
                    </div>
                    <div className="stat-box danger-rim">
                        <div className="stat-label">MISS</div>
                        <div className="stat-value">
                            {mistakeCount} / {MAX_MISTAKES}
                        </div>
                    </div>
                </div>
                <div className="difficulty-container">
                    {DIFFICULTIES.map((d) => (
                        <button
                            key={d}
                            className={`diff-btn${d === difficulty ? " active-diff" : ""}`}
                            onClick={() => initGame(d)}
                        >
                            {DIFFICULTY_LABELS[d]}
                        </button>
                    ))}
                </div>
            </div>

            {/* グリッドエリア */}
            {phase === "start" ? (
                <div id="start-overlay-standalone">
                    <button className="start-btn" onClick={startGame}>
                        <span className="btn-sub">⚔️ 限界を超えろ ⚔️</span>
                        鉄塊を持ち上げる
                        <span
                            style={{
                                fontSize: "0.75em",
                                opacity: 0.65,
                                display: "block",
                            }}
                        >
                            （タップで開始）
                        </span>
                    </button>
                </div>
            ) : (
                <div
                    id="grid-container"
                    className={`macho-frame${phase === "paused" ? " paused" : ""}`}
                >
                    <SudokuGrid
                        board={board}
                        solution={solution}
                        initialBoard={initialBoard}
                        memoBoard={memoBoard}
                        selectedCell={selectedCell}
                        shakeCell={shakeCell}
                        onSelect={selectCell}
                    />
                    <div id="pause-overlay">
                        ⏸ インターバル中
                        <br />
                        <span
                            style={{
                                fontSize: "0.7em",
                                opacity: 0.7,
                                letterSpacing: "2px",
                            }}
                        >
                            RESUME で再開
                        </span>
                    </div>
                </div>
            )}

            {/* 数字パッド */}
            <div id="number-pad" className="macho-keypad">
                {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
                    <button
                        key={n}
                        className={`pad-btn${numberCounts[n] >= 9 ? " completed" : ""}`}
                        disabled={numberCounts[n] >= 9}
                        onClick={() => handleInput(n)}
                    >
                        {n}
                    </button>
                ))}
                <button
                    className="pad-btn delete"
                    onClick={() => handleInput(0)}
                >
                    DEL
                </button>
            </div>

            {/* コントロール */}
            <div className="controls">
                <button
                    id="memo-btn"
                    className={`util-btn${isMemoMode ? " active" : ""}`}
                    onClick={toggleMemo}
                >
                    MEMO {isMemoMode ? "ON" : "OFF"}
                </button>
                <button
                    id="pause-btn"
                    className="util-btn"
                    onClick={togglePause}
                >
                    {phase === "paused" ? "RESUME" : "INTERVAL"}
                </button>
                <button
                    className="util-btn reset-btn"
                    onClick={() => window.location.reload()}
                >
                    RE-REPS
                </button>
            </div>

            {/* ゲームクリアオーバーレイ */}
            {phase === "clear" && (
                <div id="clear-overlay" style={{ display: "flex" }}>
                    <div className="clear-content">
                        <div className="glitter-bg" />
                        <h2 className="clear-title">NO LIMIT!</h2>
                        <p className="clear-subtitle">サイドチェストォォ！！</p>
                        <div className="clear-stats">
                            <div id="final-time">
                                TIME: {formatTime(elapsedSeconds)}
                            </div>
                            <div id="macho-rank">
                                {isNewRecord
                                    ? `【新記録!】称号：${getMachoRank(elapsedSeconds)}`
                                    : `称号：${getMachoRank(elapsedSeconds)}`}
                            </div>
                        </div>
                        <button
                            className="restart-btn"
                            onClick={() => window.location.reload()}
                        >
                            更なる高みへ
                            <br />
                            <span style={{ fontSize: "0.8em", opacity: 0.7 }}>
                                （リロード）
                            </span>
                        </button>
                    </div>
                </div>
            )}

            {/* ゲームオーバーオーバーレイ */}
            {phase === "gameover" && (
                <div id="game-over-overlay">
                    <div className="go-content">
                        <h2 className="go-title">筋肉崩壊</h2>
                        <p className="go-msg">MUSCLE FAILURE...</p>
                        <button
                            className="start-btn"
                            onClick={() => window.location.reload()}
                        >
                            再修行（リロード）
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
