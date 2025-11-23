import React, { useState, ReactElement, ReactNode } from 'react';
import { 
  GameState, 
  Piece, 
  PieceType, 
  Position, 
  initializeGameState, 
  isValidMove, 
  makeMove, 
  getLegalMoves,
  canCastle,
  performCastling
} from './utils/chessLogic';
import whitePawn from './assets/pieces/whitePawn.svg';
import blackPawn from './assets/pieces/blackPawn.svg';
import whiteKing from './assets/pieces/whiteKing.svg';
import blackKing from './assets/pieces/blackKing.svg';
import whiteQueen from './assets/pieces/whiteQueen.svg';
import blackQueen from './assets/pieces/blackQueen.svg';
import whiteRook from './assets/pieces/whiteRook.svg';
import blackRook from './assets/pieces/blackRook.svg';
import whiteBishop from './assets/pieces/whiteBishop.svg';
import blackBishop from './assets/pieces/blackBishop.svg';
import whiteKnight from './assets/pieces/whiteKnight.svg';
import blackKnight from './assets/pieces/blackKnight.svg';

interface PromotionState {
  from: Position;
  to: Position;
}

function Chessboard(): ReactElement {
  const [gameState, setGameState] = useState<GameState>(initializeGameState());
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null);
  const [legalMoves, setLegalMoves] = useState<Position[]>([]);
  const [promotionSquare, setPromotionSquare] = useState<PromotionState | null>(null);
  const getPieceImage = (piece: Piece | null): string | null => {
    if (!piece) return null;
    if (piece.type === 'P' && piece.color === 'white') return whitePawn;
    if (piece.type === 'p' && piece.color === 'black') return blackPawn;
    if (piece.type === 'K' && piece.color === 'white') return whiteKing;
    if (piece.type === 'k' && piece.color === 'black') return blackKing;
    if (piece.type === 'Q' && piece.color === 'white') return whiteQueen;
    if (piece.type === 'q' && piece.color === 'black') return blackQueen;
    if (piece.type === 'R' && piece.color === 'white') return whiteRook;
    if (piece.type === 'r' && piece.color === 'black') return blackRook;
    if (piece.type === 'B' && piece.color === 'white') return whiteBishop;
    if (piece.type === 'b' && piece.color === 'black') return blackBishop;
    if (piece.type === 'N' && piece.color === 'white') return whiteKnight;
    if (piece.type === 'n' && piece.color === 'black') return blackKnight;
    return null;
  };

  const handleSquareClick = (row: number, col: number) => {
    if (gameState.isCheckmate || gameState.isStalemate) {
      return;
    }

    const clickedPiece = gameState.board[row][col];
    
    if (selectedSquare) {
      const from = selectedSquare;
      const to = { row, col };

      if (from.row === row && from.col === col) {
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }

      if (clickedPiece && clickedPiece.color === gameState.currentTurn) {
        setSelectedSquare(to);
        setLegalMoves(getLegalMoves(gameState, to));
        return;
      }

      if (isValidMove(gameState, from, to)) {
        const piece = gameState.board[from.row][from.col];
        if (piece && piece.type.toLowerCase() === 'p' && (to.row === 0 || to.row === 7)) {
          setPromotionSquare({ from, to });
        } else {
          const newState = makeMove(gameState, from, to);
          setGameState(newState);
          setSelectedSquare(null);
          setLegalMoves([]);
        }
      } else {
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    } else if (clickedPiece && clickedPiece.color === gameState.currentTurn) {
      setSelectedSquare({ row, col });
      setLegalMoves(getLegalMoves(gameState, { row, col }));
    }
  };

  const handlePromotion = (pieceType: PieceType) => {
    if (!promotionSquare) return;
    
    const { from, to } = promotionSquare;
    const newState = makeMove(gameState, from, to, pieceType);
    setGameState(newState);
    setPromotionSquare(null);
    setSelectedSquare(null);
    setLegalMoves([]);
  };

  const handleReset = () => {
    setGameState(initializeGameState());
    setSelectedSquare(null);
    setLegalMoves([]);
    setPromotionSquare(null);
  };

  const handleCastle = (kingSide: boolean) => {
    if (canCastle(gameState, kingSide)) {
      const newState = performCastling(gameState, kingSide);
      setGameState(newState);
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  };

  const isLegalMove = (row: number, col: number): boolean => {
    return legalMoves.some(move => move.row === row && move.col === col);
  };

  const squares: ReactNode[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const isDarkSquare = (row + col) % 2 !== 0;
      
      const isSelected = selectedSquare && selectedSquare.row === row && selectedSquare.col === col;
      const isLegalMoveSquare = isLegalMove(row, col);
      
      let squareStyle: React.CSSProperties = {
        backgroundColor: isDarkSquare ? '#769656' : '#eeeed2'
      };
      
      if (isSelected) {
        squareStyle.boxShadow = 'inset 0 0 0 4px #f59e0b';
      } else if (isLegalMoveSquare) {
        squareStyle.boxShadow = 'inset 0 0 0 3px #22c55e';
      }

      const piece = gameState.board[row][col];
      const pieceImage = getPieceImage(piece);
      
      squares.push(
        <div 
          key={`${row}-${col}`} 
          className="w-16 h-16 flex items-center justify-center cursor-pointer relative hover:opacity-80 transition-opacity"
          style={squareStyle}
          onClick={() => handleSquareClick(row, col)}
        >
          {pieceImage && <img className="w-14 h-14" src={pieceImage} alt="" />}
          {isLegalMoveSquare && !piece && (
            <div className="w-4 h-4 bg-green-500 rounded-full opacity-70" />
          )}
        </div>
      );
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <div className="text-center mb-4">
        <h1 className="text-3xl font-bold mb-2">Chess Game</h1>
        <div className="text-xl">
          {gameState.isCheckmate && (
            <div className="text-red-600 font-bold">
              Checkmate! {gameState.winner === 'white' ? 'White' : 'Black'} wins!
            </div>
          )}
          {gameState.isStalemate && (
            <div className="text-yellow-600 font-bold">Stalemate! Game is a draw.</div>
          )}
          {!gameState.isCheckmate && !gameState.isStalemate && (
            <div>
              <span className="font-semibold">
                Current Turn: {gameState.currentTurn === 'white' ? 'White' : 'Black'}
              </span>
              {gameState.isCheck && (
                <span className="text-red-600 font-bold ml-2">- CHECK!</span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-8 border-4 border-gray-800">
        {squares}
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleReset}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Reset Game
        </button>
        {gameState.currentTurn === 'white' && (
          <>
            <button
              onClick={() => handleCastle(true)}
              disabled={!canCastle(gameState, true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Castle Kingside
            </button>
            <button
              onClick={() => handleCastle(false)}
              disabled={!canCastle(gameState, false)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Castle Queenside
            </button>
          </>
        )}
        {gameState.currentTurn === 'black' && (
          <>
            <button
              onClick={() => handleCastle(true)}
              disabled={!canCastle(gameState, true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Castle Kingside
            </button>
            <button
              onClick={() => handleCastle(false)}
              disabled={!canCastle(gameState, false)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Castle Queenside
            </button>
          </>
        )}
      </div>

      {gameState.moveHistory.length > 0 && (
        <div className="w-full max-w-md bg-gray-100 p-4 rounded-lg">
          <h3 className="font-bold mb-2">Move History ({gameState.moveHistory.length} moves)</h3>
          <div className="max-h-32 overflow-y-auto text-sm">
            {gameState.moveHistory.map((move, idx) => (
              <div key={idx} className="text-gray-700">
                {idx + 1}. {String.fromCharCode(97 + move.from.col)}{8 - move.from.row} → {String.fromCharCode(97 + move.to.col)}{8 - move.to.row}
                {move.capturedPiece && ' (capture)'}
                {move.isEnPassant && ' (en passant)'}
                {move.isCastling && ' (castling)'}
              </div>
            ))}
          </div>
        </div>
      )}

      {promotionSquare && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl">
            <h3 className="text-xl font-bold mb-4">Choose Promotion Piece</h3>
            <div className="flex gap-4">
              <button
                onClick={() => handlePromotion(gameState.currentTurn === 'white' ? 'Q' : 'q')}
                className="p-4 hover:bg-gray-100 rounded"
              >
                <img src={gameState.currentTurn === 'white' ? whiteQueen : blackQueen} alt="Queen" className="w-16 h-16" />
              </button>
              <button
                onClick={() => handlePromotion(gameState.currentTurn === 'white' ? 'R' : 'r')}
                className="p-4 hover:bg-gray-100 rounded"
              >
                <img src={gameState.currentTurn === 'white' ? whiteRook : blackRook} alt="Rook" className="w-16 h-16" />
              </button>
              <button
                onClick={() => handlePromotion(gameState.currentTurn === 'white' ? 'B' : 'b')}
                className="p-4 hover:bg-gray-100 rounded"
              >
                <img src={gameState.currentTurn === 'white' ? whiteBishop : blackBishop} alt="Bishop" className="w-16 h-16" />
              </button>
              <button
                onClick={() => handlePromotion(gameState.currentTurn === 'white' ? 'N' : 'n')}
                className="p-4 hover:bg-gray-100 rounded"
              >
                <img src={gameState.currentTurn === 'white' ? whiteKnight : blackKnight} alt="Knight" className="w-16 h-16" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chessboard;
