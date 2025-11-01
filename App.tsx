import React, { useState, useCallback, useMemo } from 'react';
import type { DoorContent, DoorState, GameStage, Stats, PlayerStrategy } from './types';

const AUTOPLAY_ROUNDS = 30;

const initialDoors: DoorState[] = [
  { id: 0, content: 'goat', isOpen: false },
  { id: 1, content: 'goat', isOpen: false },
  { id: 2, content: 'goat', isOpen: false },
];

// =================================================================
// UI Components
// =================================================================

interface DoorProps {
  doorState: DoorState;
  isPlayerChoice: boolean;
  isRevealed: boolean;
  isWinningChoice: boolean | null;
  isHostOpened: boolean;
  onClick: (id: number) => void;
}

const Door: React.FC<DoorProps> = ({ doorState, isPlayerChoice, isRevealed, isWinningChoice, isHostOpened, onClick }) => {
  const { id, content, isOpen } = doorState;

  // Simplified base classes, removed all 3D transform and animation properties.
  const baseClasses = "w-32 h-48 sm:w-40 sm:h-64 rounded-lg shadow-lg cursor-pointer";

  let ringClass = '';
  if (isRevealed) {
    if (isPlayerChoice) {
      ringClass = isWinningChoice ? 'ring-4 ring-green-500 shadow-green-500/50' : 'ring-4 ring-red-500 shadow-red-500/50';
    } else if (content === 'car') {
      ringClass = 'ring-4 ring-yellow-400 shadow-yellow-400/50';
    }
  } else if (isPlayerChoice) {
    ringClass = 'ring-4 ring-blue-500 scale-105';
  }

  return (
    <div className="relative">
      <div
        className={`${baseClasses} ${ringClass}`}
        onClick={() => onClick(id)}
        role="button"
        aria-label={`Door ${id + 1}`}
      >
        {isOpen ? (
          // Back of the door (visible when open)
          <div className="w-full h-full rounded-lg bg-slate-800 flex items-center justify-center">
            <span className="text-7xl sm:text-8xl" role="img" aria-label={content}>
              {content === 'car' ? '🚗' : '🐐'}
            </span>
          </div>
        ) : (
          // Front of the door (visible when closed)
          <div className="w-full h-full rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center transition-colors duration-200">
            <span className="text-5xl font-bold">{id + 1}</span>
          </div>
        )}
      </div>
      {isHostOpened && !isRevealed && (
        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap z-20">
          Host reveals: {content === 'car' ? 'Car' : 'Goat'}
        </div>
      )}
    </div>
  );
};


interface StatsPanelProps {
  stats: Stats;
}
const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  const { stickWins, stickLosses, switchWins, switchLosses } = stats;
  const totalStick = stickWins + stickLosses;
  const totalSwitch = switchWins + switchLosses;
  const stickWinPct = totalStick > 0 ? ((stickWins / totalStick) * 100).toFixed(1) : '0.0';
  const switchWinPct = totalSwitch > 0 ? ((switchWins / totalSwitch) * 100).toFixed(1) : '0.0';

  return (
    <div className="w-full max-w-2xl bg-slate-800/50 rounded-lg p-4 mt-6">
      <h3 className="text-xl font-semibold text-center mb-4 text-white">Statistics</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
        <div>
          <h4 className="font-bold text-blue-400">"Stick" Strategy</h4>
          <p>Wins: {stickWins}</p>
          <p>Losses: {stickLosses}</p>
          <p className="text-lg font-bold text-green-400">Win Rate: {stickWinPct}%</p>
        </div>
        <div>
          <h4 className="font-bold text-orange-400">"Switch" Strategy</h4>
          <p>Wins: {switchWins}</p>
          <p>Losses: {switchLosses}</p>
          <p className="text-lg font-bold text-green-400">Win Rate: {switchWinPct}%</p>
        </div>
      </div>
    </div>
  );
};

interface ControlsProps {
  onReset: () => void;
  onAutoplay: () => void;
  isHostRandom: boolean;
  onHostModeChange: (isRandom: boolean) => void;
  isAutoplaying: boolean;
  autoplayStrategy: PlayerStrategy;
  onStrategyChange: (strategy: PlayerStrategy) => void;
}

