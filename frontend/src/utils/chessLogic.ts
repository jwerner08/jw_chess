export type PieceType = 'P' | 'p' | 'K' | 'k' | 'Q' | 'q' | 'R' | 'r' | 'B' | 'b' | 'N' | 'n';
export type Color = 'white' | 'black';

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  capturedPiece?: Piece | null;
  isEnPassant?: boolean;
  isCastling?: boolean;
  promotionPiece?: PieceType;
}

export interface GameState {
  board: (Piece | null)[][];
  currentTurn: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  winner?: Color;
  moveHistory: Move[];
  enPassantTarget?: Position | null;
  castlingRights: {
    whiteKingSide: boolean;
    whiteQueenSide: boolean;
    blackKingSide: boolean;
    blackQueenSide: boolean;
  };
}

export function initializeBoard(): (Piece | null)[][] {
  const initialPieces = [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
  ];

  return initialPieces.map(row =>
    row.map(piece => {
      if (!piece) return null;
      return {
        type: piece as PieceType,
        color: piece === piece.toUpperCase() ? 'white' : 'black'
      };
    })
  );
}

export function initializeGameState(): GameState {
  return {
    board: initializeBoard(),
    currentTurn: 'white',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    moveHistory: [],
    enPassantTarget: null,
    castlingRights: {
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    }
  };
}

function isPathClear(board: (Piece | null)[][], from: Position, to: Position): boolean {
  const rowDiff = to.row - from.row;
  const colDiff = to.col - from.col;
  const rowStep = rowDiff === 0 ? 0 : rowDiff / Math.abs(rowDiff);
  const colStep = colDiff === 0 ? 0 : colDiff / Math.abs(colDiff);

  let currentRow = from.row + rowStep;
  let currentCol = from.col + colStep;

  while (currentRow !== to.row || currentCol !== to.col) {
    if (board[currentRow][currentCol] !== null) {
      return false;
    }
    currentRow += rowStep;
    currentCol += colStep;
  }

  return true;
}

function isValidPawnMove(board: (Piece | null)[][], from: Position, to: Position, piece: Piece, enPassantTarget?: Position | null): boolean {
  const direction = piece.color === 'white' ? -1 : 1;
  const startRow = piece.color === 'white' ? 6 : 1;
  const rowDiff = to.row - from.row;
  const colDiff = Math.abs(to.col - from.col);

  if (colDiff === 0) {
    if (rowDiff === direction && board[to.row][to.col] === null) {
      return true;
    }
    if (from.row === startRow && rowDiff === 2 * direction && 
        board[to.row][to.col] === null && 
        board[from.row + direction][from.col] === null) {
      return true;
    }
  }

  if (colDiff === 1 && rowDiff === direction) {
    const targetPiece = board[to.row][to.col];
    if (targetPiece && targetPiece.color !== piece.color) {
      return true;
    }
    if (enPassantTarget && to.row === enPassantTarget.row && to.col === enPassantTarget.col) {
      return true;
    }
  }

  return false;
}

function isValidRookMove(board: (Piece | null)[][], from: Position, to: Position): boolean {
  if (from.row !== to.row && from.col !== to.col) {
    return false;
  }
  return isPathClear(board, from, to);
}

function isValidKnightMove(from: Position, to: Position): boolean {
  const rowDiff = Math.abs(to.row - from.row);
  const colDiff = Math.abs(to.col - from.col);
  return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
}

function isValidBishopMove(board: (Piece | null)[][], from: Position, to: Position): boolean {
  const rowDiff = Math.abs(to.row - from.row);
  const colDiff = Math.abs(to.col - from.col);
  if (rowDiff !== colDiff) {
    return false;
  }
  return isPathClear(board, from, to);
}

function isValidQueenMove(board: (Piece | null)[][], from: Position, to: Position): boolean {
  return isValidRookMove(board, from, to) || isValidBishopMove(board, from, to);
}

function isValidKingMove(from: Position, to: Position): boolean {
  const rowDiff = Math.abs(to.row - from.row);
  const colDiff = Math.abs(to.col - from.col);
  return rowDiff <= 1 && colDiff <= 1;
}

function findKingPosition(board: (Piece | null)[][], color: Color): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === color && piece.type.toLowerCase() === 'k') {
        return { row, col };
      }
    }
  }
  return null;
}

