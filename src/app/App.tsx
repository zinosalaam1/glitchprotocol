import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type RoomStatus = 'locked' | 'active' | 'solved' | 'failed';
type GameState = 'landing' | 'playing' | 'victory';

interface Room {
  id: number;
  title: string;
  display: string;
  instruction: string;
  answer: string;
  hint: string;
  emoji: string;
}

const rooms: Room[] = [
  {
    id: 1,
    title: 'THE SCOREBOARD GLITCH',
    emoji: '🟥',
    display: `SCORE: 000120\nCOINS: 004\nLIVES: 003`,
    instruction: 'Add everything.',
    answer: '7',
    hint: 'The instruction lies. Arcade logic → only last digits matter.'
  },
  {
    id: 2,
    title: 'THE BUTTON MASH',
    emoji: '🟦',
    display: 'UP UP DOWN DOWN LEFT RIGHT LEFT RIGHT B A',
    instruction: 'Enter the code.',
    answer: 'CHEAT',
    hint: 'That IS the code. What does the Konami Code unlock?'
  },
  {
    id: 3,
    title: 'THE SPEEDRUN TIMER',
    emoji: '🟩',
    display: `TIME: 01:59\nBEST: 02:00`,
    instruction: 'You lost. Try again.',
    answer: 'S',
    hint: 'The instruction lies. You beat the record. What rank is sub-2?'
  },
  {
    id: 4,
    title: 'THE BROKEN CONTROLLER',
    emoji: '🟨',
    display: `INPUT DELAY DETECTED\nA = A\nB = C\nC = B`,
    instruction: 'Press CAB',
    answer: 'BAC',
    hint: 'Apply the button mapping to CAB.'
  },
  {
    id: 5,
    title: 'THE FINAL BOSS HP',
    emoji: '🟧',
    display: `BOSS HP: 100\nDAMAGE PER HIT: 33`,
    instruction: 'How many hits to win?',
    answer: '4',
    hint: '100 ÷ 33 = 3.03... The boss still has 1 HP after 3 hits.'
  },
  {
    id: 6,
    title: 'THE GLITCH CORE',
    emoji: '🟥',
    display: `You have collected:\n• 7\n• CHEAT\n• S\n• BAC\n• 4`,
    instruction: 'REMOVE EVERYTHING THAT WAS A LIE.\nKEEP ONLY WHAT WAS TRUE.\nINPUT THE FINAL STRING.',
    answer: 'CHEAT4BAC',
    hint: 'Rooms 1 & 3 had lying instructions. Remove their outputs. Combine what remains: CHEAT, BAC, 4 → concatenate.'
  }
];

