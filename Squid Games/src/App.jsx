import { useEffect, useState } from "react";
import "./App.css";

export default function App() {
  const [screen, setScreen] = useState("intro");
  const [name, setName] = useState("");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(4);
  const [clues, setClues] = useState([]);
  const [muted, setMuted] = useState(false);

  function beep(type = "normal") {
    if (muted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.value = type === "win" ? 820 : type === "fail" ? 150 : 430;
      gain.gain.value = 0.08;
      osc.start();
      osc.stop(audioCtx.currentTime + 0.16);
    } catch {}
  }

  function addClue(clue, points, nextScreen) {
    beep("win");
    setScore((s) => s + points);
    setClues((old) => (old.includes(clue) ? old : [...old, clue]));
    setScreen(nextScreen);
  }

  function loseLife() {
    beep("fail");
    setLives((old) => {
      if (old <= 1) {
        setScreen("lost");
        return 0;
      }
      return old - 1;
    });
  }

  function resetGame() {
    setScreen("intro");
    setName("");
    setScore(0);
    setLives(4);
    setClues([]);
  }

  return (
    <div className="app">
      <div className="bg bg1"></div>
      <div className="bg bg2"></div>
      <div className="bg bg3"></div>

      <header className="topbar">
        <div className="brand">
          <div className="symbol">△</div>
          <div>
            <p>Brain Escape</p>
            <h2>The Final Clue</h2>
          </div>
        </div>

        <div className="stats">
          <span>Score {score}</span>
          <span>Lives {"❤️".repeat(lives)}</span>
          <span>Clues {clues.length}/5</span>
          <button onClick={() => setMuted(!muted)}>{muted ? "Sound Off" : "Sound On"}</button>
          <button onClick={resetGame}>Reset</button>
        </div>
      </header>

      {screen === "intro" && <Intro name={name} setName={setName} setScreen={setScreen} />}
      {screen === "story" && <Story name={name} setScreen={setScreen} />}
      {screen === "round1" && <RiddleGate addClue={addClue} loseLife={loseLife} />}
      {screen === "clue1" && <ClueScreen clue="Clue 1: The first word is STILL." setScreen={() => setScreen("round2")} />}
      {screen === "round2" && <CipherRoom addClue={addClue} loseLife={loseLife} />}
      {screen === "clue2" && <ClueScreen clue="Clue 2: The second word is HERE." setScreen={() => setScreen("round3")} />}
      {screen === "round3" && <LogicRoom addClue={addClue} loseLife={loseLife} />}
      {screen === "clue3" && <ClueScreen clue="Clue 3: The third word is FOR." setScreen={() => setScreen("round4")} />}
      {screen === "round4" && <EmotionMaze addClue={addClue} loseLife={loseLife} />}
      {screen === "clue4" && <ClueScreen clue="Clue 4: The fourth word is YOU." setScreen={() => setScreen("round5")} />}
      {screen === "round5" && <FinalRiddle addClue={addClue} loseLife={loseLife} />}
      {screen === "clue5" && <ClueScreen clue="Final clue: Type the sentence: STILL HERE FOR YOU" setScreen={() => setScreen("vault")} />}
      {screen === "vault" && <FinalVault name={name} score={score} clues={clues} loseLife={loseLife} resetGame={resetGame} />}
      {screen === "lost" && <Lost resetGame={resetGame} setScreen={setScreen} />}
    </div>
  );
}

function Page({ children }) {
  return <main className="page fade">{children}</main>;
}

function Intro({ name, setName, setScreen }) {
  return (
    <Page>
      <div className="big-symbol pulse">△</div>
      <h1 className="title">PLAYER DETECTED</h1>
      <p className="subtitle">
        This is not a normal game. Every room hides a clue. Solve the clues, unlock the final vault,
        and reveal the message waiting at the end.
      </p>
      <input className="name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter player name" />
      <button className="main-btn" onClick={() => setScreen("story")}>Enter Escape Room</button>
    </Page>
  );
}