const Controls: React.FC<ControlsProps> = ({ onReset, onAutoplay, isHostRandom, onHostModeChange, isAutoplaying, autoplayStrategy, onStrategyChange }) => {
  const baseButtonClass = "px-3 py-1.5 text-sm rounded-md transition-colors font-semibold flex-grow sm:flex-grow-0";
  const stickButtonClasses = `${baseButtonClass} ${autoplayStrategy === 'stick' ? 'bg-blue-600 text-white ring-2 ring-blue-400' : 'bg-slate-600 text-slate-300 hover:bg-slate-500'}`;
  const switchButtonClasses = `${baseButtonClass} ${autoplayStrategy === 'switch' ? 'bg-orange-600 text-white ring-2 ring-orange-400' : 'bg-slate-600 text-slate-300 hover:bg-slate-500'}`;

  return (
    <div className="w-full max-w-2xl bg-slate-800/50 rounded-lg p-4 mt-4 flex flex-col items-center gap-4">
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <input type="checkbox" id="random-host" checked={isHostRandom} onChange={(e) => onHostModeChange(e.target.checked)} className="h-5 w-5 rounded text-blue-500 focus:ring-blue-500 border-gray-300" />
          <label htmlFor="random-host" className="text-sm">Random Host (May reveal car)</label>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-sm font-medium mr-2">Autoplay:</span>
          <button onClick={() => onStrategyChange('stick')} className={stickButtonClasses}>
            Stay with first door
          </button>
          <button onClick={() => onStrategyChange('switch')} className={switchButtonClasses}>
            Switch to other door
          </button>
        </div>
      </div>
      <div className="w-full border-t border-slate-700 pt-4 flex justify-center gap-4">
        <button onClick={onAutoplay} disabled={isAutoplaying} className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors">
          {isAutoplaying ? `Simulating...` : `Autoplay ${AUTOPLAY_ROUNDS} Rounds`}
        </button>
        <button onClick={onReset} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition-colors">
          Reset Stats
        </button>
      </div>
    </div>
  );
};


// =================================================================
// Main App Component
// =================================================================