function isSquareUnderAttack(board: (Piece | null)[][], position: Position, byColor: Color): boolean {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === byColor) {
        if (isValidMoveIgnoringCheck(board, { row, col }, position, piece, null)) {
          return true;
        }
      }
    }
  }
  return false;
}

function isValidMoveIgnoringCheck(board: (Piece | null)[][], from: Position, to: Position, piece: Piece, enPassantTarget?: Position | null): boolean {
  if (from.row === to.row && from.col === to.col) {
    return false;
  }

  const targetPiece = board[to.row][to.col];
  if (targetPiece && targetPiece.color === piece.color) {
    return false;
  }

  const pieceType = piece.type.toLowerCase();
  switch (pieceType) {
    case 'p':
      return isValidPawnMove(board, from, to, piece, enPassantTarget);
    case 'r':
      return isValidRookMove(board, from, to);
    case 'n':
      return isValidKnightMove(from, to);
    case 'b':
      return isValidBishopMove(board, from, to);
    case 'q':
      return isValidQueenMove(board, from, to);
    case 'k':
      return isValidKingMove(from, to);
    default:
      return false;
  }
}

function wouldMoveLeaveKingInCheck(board: (Piece | null)[][], from: Position, to: Position, piece: Piece, enPassantTarget?: Position | null): boolean {
  const boardCopy = board.map(row => [...row]);
  boardCopy[to.row][to.col] = piece;
  boardCopy[from.row][from.col] = null;

  if (enPassantTarget && to.row === enPassantTarget.row && to.col === enPassantTarget.col && piece.type.toLowerCase() === 'p') {
    const captureRow = piece.color === 'white' ? to.row + 1 : to.row - 1;
    boardCopy[captureRow][to.col] = null;
  }

  const kingPos = piece.type.toLowerCase() === 'k' ? to : findKingPosition(boardCopy, piece.color);
  if (!kingPos) return true;

  return isSquareUnderAttack(boardCopy, kingPos, piece.color === 'white' ? 'black' : 'white');
}

export function isValidMove(gameState: GameState, from: Position, to: Position): boolean {
  const piece = gameState.board[from.row][from.col];
  if (!piece) return false;

  if (piece.color !== gameState.currentTurn) return false;

  if (!isValidMoveIgnoringCheck(gameState.board, from, to, piece, gameState.enPassantTarget)) {
    return false;
  }

  if (wouldMoveLeaveKingInCheck(gameState.board, from, to, piece, gameState.enPassantTarget)) {
    return false;
  }

  return true;
}

export function canCastle(gameState: GameState, kingSide: boolean): boolean {
  const color = gameState.currentTurn;
  const row = color === 'white' ? 7 : 0;
  const kingCol = 4;
  const rookCol = kingSide ? 7 : 0;
  const direction = kingSide ? 1 : -1;

  if (color === 'white') {
    if (kingSide && !gameState.castlingRights.whiteKingSide) return false;
    if (!kingSide && !gameState.castlingRights.whiteQueenSide) return false;
  } else {
    if (kingSide && !gameState.castlingRights.blackKingSide) return false;
    if (!kingSide && !gameState.castlingRights.blackQueenSide) return false;
  }

  const king = gameState.board[row][kingCol];
  const rook = gameState.board[row][rookCol];

  if (!king || king.type.toLowerCase() !== 'k' || king.color !== color) return false;
  if (!rook || rook.type.toLowerCase() !== 'r' || rook.color !== color) return false;

  if (isSquareUnderAttack(gameState.board, { row, col: kingCol }, color === 'white' ? 'black' : 'white')) {
    return false;
  }

  const pathCols = kingSide ? [5, 6] : [3, 2, 1];
  for (const col of pathCols) {
    if (gameState.board[row][col] !== null) return false;
  }

  for (let col = kingCol + direction; col !== rookCol; col += direction) {
    if (isSquareUnderAttack(gameState.board, { row, col }, color === 'white' ? 'black' : 'white')) {
      return false;
    }
  }

  return true;
}