function Story({ name, setScreen }) {
  return (
    <Page>
      <h1 className="section-title">The Rules</h1>
      <div className="secret-box">
        <p>{name || "Player"}, you are inside a neon brain escape room.</p>
        <p>There are 5 rooms. Each room is a puzzle, riddle, or logic challenge.</p>
        <p>Each clue is not a number anymore. Each clue is a word. Remember every word.</p>
        <p>The final vault opens only when the words are placed together correctly.</p>
      </div>
      <button className="main-btn" onClick={() => setScreen("round1")}>Start Room 1</button>
    </Page>
  );
}

function RiddleGate({ addClue, loseLife }) {
  const riddles = [
    {
      question: "I am not alive, but I can grow. I do not have lungs, but I need air. What am I?",
      answer: "fire"
    },
    {
      question: "The more you take from me, the bigger I become. What am I?",
      answer: "hole"
    },
    {
      question: "I can be cracked, made, told, and played. What am I?",
      answer: "joke"
    }
  ];
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [time, setTime] = useState(90);

  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (time <= 0) loseLife();
  }, [time]);

  function submit() {
    if (answer.trim().toLowerCase() === riddles[index].answer) {
      setAnswer("");
      if (index === riddles.length - 1) addClue("STILL", 200, "clue1");
      else setIndex((i) => i + 1);
    } else {
      loseLife();
      setAnswer("");
    }
  }

  return (
    <Page>
      <h1 className="section-title">Room 1: Riddle Gate</h1>
      <p className="subtitle">Solve 3 riddles. Wrong answers cost a life.</p>
      <div className="mini-stats"><span>Time: {time}</span><span>Riddle: {index + 1}/3</span></div>
      <div className="secret-box"><p>{riddles[index].question}</p></div>
      <input className="name-input" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type answer" />
      <button className="main-btn" onClick={submit}>Submit</button>
    </Page>
  );
}

function CipherRoom({ addClue, loseLife }) {
  const [answer, setAnswer] = useState("");
  const [time, setTime] = useState(75);

  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (time <= 0) loseLife();
  }, [time]);

  function check() {
    const clean = answer.trim().toLowerCase();
    if (clean === "smile") addClue("HERE", 220, "clue2");
    else loseLife();
  }

  return (
    <Page>
      <h1 className="section-title">Room 2: Cipher Room</h1>
      <p className="subtitle">Decode the hidden word. Hint: each letter is shifted back by 1.</p>
      <div className="cipher-box">T N J M F</div>
      <p className="subtitle">T→S, N→M, J→I...</p>
      <div className="mini-stats"><span>Time: {time}</span></div>
      <input className="name-input" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Decoded word" />
      <button className="main-btn" onClick={check}>Decode</button>
    </Page>
  );
}

function LogicRoom({ addClue, loseLife }) {
  const [selected, setSelected] = useState([]);
  const [time, setTime] = useState(95);
  const correct = ["moon", "star", "heart", "music", "lock"];

  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (time <= 0) loseLife();
  }, [time]);

  function choose(item) {
    const next = [...selected, item];
    setSelected(next);

    for (let i = 0; i < next.length; i++) {
      if (next[i] !== correct[i]) {
        setSelected([]);
        loseLife();
        return;
      }
    }

    if (next.length === correct.length) addClue("FOR", 240, "clue3");
  }

  return (
    <Page>
      <h1 className="section-title">Room 3: Pattern Lock</h1>
      <p className="subtitle">Follow the story order: Night → Sky → Feeling → Sound → Secret.</p>
      <div className="mini-stats"><span>Time: {time}</span><span>Progress: {selected.length}/5</span></div>
      <div className="shape-grid">
        <button onClick={() => choose("heart")}>♡</button>
        <button onClick={() => choose("lock")}>🔒</button>
        <button onClick={() => choose("moon")}>☾</button>
        <button onClick={() => choose("music")}>♬</button>
        <button onClick={() => choose("star")}>★</button>
      </div>
    </Page>
  );
}