const App: React.FC = () => {
    const [doors, setDoors] = useState<DoorState[]>(initialDoors);
    const [gameStage, setGameStage] = useState<GameStage>('PICKING');
    const [playerInitialChoice, setPlayerInitialChoice] = useState<number | null>(null);
    const [finalChoice, setFinalChoice] = useState<number | null>(null);
    const [hostOpenedDoor, setHostOpenedDoor] = useState<number | null>(null);
    const [stats, setStats] = useState<Stats>({ stickWins: 0, stickLosses: 0, switchWins: 0, switchLosses: 0 });
    const [isHostRandom, setIsHostRandom] = useState<boolean>(false);
    const [isAutoplaying, setIsAutoplaying] = useState<boolean>(false);
    const [autoplayStrategy, setAutoplayStrategy] = useState<PlayerStrategy>('switch');


    const message = useMemo(() => {
        switch (gameStage) {
            case 'PICKING': return "Choose a door to begin.";
            case 'CHOOSING_STRATEGY': return "The host opened a door. Stick with your choice or switch?";
            case 'REVEALED':
                const carPosition = doors.findIndex(d => d.content === 'car');
                return finalChoice === carPosition ? "You win! Click any door to play again." : "You lose. Click any door to play again.";
            default: return "";
        }
    }, [gameStage, doors, finalChoice]);

    const startNewGame = useCallback((initialChoice: number) => {
        setGameStage('CHOOSING_STRATEGY');
        setPlayerInitialChoice(initialChoice);
        setFinalChoice(null);

        const carPosition = Math.floor(Math.random() * 3);
        const newDoors: DoorState[] = initialDoors.map((door, index) => ({
            ...door,
            isOpen: false,
            content: index === carPosition ? 'car' : 'goat',
        }));

        const otherDoorIndices = [0, 1, 2].filter(i => i !== initialChoice);
        let doorToOpenByHost: number;

        if (isHostRandom) {
            doorToOpenByHost = otherDoorIndices[Math.floor(Math.random() * 2)];
            if (newDoors[doorToOpenByHost].content === 'car') {
                // Game ends immediately, player loses. This outcome does not affect stick/switch stats.
                setDoors(newDoors.map(d => ({...d, isOpen: true})));
                setFinalChoice(initialChoice);
                setHostOpenedDoor(doorToOpenByHost);
                setGameStage('REVEALED');
                return;
            }
        } else {
            // Classic Monty Hall: host must open a door with a goat
            const goatDoor = otherDoorIndices.find(i => newDoors[i].content === 'goat');
            doorToOpenByHost = goatDoor !== undefined ? goatDoor : otherDoorIndices[0];
        }

        newDoors[doorToOpenByHost].isOpen = true;
        setHostOpenedDoor(doorToOpenByHost);
        setDoors(newDoors);
    }, [isHostRandom]);

    const handleDoorClick = useCallback((doorId: number) => {
        if (gameStage === 'PICKING' || gameStage === 'REVEALED') {
            startNewGame(doorId);
        } else if (gameStage === 'CHOOSING_STRATEGY') {
            if (doorId === hostOpenedDoor) return; // Can't click the opened door

            const carPosition = doors.findIndex(d => d.content === 'car');
            const didWin = doorId === carPosition;
            const strategy: PlayerStrategy = doorId === playerInitialChoice ? 'stick' : 'switch';
            
            setStats(prev => {
                const newStats = { ...prev };
                if (strategy === 'stick') {
                    if (didWin) {
                        newStats.stickWins++;
                    } else {
                        newStats.stickLosses++;
                    }
                } else { // 'switch'
                    if (didWin) {
                        newStats.switchWins++;
                    } else {
                        newStats.switchLosses++;
                    }
                }
                return newStats;
            });
            
            setDoors(prevDoors => prevDoors.map(d => ({ ...d, isOpen: true })));
            setFinalChoice(doorId);
            setGameStage('REVEALED');
        }
    }, [gameStage, doors, hostOpenedDoor, playerInitialChoice, startNewGame]);

    const handleResetStats = useCallback(() => {
        setStats({ stickWins: 0, stickLosses: 0, switchWins: 0, switchLosses: 0 });
    }, []);

    const handleAutoplay = useCallback(() => {
      setIsAutoplaying(true);
      setTimeout(() => {
        let newStats = { ...stats };
        for (let i = 0; i < AUTOPLAY_ROUNDS; i++) {
            const carPos = Math.floor(Math.random() * 3);
            const playerChoice = Math.floor(Math.random() * 3);
            const otherDoors = [0, 1, 2].filter(d => d !== playerChoice);
            
            let hostOpened;
            if (isHostRandom) {
                hostOpened = otherDoors[Math.floor(Math.random() * 2)];
                if (hostOpened === carPos) {
                  // Game ends early. This round is not counted in the strategy stats.
                  continue; 
                }
            } else {
                const goatDoor = otherDoors.find(d => d !== carPos);
                hostOpened = goatDoor !== undefined ? goatDoor : otherDoors[0];
            }
            
            if (autoplayStrategy === 'stick') {
              if (playerChoice === carPos) newStats.stickWins++;
              else newStats.stickLosses++;
            } else { // 'switch' strategy
              const remainingDoor = otherDoors.find(d => d !== hostOpened)!;
              if (remainingDoor === carPos) newStats.switchWins++;
              else newStats.switchLosses++;
            }
        }
        setStats(newStats);
        setIsAutoplaying(false);
      }, 100);
    }, [stats, isHostRandom, autoplayStrategy]);

    return (
        <div className="min-h-screen bg-slate-900 text-gray-200 flex flex-col items-center p-4 sm:p-8 font-sans">
            <header className="text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">Monty Hall Problem Simulator</h1>
                <p className="max-w-2xl mx-auto mt-2 text-slate-400">
                    The classic brain teaser. Pick a door. The host reveals a goat. Do you stick with your first choice, or switch to the other door?
                </p>
            </header>
            
            <div className="flex flex-col sm:flex-row items-start justify-center gap-6 sm:gap-10 mb-12">
                {doors.map(door => (
                    <Door
                        key={door.id}
                        doorState={door}
                        isPlayerChoice={gameStage !== 'REVEALED' ? door.id === playerInitialChoice : door.id === finalChoice}
                        isRevealed={gameStage === 'REVEALED'}
                        isWinningChoice={gameStage === 'REVEALED' && door.content === 'car'}
                        isHostOpened={door.id === hostOpenedDoor}
                        onClick={handleDoorClick}
                    />
                ))}
            </div>

            <div className="h-12 flex items-center justify-center">
                 <p className="text-xl font-medium text-yellow-400 text-center">{message}</p>
            </div>

            <StatsPanel stats={stats} />
            <Controls
              onReset={handleResetStats}
              onAutoplay={handleAutoplay}
              isHostRandom={isHostRandom}
              onHostModeChange={setIsHostRandom}
              isAutoplaying={isAutoplaying}
              autoplayStrategy={autoplayStrategy}
              onStrategyChange={setAutoplayStrategy}
            />
        </div>
    );
};

export default App;