export function makeMove(gameState: GameState, from: Position, to: Position, promotionPiece?: PieceType): GameState {
  const newState = JSON.parse(JSON.stringify(gameState)) as GameState;
  const piece = newState.board[from.row][from.col];
  if (!piece) return gameState;

  const move: Move = {
    from,
    to,
    piece,
    capturedPiece: newState.board[to.row][to.col],
  };

  const isEnPassantMove = piece.type.toLowerCase() === 'p' && 
    newState.enPassantTarget && 
    to.row === newState.enPassantTarget.row && 
    to.col === newState.enPassantTarget.col;

  if (isEnPassantMove) {
    move.isEnPassant = true;
    const captureRow = piece.color === 'white' ? to.row + 1 : to.row - 1;
    move.capturedPiece = newState.board[captureRow][to.col];
    newState.board[captureRow][to.col] = null;
  }

  newState.board[to.row][to.col] = piece;
  newState.board[from.row][from.col] = null;

  if (piece.type.toLowerCase() === 'p' && (to.row === 0 || to.row === 7)) {
    const defaultPromotion = piece.color === 'white' ? 'Q' : 'q';
    newState.board[to.row][to.col] = {
      type: promotionPiece || defaultPromotion,
      color: piece.color
    };
    move.promotionPiece = promotionPiece || defaultPromotion;
  }

  newState.enPassantTarget = null;
  if (piece.type.toLowerCase() === 'p' && Math.abs(to.row - from.row) === 2) {
    newState.enPassantTarget = {
      row: piece.color === 'white' ? from.row - 1 : from.row + 1,
      col: from.col
    };
  }

  if (piece.type.toLowerCase() === 'k') {
    if (piece.color === 'white') {
      newState.castlingRights.whiteKingSide = false;
      newState.castlingRights.whiteQueenSide = false;
    } else {
      newState.castlingRights.blackKingSide = false;
      newState.castlingRights.blackQueenSide = false;
    }
  }

  if (piece.type.toLowerCase() === 'r') {
    if (piece.color === 'white') {
      if (from.row === 7 && from.col === 0) newState.castlingRights.whiteQueenSide = false;
      if (from.row === 7 && from.col === 7) newState.castlingRights.whiteKingSide = false;
    } else {
      if (from.row === 0 && from.col === 0) newState.castlingRights.blackQueenSide = false;
      if (from.row === 0 && from.col === 7) newState.castlingRights.blackKingSide = false;
    }
  }

  newState.moveHistory.push(move);
  newState.currentTurn = newState.currentTurn === 'white' ? 'black' : 'white';

  const opponentColor = newState.currentTurn;
  const kingPos = findKingPosition(newState.board, opponentColor);
  newState.isCheck = kingPos ? isSquareUnderAttack(newState.board, kingPos, piece.color) : false;

  const hasLegalMoves = checkHasLegalMoves(newState);
  if (!hasLegalMoves) {
    if (newState.isCheck) {
      newState.isCheckmate = true;
      newState.winner = piece.color;
    } else {
      newState.isStalemate = true;
    }
  }

  return newState;
}

export function performCastling(gameState: GameState, kingSide: boolean): GameState {
  const newState = JSON.parse(JSON.stringify(gameState)) as GameState;
  const color = newState.currentTurn;
  const row = color === 'white' ? 7 : 0;
  const kingCol = 4;
  const rookCol = kingSide ? 7 : 0;
  const newKingCol = kingSide ? 6 : 2;
  const newRookCol = kingSide ? 5 : 3;

  const king = newState.board[row][kingCol];
  const rook = newState.board[row][rookCol];

  newState.board[row][newKingCol] = king;
  newState.board[row][newRookCol] = rook;
  newState.board[row][kingCol] = null;
  newState.board[row][rookCol] = null;

  if (color === 'white') {
    newState.castlingRights.whiteKingSide = false;
    newState.castlingRights.whiteQueenSide = false;
  } else {
    newState.castlingRights.blackKingSide = false;
    newState.castlingRights.blackQueenSide = false;
  }

  newState.currentTurn = color === 'white' ? 'black' : 'white';
  newState.moveHistory.push({
    from: { row, col: kingCol },
    to: { row, col: newKingCol },
    piece: king!,
    isCastling: true
  });

  return newState;
}

function checkHasLegalMoves(gameState: GameState): boolean {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = gameState.board[row][col];
      if (piece && piece.color === gameState.currentTurn) {
        for (let toRow = 0; toRow < 8; toRow++) {
          for (let toCol = 0; toCol < 8; toCol++) {
            if (isValidMove(gameState, { row, col }, { row: toRow, col: toCol })) {
              return true;
            }
          }
        }
      }
    }
  }
  return false;
}

export function getLegalMoves(gameState: GameState, from: Position): Position[] {
  const legalMoves: Position[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (isValidMove(gameState, from, { row, col })) {
        legalMoves.push({ row, col });
      }
    }
  }
  return legalMoves;
}