function EmotionMaze({ addClue, loseLife }) {
  const path = ["calm", "hope", "care", "patience", "peace"];
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(90);

  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (time <= 0) loseLife();
  }, [time]);

  function choose(word) {
    if (word !== path[step]) {
      loseLife();
      return;
    }
    if (step === path.length - 1) addClue("YOU", 260, "clue4");
    else setStep((s) => s + 1);
  }

  return (
    <Page>
      <h1 className="section-title">Room 4: Emotion Maze</h1>
      <p className="subtitle">Choose the healthiest path through stress: Calm → Hope → Care → Patience → Peace.</p>
      <div className="mini-stats"><span>Time: {time}</span><span>Step: {step + 1}/5</span></div>
      <div className="word-grid">
        {["anger", "calm", "fear", "hope", "care", "ego", "patience", "rush", "peace", "doubt"].map((word) => (
          <button key={word} onClick={() => choose(word)}>{word}</button>
        ))}
      </div>
    </Page>
  );
}

function FinalRiddle({ addClue, loseLife }) {
  const [answer, setAnswer] = useState("");
  const [time, setTime] = useState(75);

  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (time <= 0) loseLife();
  }, [time]);

  function check() {
    const clean = answer.trim().toLowerCase();
    if (clean === "music" || clean === "song" || clean === "songs") addClue("FINAL", 300, "clue5");
    else loseLife();
  }

  return (
    <Page>
      <h1 className="section-title">Room 5: Final Riddle</h1>
      <div className="secret-box">
        <p>I can change your mood without touching you.</p>
        <p>I can hold memories without speaking.</p>
        <p>Sometimes I say what people are scared to say directly.</p>
        <p>What am I?</p>
      </div>
      <div className="mini-stats"><span>Time: {time}</span></div>
      <input className="name-input" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type answer" />
      <button className="main-btn" onClick={check}>Submit</button>
    </Page>
  );
}

function ClueScreen({ clue, setScreen }) {
  return (
    <Page>
      <h1 className="section-title">Clue Collected</h1>
      <div className="clue-card">{clue}</div>
      <p className="subtitle">Do not forget this. The final vault needs the full phrase.</p>
      <button className="main-btn" onClick={setScreen}>Continue</button>
    </Page>
  );
}

function FinalVault({ name, score, clues, loseLife, resetGame }) {
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  function unlock() {
    if (code.trim().toLowerCase() === "still here for you" && clues.length >= 5) {
      setUnlocked(true);
    } else {
      loseLife();
    }
  }

  if (unlocked) {
    return (
      <Page>
        <div className="heart">💖</div>
        <h1 className="title">SECRET UNLOCKED</h1>
        <p className="subtitle">Final Score: {score}</p>
        <div className="secret-box final-message">
          <p>{name || "Player"}, you actually made it till the end.</p>
          <p>
            This was made to kill your boredom and reduce even a little bit of your stress by someone you may not want to talk to right now,
            and maybe someone you are not ready to see.
          </p>
          <p>
            He knows you may be going through stress, and even if he cannot be there to sit beside you, hug you, or make you feel calm in person,
            he still wanted to try in a small way from far away.
          </p>
          <p>
            He does not want to disturb your studies, force a conversation, or keep texting if it feels like too much. So instead, he made this
            something small, quiet, and hopefully a little fun.
          </p>
          <p>
            The only thing he wishes is that maybe one day, when things feel lighter, you can forget the painful parts of the past,
            talk to him sweetly again, and maybe both of you can make things work with patience and kindness.
          </p>
          <p>
            No pressure. Just care, from a distance.
          </p>
        </div>
        <button className="main-btn" onClick={resetGame}>Play Again</button>
      </Page>
    );
  }

  return (
    <Page>
      <h1 className="section-title">Final Vault</h1>
      <p className="subtitle">Enter the phrase created by the clues.</p>
      <div className="clue-list">Collected clues: {clues.join("  •  ")}</div>
      <input className="name-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Type final phrase" />
      <button className="main-btn" onClick={unlock}>Unlock Secret</button>
    </Page>
  );
}

function Lost({ resetGame, setScreen }) {
  return (
    <Page>
      <h1 className="lost-title">ELIMINATED</h1>
      <p className="subtitle">You lost all lives, but the vault is still waiting.</p>
      <div className="button-row">
        <button className="main-btn" onClick={() => setScreen("story")}>Try Again</button>
        <button className="main-btn alt" onClick={resetGame}>Restart</button>
      </div>
    </Page>
  );
}
