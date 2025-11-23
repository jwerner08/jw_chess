import {
  initializeGameState,
  isValidMove,
  makeMove,
  canCastle,
  performCastling,
  getLegalMoves,
  GameState,
  Position,
  Piece
} from './chessLogic';

describe('Chess Logic', () => {
  describe('Board Initialization', () => {
    it('should initialize a standard chess board', () => {
      const gameState = initializeGameState();
      
      expect(gameState.board.length).toBe(8);
      expect(gameState.board[0].length).toBe(8);
      expect(gameState.currentTurn).toBe('white');
      expect(gameState.isCheck).toBe(false);
      expect(gameState.isCheckmate).toBe(false);
      expect(gameState.isStalemate).toBe(false);
    });

    it('should place white pieces correctly', () => {
      const gameState = initializeGameState();
      
      expect(gameState.board[7][0]?.type).toBe('R');
      expect(gameState.board[7][4]?.type).toBe('K');
      expect(gameState.board[6][0]?.type).toBe('P');
    });

    it('should place black pieces correctly', () => {
      const gameState = initializeGameState();
      
      expect(gameState.board[0][0]?.type).toBe('r');
      expect(gameState.board[0][4]?.type).toBe('k');
      expect(gameState.board[1][0]?.type).toBe('p');
    });
  });

  describe('Pawn Movement', () => {
    it('should allow pawn to move forward one square', () => {
      const gameState = initializeGameState();
      const from: Position = { row: 6, col: 4 };
      const to: Position = { row: 5, col: 4 };
      
      expect(isValidMove(gameState, from, to)).toBe(true);
    });

    it('should allow pawn to move forward two squares from starting position', () => {
      const gameState = initializeGameState();
      const from: Position = { row: 6, col: 4 };
      const to: Position = { row: 4, col: 4 };
      
      expect(isValidMove(gameState, from, to)).toBe(true);
    });

    it('should not allow pawn to move forward two squares from non-starting position', () => {
      const gameState = initializeGameState();
      let newState = makeMove(gameState, { row: 6, col: 4 }, { row: 5, col: 4 });
      newState = makeMove(newState, { row: 1, col: 0 }, { row: 2, col: 0 });
      
      expect(isValidMove(newState, { row: 5, col: 4 }, { row: 3, col: 4 })).toBe(false);
    });

    it('should allow pawn to capture diagonally', () => {
      const gameState = initializeGameState();
      let newState = makeMove(gameState, { row: 6, col: 4 }, { row: 4, col: 4 });
      newState = makeMove(newState, { row: 1, col: 3 }, { row: 3, col: 3 });
      
      expect(isValidMove(newState, { row: 4, col: 4 }, { row: 3, col: 3 })).toBe(true);
    });

    it('should not allow pawn to move backwards', () => {
      const gameState = initializeGameState();
      const newState = makeMove(gameState, { row: 6, col: 4 }, { row: 5, col: 4 });
      
      expect(isValidMove(newState, { row: 5, col: 4 }, { row: 6, col: 4 })).toBe(false);
    });
  });

  describe('Rook Movement', () => {
    it('should allow rook to move horizontally', () => {
      const gameState = initializeGameState();
      gameState.board[7][1] = null;
      gameState.board[7][2] = null;
      gameState.board[7][3] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 0 }, { row: 7, col: 3 })).toBe(true);
    });

    it('should allow rook to move vertically', () => {
      const gameState = initializeGameState();
      gameState.board[6][0] = null;
      gameState.board[5][0] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 0 }, { row: 5, col: 0 })).toBe(true);
    });

    it('should not allow rook to move diagonally', () => {
      const gameState = initializeGameState();
      gameState.board[6][0] = null;
      gameState.board[6][1] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 0 }, { row: 6, col: 1 })).toBe(false);
    });

    it('should not allow rook to jump over pieces', () => {
      const gameState = initializeGameState();
      
      expect(isValidMove(gameState, { row: 7, col: 0 }, { row: 5, col: 0 })).toBe(false);
    });
  });

  describe('Knight Movement', () => {
    it('should allow knight to move in L-shape', () => {
      const gameState = initializeGameState();
      
      expect(isValidMove(gameState, { row: 7, col: 1 }, { row: 5, col: 2 })).toBe(true);
      expect(isValidMove(gameState, { row: 7, col: 1 }, { row: 5, col: 0 })).toBe(true);
    });

    it('should allow knight to jump over pieces', () => {
      const gameState = initializeGameState();
      
      expect(isValidMove(gameState, { row: 7, col: 1 }, { row: 5, col: 2 })).toBe(true);
    });

    it('should not allow knight to move like other pieces', () => {
      const gameState = initializeGameState();
      gameState.board[6][1] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 1 }, { row: 6, col: 1 })).toBe(false);
    });
  });

  describe('Bishop Movement', () => {
    it('should allow bishop to move diagonally', () => {
      const gameState = initializeGameState();
      gameState.board[6][3] = null;
      gameState.board[5][4] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 2 }, { row: 5, col: 4 })).toBe(true);
    });

    it('should not allow bishop to move horizontally or vertically', () => {
      const gameState = initializeGameState();
      gameState.board[6][2] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 2 }, { row: 6, col: 2 })).toBe(false);
    });

    it('should not allow bishop to jump over pieces', () => {
      const gameState = initializeGameState();
      
      expect(isValidMove(gameState, { row: 7, col: 2 }, { row: 5, col: 4 })).toBe(false);
    });
  });

  describe('Queen Movement', () => {
    it('should allow queen to move horizontally', () => {
      const gameState = initializeGameState();
      gameState.board[6][3] = null;
      gameState.board[7][2] = null;
      gameState.board[7][1] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 3 }, { row: 7, col: 1 })).toBe(true);
    });

    it('should allow queen to move vertically', () => {
      const gameState = initializeGameState();
      gameState.board[6][3] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 3 }, { row: 6, col: 3 })).toBe(true);
    });

    it('should allow queen to move diagonally', () => {
      const gameState = initializeGameState();
      gameState.board[6][3] = null;
      gameState.board[6][2] = null;
      gameState.board[5][1] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 3 }, { row: 5, col: 1 })).toBe(true);
    });
  });

  describe('King Movement', () => {
    it('should allow king to move one square in any direction', () => {
      const gameState = initializeGameState();
      gameState.board[6][4] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 4 }, { row: 6, col: 4 })).toBe(true);
    });

    it('should not allow king to move more than one square', () => {
      const gameState = initializeGameState();
      gameState.board[6][4] = null;
      gameState.board[5][4] = null;
      
      expect(isValidMove(gameState, { row: 7, col: 4 }, { row: 5, col: 4 })).toBe(false);
    });
  });

  describe('Turn Management', () => {
    it('should only allow white to move on white turn', () => {
      const gameState = initializeGameState();
      
      expect(isValidMove(gameState, { row: 6, col: 4 }, { row: 5, col: 4 })).toBe(true);
      expect(isValidMove(gameState, { row: 1, col: 4 }, { row: 2, col: 4 })).toBe(false);
    });

    it('should switch turns after a move', () => {
      const gameState = initializeGameState();
      const newState = makeMove(gameState, { row: 6, col: 4 }, { row: 5, col: 4 });
      
      expect(newState.currentTurn).toBe('black');
    });
  });

  describe('Capture Logic', () => {
    it('should allow capturing opponent pieces', () => {
      const gameState = initializeGameState();
      let newState = makeMove(gameState, { row: 6, col: 4 }, { row: 4, col: 4 });
      newState = makeMove(newState, { row: 1, col: 3 }, { row: 3, col: 3 });
      
      expect(isValidMove(newState, { row: 4, col: 4 }, { row: 3, col: 3 })).toBe(true);
      
      newState = makeMove(newState, { row: 4, col: 4 }, { row: 3, col: 3 });
      expect(newState.board[3][3]?.color).toBe('white');
      expect(newState.board[4][4]).toBeNull();
    });

    it('should not allow capturing own pieces', () => {
      const gameState = initializeGameState();
      
      expect(isValidMove(gameState, { row: 7, col: 0 }, { row: 6, col: 0 })).toBe(false);
    });
  });

  describe('Check Detection', () => {
    it('should detect check', () => {
      const gameState = initializeGameState();
      
      // Fool's mate - fastest checkmate
      let newState = makeMove(gameState, { row: 6, col: 5 }, { row: 5, col: 5 });
      newState = makeMove(newState, { row: 1, col: 4 }, { row: 3, col: 4 });
      newState = makeMove(newState, { row: 6, col: 6 }, { row: 4, col: 6 });
      newState = makeMove(newState, { row: 0, col: 3 }, { row: 4, col: 7 });
      
      expect(newState.isCheck).toBe(true);
    });

    it('should not allow moves that leave king in check', () => {
      const gameState = initializeGameState();
      gameState.board[6][4] = null;
      gameState.board[5][4] = { type: 'P', color: 'white' };
      gameState.board[4][4] = { type: 'r', color: 'black' };
      
      expect(isValidMove(gameState, { row: 5, col: 4 }, { row: 4, col: 3 })).toBe(false);
    });
  });

  describe('Castling', () => {
    it('should allow kingside castling when conditions are met', () => {
      const gameState = initializeGameState();
      gameState.board[7][5] = null;
      gameState.board[7][6] = null;
      
      expect(canCastle(gameState, true)).toBe(true);
    });

    it('should allow queenside castling when conditions are met', () => {
      const gameState = initializeGameState();
      gameState.board[7][1] = null;
      gameState.board[7][2] = null;
      gameState.board[7][3] = null;
      
      expect(canCastle(gameState, false)).toBe(true);
    });

    it('should not allow castling if king has moved', () => {
      const gameState = initializeGameState();
      gameState.board[7][5] = null;
      gameState.board[7][6] = null;
      gameState.castlingRights.whiteKingSide = false;
      
      expect(canCastle(gameState, true)).toBe(false);
    });

    it('should not allow castling through check', () => {
      const gameState = initializeGameState();
      gameState.board[7][5] = null;
      gameState.board[7][6] = null;
      gameState.board[1][5] = null;
      gameState.board[6][5] = null;
      gameState.board[0][5] = { type: 'r', color: 'black' };
      
      expect(canCastle(gameState, true)).toBe(false);
    });

    it('should correctly move king and rook during castling', () => {
      const gameState = initializeGameState();
      gameState.board[7][5] = null;
      gameState.board[7][6] = null;
      
      const newState = performCastling(gameState, true);
      
      expect(newState.board[7][6]?.type).toBe('K');
      expect(newState.board[7][5]?.type).toBe('R');
      expect(newState.board[7][4]).toBeNull();
      expect(newState.board[7][7]).toBeNull();
    });
  });

  describe('En Passant', () => {
    it('should allow en passant capture', () => {
      const gameState = initializeGameState();
      let newState = makeMove(gameState, { row: 6, col: 4 }, { row: 4, col: 4 });
      newState = makeMove(newState, { row: 1, col: 0 }, { row: 2, col: 0 });
      newState = makeMove(newState, { row: 4, col: 4 }, { row: 3, col: 4 });
      newState = makeMove(newState, { row: 1, col: 3 }, { row: 3, col: 3 });
      
      expect(isValidMove(newState, { row: 3, col: 4 }, { row: 2, col: 3 })).toBe(true);
      
      const afterEnPassant = makeMove(newState, { row: 3, col: 4 }, { row: 2, col: 3 });
      expect(afterEnPassant.board[2][3]?.type).toBe('P');
      expect(afterEnPassant.board[3][3]).toBeNull();
    });
  });

  describe('Pawn Promotion', () => {
    it('should promote pawn when reaching opposite end', () => {
      const gameState = initializeGameState();
      gameState.board[1][0] = { type: 'P', color: 'white' };
      gameState.board[0][0] = null;
      
      const newState = makeMove(gameState, { row: 1, col: 0 }, { row: 0, col: 0 }, 'Q');
      
      expect(newState.board[0][0]?.type).toBe('Q');
      expect(newState.board[0][0]?.color).toBe('white');
    });
  });

  describe('Legal Moves', () => {
    it('should return all legal moves for a piece', () => {
      const gameState = initializeGameState();
      const legalMoves = getLegalMoves(gameState, { row: 6, col: 4 });
      
      expect(legalMoves.length).toBeGreaterThan(0);
      expect(legalMoves).toContainEqual({ row: 5, col: 4 });
      expect(legalMoves).toContainEqual({ row: 4, col: 4 });
    });
  });

  describe('Game Over Detection', () => {
    it('should detect checkmate', () => {
      const gameState = initializeGameState();
      
      // Scholar's mate setup
      let newState = makeMove(gameState, { row: 6, col: 4 }, { row: 4, col: 4 });
      newState = makeMove(newState, { row: 1, col: 4 }, { row: 3, col: 4 });
      newState = makeMove(newState, { row: 7, col: 5 }, { row: 4, col: 2 });
      newState = makeMove(newState, { row: 0, col: 1 }, { row: 2, col: 2 });
      newState = makeMove(newState, { row: 7, col: 3 }, { row: 3, col: 7 });
      newState = makeMove(newState, { row: 2, col: 2 }, { row: 4, col: 3 });
      newState = makeMove(newState, { row: 3, col: 7 }, { row: 1, col: 5 });
      
      expect(newState.isCheckmate).toBe(true);
      expect(newState.winner).toBe('white');
    });
  });
});
