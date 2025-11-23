# Chess Game

A fully functional chess application built with React and TypeScript, featuring complete chess rules implementation, move validation, and an intuitive user interface.

## Features

### Core Gameplay
- ♟️ **Complete Chess Rules**: All standard chess piece movements implemented
  - Pawns (including first move double-step)
  - Rooks (horizontal and vertical movement)
  - Knights (L-shaped movement, can jump over pieces)
  - Bishops (diagonal movement)
  - Queens (combined rook and bishop movement)
  - Kings (one square in any direction)

### Advanced Chess Mechanics
- ✅ **Move Validation**: Only legal moves are allowed
- 🎯 **Check Detection**: Automatically detects when a king is in check
- 🏆 **Checkmate & Stalemate**: Game-ending conditions properly detected
- ♜ **Castling**: Both kingside and queenside castling with proper validation
- 🎪 **En Passant**: Special pawn capture move
- 👑 **Pawn Promotion**: Interactive UI for selecting promotion piece
- 🔄 **Turn Management**: Enforces proper turn order

### User Interface
- 🎨 **Visual Feedback**: 
  - Selected piece highlighting (yellow ring)
  - Legal move indicators (green rings and dots)
  - Hover effects for better interactivity
- 📊 **Game Status Display**:
  - Current turn indicator
  - Check alerts
  - Checkmate/stalemate announcements
- 📜 **Move History**: Complete log of all moves played
- 🔄 **Reset Button**: Start a new game anytime
- 🏰 **Castling Buttons**: Easy access to castling moves with automatic validation

## Technology Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Create React App
- **Testing**: Jest & React Testing Library

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/jw_chess.git
cd jw_chess
```

2. Install dependencies:
```bash
cd frontend
npm install
```

3. Start the development server:
```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Running Tests

```bash
npm test
```

The test suite includes 38 comprehensive tests covering:
- All piece movement rules
- Special moves (castling, en passant, pawn promotion)
- Check and checkmate detection
- Turn management
- Capture logic

## How to Play

1. **Starting a Game**: The game starts automatically with white to move
2. **Making Moves**: 
   - Click on a piece to select it (pieces of the current player only)
   - Legal moves will be highlighted with green indicators
   - Click on a highlighted square to move the piece
   - Click the selected piece again to deselect
3. **Special Moves**:
   - **Castling**: Use the castling buttons (only available when legal)
   - **Pawn Promotion**: When a pawn reaches the opposite end, a dialog appears to choose the promotion piece
4. **Game End**: The game announces checkmate or stalemate when applicable
5. **New Game**: Click the "Reset Game" button to start over

## Project Structure

```
frontend/
├── src/
│   ├── assets/
│   │   └── pieces/          # SVG images for chess pieces
│   ├── utils/
│   │   ├── chessLogic.ts    # Core chess engine
│   │   └── chessLogic.test.ts # Test suite
│   ├── App.tsx              # Main app component
│   ├── Chessboard.tsx       # Chess board component
│   └── index.tsx            # Entry point
├── public/                  # Static assets
└── package.json            # Dependencies and scripts
```

## Architecture

The application uses a **frontend-only architecture** with all game logic implemented in TypeScript:

- **Game State Management**: React hooks (`useState`) manage the game state
- **Chess Engine**: Pure TypeScript functions for move validation and game rules
- **UI Components**: React components for rendering the board and game controls
- **Immutable Updates**: Game state is updated immutably for proper React rendering

## Development

### Key Components

- **`chessLogic.ts`**: Contains all chess rules and validation logic
  - `initializeGameState()`: Creates a new game
  - `isValidMove()`: Validates moves including check prevention
  - `makeMove()`: Executes a move and updates game state
  - `getLegalMoves()`: Returns all legal moves for a piece
  - `canCastle()`: Checks if castling is legal
  - `performCastling()`: Executes castling move

- **`Chessboard.tsx`**: Main UI component
  - Renders the 8x8 chess board
  - Handles user interactions
  - Displays game status and controls

### Testing

The project includes comprehensive unit tests for the chess engine. Run with:
```bash
npm test
```

## Future Enhancements

Potential features for future development:
- ⏱️ Chess clock/timer
- 💾 Save/load game state
- 🔙 Undo/redo moves
- 🤖 AI opponent
- 🌐 Online multiplayer
- 📱 Mobile responsiveness improvements
- 🎯 Move hints and tutorials
- 📈 Game analysis and move suggestions

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Chess piece SVG images
- Chess rules reference: [Wikipedia - Rules of Chess](https://en.wikipedia.org/wiki/Rules_of_chess)

## Contact

For questions or feedback, please open an issue on GitHub.