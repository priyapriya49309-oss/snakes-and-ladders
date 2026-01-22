
import React from 'react';
import Square from './Square';
import { Player } from '../types';
import { BOARD_SIZE, TOTAL_SQUARES } from '../constants';

interface BoardProps {
  players: Player[];
}

const Board: React.FC<BoardProps> = ({ players }) => {
  const renderSquares = () => {
    const squares = [];
    // We render rows from top to bottom
    for (let row = BOARD_SIZE - 1; row >= 0; row--) {
      const isEvenRow = row % 2 === 0;
      const rowSquares = [];
      
      for (let col = 0; col < BOARD_SIZE; col++) {
        // Snake/Boustrophedon pattern
        let squareId;
        if (isEvenRow) {
          // Left to right
          squareId = (row * BOARD_SIZE) + col + 1;
        } else {
          // Right to left
          squareId = (row * BOARD_SIZE) + (BOARD_SIZE - col);
        }
        rowSquares.push(
          <Square key={squareId} id={squareId} players={players} />
        );
      }
      squares.push(
        <div key={row} className="flex h-[10%] w-full">
          {rowSquares}
        </div>
      );
    }
    return squares;
  };

  return (
    <div className="relative aspect-square w-full max-w-[600px] border-4 border-white/10 rounded-xl overflow-hidden glass shadow-2xl">
      <div className="flex flex-col h-full w-full">
        {renderSquares()}
      </div>
    </div>
  );
};

export default Board;
