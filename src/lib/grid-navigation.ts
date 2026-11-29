/**
 * Utility for keyboard grid navigation (Arrow keys: Up, Down, Left, Right and Enter)
 * across editable cells in microfinance report tables.
 */
export const handleGridCellKeyDown = (
  e: React.KeyboardEvent<HTMLInputElement>,
  isTextCell = false
) => {
  const key = e.key;
  if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"].includes(key)) {
    return;
  }

  const currentInput = e.currentTarget;
  const currentTd = currentInput.closest("td");
  const currentTr = currentTd?.closest("tr");
  const currentTbody = currentTr?.closest("tbody");

  if (!currentTd || !currentTr || !currentTbody) return;

  const rows = Array.from(currentTbody.querySelectorAll(":scope > tr"));
  const currentRowIndex = rows.indexOf(currentTr);
  if (currentRowIndex === -1) return;

  const cellsInRow = Array.from(currentTr.querySelectorAll(":scope > td"));
  const currentColIndex = cellsInRow.indexOf(currentTd);
  if (currentColIndex === -1) return;

  // For text cells (like samity name), allow user to move caret inside text
  // unless cursor is at boundary or text is selected or Alt/Ctrl is held
  if (isTextCell) {
    if (key === "ArrowLeft") {
      const isAtStart = currentInput.selectionStart === 0 && currentInput.selectionEnd === 0;
      const isAllSelected = currentInput.selectionStart === 0 && currentInput.selectionEnd === currentInput.value.length;
      if (!isAtStart && !isAllSelected && !e.altKey && !e.ctrlKey) {
        return;
      }
    } else if (key === "ArrowRight") {
      const isAtEnd = currentInput.selectionStart === currentInput.value.length && currentInput.selectionEnd === currentInput.value.length;
      const isAllSelected = currentInput.selectionStart === 0 && currentInput.selectionEnd === currentInput.value.length;
      if (!isAtEnd && !isAllSelected && !e.altKey && !e.ctrlKey) {
        return;
      }
    }
  }

  let targetInput: HTMLInputElement | null = null;

  if (key === "ArrowUp" || (key === "Enter" && e.shiftKey)) {
    e.preventDefault();
    // Move to cell in row above
    for (let r = currentRowIndex - 1; r >= 0; r--) {
      const targetTr = rows[r];
      const targetCells = Array.from(targetTr.querySelectorAll(":scope > td"));
      // 1. Try same currentColIndex
      const exactCell = targetCells[currentColIndex];
      const exactInput = exactCell?.querySelector<HTMLInputElement>("input");
      if (exactInput) {
        targetInput = exactInput;
        break;
      }
      // 2. Fallback: closest input in that row
      const inputsInRow = Array.from(targetTr.querySelectorAll<HTMLInputElement>("td input"));
      if (inputsInRow.length > 0) {
        let bestInput = inputsInRow[0];
        let minDiff = 999;
        inputsInRow.forEach((inp) => {
          const td = inp.closest("td");
          const colIdx = td ? Array.from(td.parentElement?.children || []).indexOf(td) : 0;
          const diff = Math.abs(colIdx - currentColIndex);
          if (diff < minDiff) {
            minDiff = diff;
            bestInput = inp;
          }
        });
        targetInput = bestInput;
        break;
      }
    }
  } else if (key === "ArrowDown" || (key === "Enter" && !e.shiftKey)) {
    e.preventDefault();
    // Move to cell in row below
    for (let r = currentRowIndex + 1; r < rows.length; r++) {
      const targetTr = rows[r];
      const targetCells = Array.from(targetTr.querySelectorAll(":scope > td"));
      // 1. Try same currentColIndex
      const exactCell = targetCells[currentColIndex];
      const exactInput = exactCell?.querySelector<HTMLInputElement>("input");
      if (exactInput) {
        targetInput = exactInput;
        break;
      }
      // 2. Fallback: closest input in that row
      const inputsInRow = Array.from(targetTr.querySelectorAll<HTMLInputElement>("td input"));
      if (inputsInRow.length > 0) {
        let bestInput = inputsInRow[0];
        let minDiff = 999;
        inputsInRow.forEach((inp) => {
          const td = inp.closest("td");
          const colIdx = td ? Array.from(td.parentElement?.children || []).indexOf(td) : 0;
          const diff = Math.abs(colIdx - currentColIndex);
          if (diff < minDiff) {
            minDiff = diff;
            bestInput = inp;
          }
        });
        targetInput = bestInput;
        break;
      }
    }
  } else if (key === "ArrowLeft") {
    e.preventDefault();
    // Search leftwards in current row
    for (let c = currentColIndex - 1; c >= 0; c--) {
      const prevCell = cellsInRow[c];
      const inp = prevCell?.querySelector<HTMLInputElement>("input");
      if (inp) {
        targetInput = inp;
        break;
      }
    }
  } else if (key === "ArrowRight") {
    e.preventDefault();
    // Search rightwards in current row
    for (let c = currentColIndex + 1; c < cellsInRow.length; c++) {
      const nextCell = cellsInRow[c];
      const inp = nextCell?.querySelector<HTMLInputElement>("input");
      if (inp) {
        targetInput = inp;
        break;
      }
    }
  }

  if (targetInput) {
    targetInput.focus();
    // Select all text in newly focused cell so typing immediately overwrites
    setTimeout(() => {
      targetInput?.select();
    }, 10);
  }
};
