
import React, { useState, useCallback, useEffect, useRef } from 'react';
import Board from './components/Board';
import Dice from './components/Dice';
import { GameState, Player, PlayerId } from './types';
import { BOARD_CONFIG, INITIAL_COMMENTARY, PLAYER_COLORS, TOTAL_SQUARES } from './constants';
import { getGameCommentary } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    players: [
      { id: 1, name: 'Player 1', position: 1, color: PLAYER_COLORS[0], isAI: false },
      { id: 2, name: 'Gemini Bot', position: 1, color: PLAYER_COLORS[1], isAI: true },
    ],
    currentPlayerIndex: 0,
    winner: null,
    history: [],
    lastRoll: null,
    commentary: INITIAL_COMMENTARY,
    isRolling: false,
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [gameState.history]);

  const handleMove = async (roll: number) => {
    setGameState(prev => ({ ...prev, isRolling: true, lastRoll: roll }));

    // Simulate dice roll animation delay
    await new Promise(resolve => setTimeout(resolve, 800));

    setGameState(prev => {
      if (prev.winner) return prev;

      const players = [...prev.players];
      const currentPlayer = players[prev.currentPlayerIndex];
      let oldPos = currentPlayer.position;
      let newPos = oldPos + roll;
      let eventType: 'normal' | 'snake' | 'ladder' | 'win' = 'normal';

      // Cap at 100
      if (newPos > TOTAL_SQUARES) {
        newPos = TOTAL_SQUARES;
      }

      // Check for win
      if (newPos === TOTAL_SQUARES) {
        eventType = 'win';
      } else {
        // Check for ladder
        if (BOARD_CONFIG.ladders[newPos]) {
          newPos = BOARD_CONFIG.ladders[newPos];
          eventType = 'ladder';
        } 
        // Check for snake
        else if (BOARD_CONFIG.snakes[newPos]) {
          newPos = BOARD_CONFIG.snakes[newPos];
          eventType = 'snake';
        }
      }

      const updatedPlayer = { ...currentPlayer, position: newPos };
      players[prev.currentPlayerIndex] = updatedPlayer;

      const historyMessage = `${updatedPlayer.name} rolled ${roll} and moved to ${newPos}`;
      const winner = newPos === TOTAL_SQUARES ? updatedPlayer : null;

      // Update state immediately for visual movement
      return {
        ...prev,
        players,
        winner,
        history: [historyMessage, ...prev.history],
        isRolling: false,
      };
    });

    // Fetch AI commentary asynchronously
    updateCommentary(roll);
  };

  const updateCommentary = async (roll: number) => {
    setGameState(prev => {
      const currentPlayer = prev.players[prev.currentPlayerIndex];
      const nextIndex = (prev.currentPlayerIndex + 1) % prev.players.length;
      
      // Determine event type from the last move context
      const newPos = currentPlayer.position;
      // This is a bit simplified for the async call
      let eventType: 'normal' | 'snake' | 'ladder' | 'win' = 'normal';
      if (newPos === TOTAL_SQUARES) eventType = 'win';
      else if (Object.values(BOARD_CONFIG.ladders).includes(newPos)) eventType = 'ladder';
      else if (Object.values(BOARD_CONFIG.snakes).includes(newPos)) eventType = 'snake';

      // Side effect to update commentary
      getGameCommentary(currentPlayer.name, roll, 0 /* not accurate but works for flavor */, newPos, eventType)
        .then(comment => {
          setGameState(state => ({ 
            ...state, 
            commentary: comment,
            currentPlayerIndex: state.winner ? state.currentPlayerIndex : nextIndex 
          }));
        });

      return prev;
    });
  };

  const rollDice = () => {
    if (gameState.winner || gameState.isRolling) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    handleMove(roll);
  };

  // AI Turn Logic
  useEffect(() => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.isAI && !gameState.winner && !gameState.isRolling) {
      const timer = setTimeout(() => {
        rollDice();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayerIndex, gameState.winner, gameState.isRolling]);

  const resetGame = () => {
    setGameState({
      players: [
        { id: 1, name: 'Player 1', position: 1, color: PLAYER_COLORS[0], isAI: false },
        { id: 2, name: 'Gemini Bot', position: 1, color: PLAYER_COLORS[1], isAI: true },
      ],
      currentPlayerIndex: 0,
      winner: null,
      history: [],
      lastRoll: null,
      commentary: INITIAL_COMMENTARY,
      isRolling: false,
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Board */}
        <div className="lg:col-span-7 flex justify-center">
          <Board players={gameState.players} />
        </div>

        {/* Right Column: Controls and Info */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <header className="text-center lg:text-left">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 tracking-tighter">
              CELESTIAL ASCENT
            </h1>
            <p className="text-sm text-gray-400 font-mono tracking-widest mt-1">SNAKES & LADDERS REIMAGINED</p>
          </header>

          {/* AI Commentary Box */}
          <div className="glass rounded-2xl p-6 min-h-[120px] relative overflow-hidden border-l-4 border-blue-500">
            <div className="text-xs uppercase text-blue-400 font-bold mb-2 tracking-widest opacity-70">The Oracle Speaks</div>
            <p className="text-lg italic text-blue-100 animate-in fade-in slide-in-from-bottom-2 duration-700">
              "{gameState.commentary}"
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {gameState.players.map((player, idx) => (
              <div 
                key={player.id} 
                className={`glass p-4 rounded-xl border-t-2 transition-all duration-300 ${gameState.currentPlayerIndex === idx ? 'neon-border border-blue-400' : 'border-transparent'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: player.color, boxShadow: `0 0 10px ${player.color}` }} />
                  <span className="font-bold text-sm tracking-wide">{player.name}</span>
                </div>
                <div className="mt-2 text-2xl font-mono text-gray-300">
                  Pos: <span className="text-white">{player.position}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center lg:justify-start gap-8 mt-4">
            <Dice 
              value={gameState.lastRoll} 
              isRolling={gameState.isRolling} 
              onRoll={rollDice} 
              disabled={!!gameState.winner || gameState.players[gameState.currentPlayerIndex].isAI} 
            />
            
            <div className="flex flex-col gap-4">
              {gameState.winner ? (
                <button 
                  onClick={resetGame}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold shadow-lg shadow-blue-500/20 transition-all uppercase tracking-widest text-sm"
                >
                  Restart Realm
                </button>
              ) : (
                <div className="text-sm text-gray-400 font-mono">
                  Wait for your turn...
                </div>
              )}
            </div>
          </div>

          {/* History / Log */}
          <div className="glass rounded-xl p-4 h-48 overflow-y-auto scrollbar-hide flex flex-col gap-2" ref={scrollRef}>
            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-widest mb-1">Cosmic Logs</div>
            {gameState.history.length === 0 && <div className="text-gray-600 text-sm italic">The journey has yet to begin.</div>}
            {gameState.history.map((log, i) => (
              <div key={i} className="text-xs text-gray-400 font-mono border-b border-white/5 pb-1">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Win Modal Overlay */}
      {gameState.winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
          <div className="glass p-12 rounded-3xl text-center border-2 border-blue-400 neon-border max-w-md w-full mx-4">
            <div className="text-6xl mb-6">🏆</div>
            <h2 className="text-4xl font-bold mb-2 tracking-tighter text-blue-400">ASCENSION!</h2>
            <p className="text-xl text-white mb-8">
              {gameState.winner.name} has conquered the Celestial Board!
            </p>
            <button 
              onClick={resetGame}
              className="px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold shadow-2xl transition-all uppercase tracking-widest"
            >
              Enter New Era
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