function Scanline() {
  return (
    <motion.div
      className="absolute inset-x-0 h-1 bg-gradient-to-b from-transparent via-green-500/20 to-transparent pointer-events-none z-50"
      animate={{
        y: ['-100%', '100vh'],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: 'linear',
      }}
    />
  );
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('landing');
  const [username, setUsername] = useState('');
  const [currentRoom, setCurrentRoom] = useState(0);
  const [input, setInput] = useState('');
  const [roomStates, setRoomStates] = useState<RoomStatus[]>(
    Array(6).fill('locked').map((_, i) => (i === 0 ? 'active' : 'locked'))
  );
  const [answers, setAnswers] = useState<string[]>(Array(6).fill(''));
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);

  const handleStart = () => {
    if (username.trim().length >= 3) {
      setGameState('playing');
    }
  };

  const handleSubmit = () => {
    if (!input.trim()) return;

    const correct = input.trim().toUpperCase() === rooms[currentRoom].answer.toUpperCase();
    setAttempts(attempts + 1);
    setFeedback(correct ? 'correct' : 'incorrect');

    if (correct) {
      const newAnswers = [...answers];
      newAnswers[currentRoom] = input.trim();
      setAnswers(newAnswers);

      const newStates = [...roomStates];
      newStates[currentRoom] = 'solved';

      setTimeout(() => {
        if (currentRoom < 5) {
          newStates[currentRoom + 1] = 'active';
          setRoomStates(newStates);
          setCurrentRoom(currentRoom + 1);
          setInput('');
          setFeedback(null);
          setShowHint(false);
        } else {
          setGameState('victory');
        }
      }, 1500);
    } else {
      setTimeout(() => {
        setFeedback(null);
      }, 1500);
    }
  };

  const room = rooms[currentRoom];

  // Landing Page
  if (gameState === 'landing') {
    return (
      <div className="size-full bg-black flex items-center justify-center p-4 md:p-6 overflow-auto relative crt-effect arcade-text">
        <Scanline />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-3xl w-full text-center space-y-6 md:space-y-8 relative z-10"
        >
          {/* Title */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl mb-3 md:mb-4 tracking-wider text-[#00ff00] animate-glitch leading-tight">
              TOUR ARCADE
            </h1>
            <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-[#00ffff] tracking-wide">
              GLITCH PROTOCOL
            </h2>
          </motion.div>

          {/* Info */}
          {!showInstructions ? (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-4 md:space-y-6"
            >
              <div className="space-y-3 md:space-y-4 text-[#00ff00] text-xs sm:text-sm md:text-base lg:text-lg">
                <p>▸ 6 ROOMS</p>
                <p>▸ EVERY ROOM LIES ONCE</p>
                <p>▸ TRUST NOTHING FULLY</p>
                <p>▸ DIFFICULTY: EXTREME</p>
              </div>

              {/* Username Input */}
              <div className="space-y-4 mt-6 md:mt-8">
                <div className="relative max-w-md mx-auto">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && username.trim().length >= 3) {
                        setShowInstructions(true);
                      }
                    }}
                    placeholder="ENTER NAME"
                    maxLength={20}
                    className="w-full bg-black border-4 border-[#00ff00] px-4 md:px-6 py-3 md:py-4 text-[#00ff00] text-xs sm:text-sm md:text-base placeholder-[#00ff00]/50 focus:outline-none focus:shadow-[0_0_20px_rgba(0,255,0,0.5)] transition-all uppercase arcade-text"
                    autoFocus
                  />
                  <div className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-[10px] md:text-xs text-[#00ff00]/70 arcade-text">
                    {username.length}/20
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (username.trim().length >= 3) {
                      setShowInstructions(true);
                    }
                  }}
                  disabled={username.trim().length < 3}
                  className={`px-6 md:px-12 py-3 md:py-4 text-xs sm:text-sm md:text-base lg:text-lg transition-all ${
                    username.trim().length >= 3
                      ? 'bg-[#00ff00] text-black hover:shadow-[0_0_30px_rgba(0,255,0,0.8)] animate-glow'
                      : 'bg-[#003300] text-[#00ff00]/30 cursor-not-allowed'
                  }`}
                >
                  INSERT COIN
                </motion.button>

                {username.trim().length < 3 && username.length > 0 && (
                  <p className="text-[10px] sm:text-xs md:text-sm text-[#ff0000] animate-blink">
                    NAME TOO SHORT - MIN 3 CHARS
                  </p>
                )}
              </div>

              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-[#00ff00] text-[10px] sm:text-xs md:text-sm mt-6"
              >
                PRESS START
              </motion.p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 md:space-y-6 text-left max-w-2xl mx-auto"
            >
              <div className="border-4 border-[#00ff00] p-4 md:p-6 bg-[#001100] space-y-3 md:space-y-4">
                <h3 className="text-[#00ffff] text-sm sm:text-base md:text-xl mb-3 md:mb-4">HOW TO PLAY:</h3>
                <div className="text-[#00ff00] text-[10px] sm:text-xs md:text-sm space-y-2 md:space-y-3 leading-relaxed">
                  <p>▸ SOLVE 6 PUZZLE ROOMS</p>
                  <p>▸ EACH INSTRUCTION LIES ONCE</p>
                  <p>▸ FIND THE LIE TO WIN</p>
                  <p>▸ EXACT INPUT REQUIRED</p>
                  <p>▸ CASE INSENSITIVE</p>
                  <p className="text-[#ff0000] mt-3 md:mt-4">⚠ PASS RATE: 1-3%</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleStart}
                  className="flex-1 bg-[#00ff00] text-black px-6 py-3 md:py-4 text-xs sm:text-sm md:text-base hover:shadow-[0_0_30px_rgba(0,255,0,0.8)] transition-all"
                >
                  START GAME
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowInstructions(false)}
                  className="flex-1 bg-black border-4 border-[#00ff00] text-[#00ff00] px-6 py-3 md:py-4 text-xs sm:text-sm md:text-base hover:bg-[#001100] transition-all"
                >
                  BACK
                </motion.button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  // Victory Screen
  if (gameState === 'victory') {
    return (
      <div className="size-full bg-black flex items-center justify-center p-4 md:p-8 relative crt-effect arcade-text overflow-auto">
        <Scanline />

        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', duration: 1 }}
          className="text-center relative z-10 max-w-2xl w-full space-y-4 md:space-y-6"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl mb-4 md:mb-6"
          >
            🏆
          </motion.div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-[#00ff00] animate-glitch mb-4 md:mb-6 leading-tight">
            VICTORY!
          </h1>

          <div className="border-4 border-[#00ff00] p-4 md:p-8 bg-[#001100] space-y-3 md:space-y-4">
            <p className="text-[#00ffff] text-sm sm:text-base md:text-xl lg:text-2xl mb-3 md:mb-4">
              CONGRATULATIONS
            </p>
            <p className="text-[#00ff00] text-xs sm:text-sm md:text-lg mb-3 md:mb-4">
              PLAYER: {username}
            </p>

            <div className="grid grid-cols-2 gap-3 md:gap-4 text-xs sm:text-sm md:text-base">
              <div className="border-2 border-[#00ff00] p-3 md:p-4 bg-black">
                <div className="text-2xl sm:text-3xl md:text-4xl text-[#00ff00] mb-1 md:mb-2">{attempts}</div>
                <div className="text-[10px] sm:text-xs md:text-sm text-[#00ff00]/70">ATTEMPTS</div>
              </div>
              <div className="border-2 border-[#00ff00] p-3 md:p-4 bg-black">
                <div className="text-2xl sm:text-3xl md:text-4xl text-[#00ff00] mb-1 md:mb-2">6/6</div>
                <div className="text-[10px] sm:text-xs md:text-sm text-[#00ff00]/70">ROOMS</div>
              </div>
            </div>

            <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t-2 border-[#00ff00]">
              <p className="text-[#ffff00] text-xs sm:text-sm md:text-base">
                ★ TOP 1-3% WORLDWIDE ★
              </p>
              <p className="text-[#00ff00] text-[10px] sm:text-xs md:text-sm mt-2">
                TRUE ARCADE CHAMPION
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.location.reload()}
            className="mt-4 md:mt-6 bg-[#00ff00] text-black px-6 md:px-12 py-3 md:py-4 text-xs sm:text-sm md:text-base hover:shadow-[0_0_30px_rgba(0,255,0,0.8)] transition-all"
          >
            PLAY AGAIN
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // Game Screen
  return (
    <div className="size-full bg-black text-[#00ff00] overflow-auto relative crt-effect arcade-text">
      <Scanline />

      <div className="min-h-full flex flex-col relative z-10">
        {/* Header */}
        <div className="border-b-4 border-[#00ff00] p-3 md:p-4 bg-black sticky top-0 z-50">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-2 md:mb-3">
              <h1 className="text-sm sm:text-base md:text-xl lg:text-2xl text-[#00ff00]">
                GLITCH PROTOCOL
              </h1>
              <div className="text-[#00ffff] text-[10px] sm:text-xs md:text-sm">
                {username}
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] sm:text-xs md:text-sm">
              <span>ROOM {currentRoom + 1}/6</span>
              <span className="text-[#ff0000] hidden sm:inline">EVERY ROOM LIES ONCE</span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="border-b-2 border-[#00ff00] p-2 md:p-4 bg-black sticky top-[68px] md:top-[88px] z-40">
          <div className="max-w-6xl mx-auto flex gap-1 md:gap-2">
            {rooms.map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 h-8 md:h-12 border-2 flex items-center justify-center text-[10px] sm:text-xs md:text-sm font-bold transition-all ${
                  roomStates[idx] === 'solved'
                    ? 'bg-[#00ff00] border-[#00ff00] text-black'
                    : roomStates[idx] === 'active'
                    ? 'bg-[#003300] border-[#00ff00] text-[#00ff00] animate-pulse'
                    : 'bg-black border-[#003300] text-[#003300]'
                }`}
              >
                {idx + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex items-center justify-center p-3 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRoom}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="max-w-4xl w-full"
            >
              <div className="border-4 border-[#00ff00] bg-black">
                {/* Room Header */}
                <div className="border-b-4 border-[#00ff00] p-3 md:p-6 bg-[#001100] text-center">
                  <div className="text-3xl sm:text-4xl md:text-5xl mb-2 md:mb-3">{room.emoji}</div>
                  <h2 className="text-sm sm:text-base md:text-xl lg:text-2xl text-[#00ffff] leading-tight">
                    {room.title}
                  </h2>
                </div>

                <div className="p-4 md:p-8 space-y-4 md:space-y-6">
                  {/* Display */}
                  <div className="border-2 border-[#00ff00] p-4 md:p-6 bg-[#001100]">
                    <div className="text-center mb-4 md:mb-6">
                      <div className="text-[#00ffff] text-[10px] sm:text-xs md:text-sm mb-2 md:mb-3">
                        ▸ YOU SEE:
                      </div>
                      <pre className="text-xs sm:text-sm md:text-lg lg:text-xl text-[#00ff00] whitespace-pre-wrap leading-relaxed break-all md:break-normal">
                        {room.display}
                      </pre>
                    </div>

                    <div className="border-t-2 border-[#00ff00] pt-4 md:pt-6">
                      <div className="text-[#00ffff] text-[10px] sm:text-xs md:text-sm mb-2 md:mb-3">
                        ▸ INSTRUCTION:
                      </div>
                      <div className="text-xs sm:text-sm md:text-base lg:text-lg text-[#ffff00] mb-3 md:mb-4 whitespace-pre-wrap">
                        {room.instruction}
                      </div>
                      <div className="text-[#ff0000] text-[10px] sm:text-xs md:text-sm">
                        ⚠ TRAP: INSTRUCTION LIES
                      </div>
                    </div>
                  </div>

                  {/* Input */}
                  <div className="space-y-2 md:space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSubmit();
                        }}
                        placeholder="ENTER ANSWER"
                        className="flex-1 bg-black border-4 border-[#00ff00] px-3 md:px-4 py-2 md:py-3 text-xs sm:text-sm md:text-base text-[#00ff00] placeholder-[#00ff00]/50 focus:outline-none focus:shadow-[0_0_20px_rgba(0,255,0,0.5)] uppercase"
                        autoFocus
                      />
                      <button
                        onClick={handleSubmit}
                        className="px-4 md:px-8 py-2 md:py-3 bg-[#00ff00] text-black text-xs sm:text-sm md:text-base hover:shadow-[0_0_30px_rgba(0,255,0,0.8)] transition-all whitespace-nowrap"
                      >
                        SUBMIT
                      </button>
                    </div>

                    <button
                      onClick={() => setShowHint(!showHint)}
                      className="w-full border-2 border-[#00ff00] bg-black text-[#00ff00] px-3 py-2 md:py-3 text-[10px] sm:text-xs md:text-sm hover:bg-[#001100] transition-all"
                    >
                      {showHint ? '🔒 HIDE HINT' : '💡 SHOW HINT'}
                    </button>

                    <AnimatePresence>
                      {showHint && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-2 border-[#ffff00] bg-[#111100] p-3 md:p-4 text-[#ffff00] text-[10px] sm:text-xs md:text-sm overflow-hidden"
                        >
                          <div className="leading-relaxed">
                            ▸ HINT: {room.hint}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Feedback */}
                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className={`p-4 md:p-6 border-4 text-center text-sm sm:text-base md:text-xl font-bold ${
                          feedback === 'correct'
                            ? 'bg-[#00ff00] border-[#00ff00] text-black'
                            : 'bg-[#ff0000] border-[#ff0000] text-white animate-blink'
                        }`}
                      >
                        {feedback === 'correct' ? '✓ CORRECT! ADVANCING...' : '✗ INCORRECT! TRY AGAIN'}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-[#00ff00] p-2 md:p-3 bg-black text-center text-[10px] sm:text-xs md:text-sm">
          <p className="text-[#00ff00]/70">
            TRUST FULLY = LOSE | IGNORE FULLY = LOSE | DETECT LIE = WIN
          </p>
        </div>
      </div>
    </div>
  );
}
