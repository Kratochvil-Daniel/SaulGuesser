import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Gift,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  SkipForward,
  Sparkles,
  TreePine,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { ChristmasStringLights } from './ChristmasBackdrop.jsx';

export const christmasSongs = [
  { id: 1, title: 'All I Want for Christmas Is You', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/all-i-want-for-christmas-is-you.mp3' },
  { id: 2, title: 'Feliz Navidad', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/feliz-navidad.mp3' },
  { id: 3, title: 'Here Comes Santa Claus', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/here-comes-santa-claus.mp3' },
  { id: 4, title: "It's the Most Wonderful Time of the Year", artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/its-the-most-wonderful-time-of-the-year.mp3' },
  { id: 5, title: 'Jingle Bell Rock', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/jingle-bell-rock.mp3' },
  { id: 6, title: 'Last Christmas', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/last-christmas.mp3' },
  { id: 7, title: "Rockin' Around the Christmas Tree", artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/rockin-around-the-christmas-tree.mp3' },
  { id: 8, title: 'Rudolph the Red-Nosed Reindeer', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/rudolph-the-red-nosed-reindeer.mp3' },
  { id: 9, title: 'Sleigh Ride', artist: 'Vindaloo Singh · Indian Christmas Remix', previewUrl: '/songs/Christmas/sleigh-ride.mp3' },
];

const PREVIEW_DURATION_SECONDS = 15;
const CHRISTMAS_BEST_STORAGE_KEY = 'saulguesser_christmas_best';

const getRandomIndex = (maxExclusive) => {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buffer = new Uint32Array(1);
    window.crypto.getRandomValues(buffer);
    return buffer[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
};

const shuffleSongs = (list, avoidFirstId = null) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = getRandomIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (avoidFirstId !== null && copy.length > 1 && copy[copy.length - 1].id === avoidFirstId) {
    const swapIdx = getRandomIndex(copy.length - 1);
    [copy[copy.length - 1], copy[swapIdx]] = [copy[swapIdx], copy[copy.length - 1]];
  }
  return copy;
};

const normalizeChristmasAnswer = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/['’`-]/g, ' ')
  .replace(/[^a-z0-9\s]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const formatClipTime = (seconds) => {
  const clamped = Math.max(0, Math.min(PREVIEW_DURATION_SECONDS, Math.floor(seconds)));
  return `0:${String(clamped).padStart(2, '0')}`;
};

const loadChristmasBestScore = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CHRISTMAS_BEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.correct === 'number' ? parsed : null;
  } catch {
    return null;
  }
};

const getChristmasRank = (correct, total) => {
  const ratio = total > 0 ? correct / total : 0;
  if (correct === total && total > 0) {
    return {
      title: 'Vánoční legenda',
      subtitle: 'Neomylný sluch — poznal jsi úplně všechny indické vánoční remixy.',
    };
  }
  if (ratio >= 0.75) {
    return {
      title: 'Král vánočních koled',
      subtitle: 'Skvělý výkon, skoro bez jediné chyby.',
    };
  }
  if (ratio >= 0.5) {
    return {
      title: 'Sváteční znalec',
      subtitle: 'Solidní vánoční přehled, většinu klasik jsi bezpečně poznal.',
    };
  }
  if (ratio >= 0.25) {
    return {
      title: 'Rozehřátý sob',
      subtitle: 'Pár remixů tě zaskočilo, v dalším kole to padne ještě líp.',
    };
  }
  return {
    title: 'Vánoční začátečník',
    subtitle: 'Vindaloo Singh tě dokonale zmátl — zkus odvetu v novém pořadí.',
  };
};

const computeLongestStreak = (items) => {
  let best = 0;
  let current = 0;
  items.forEach((item) => {
    if (item.guessedCorrectly) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  });
  return best;
};

const fireFestiveBurst = (isFinale = false) => {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const palette = ['#fef08a', '#ffffff', '#4ade80', '#ef4444', '#f59e0b'];
  if (isFinale) {
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 60,
      origin: { x: 0.15, y: 0.65 },
      colors: palette,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 60,
      origin: { x: 0.85, y: 0.65 },
      colors: palette,
    });
  } else {
    confetti({
      particleCount: 32,
      spread: 58,
      startVelocity: 28,
      origin: { y: 0.64 },
      colors: palette,
    });
  }
};

export function ChristmasSection({ audioRef, getAssetUrl }) {
  const [status, setStatus] = useState('idle');
  const [currentSong, setCurrentSong] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [previewProgress, setPreviewProgress] = useState(0); // 0..PREVIEW_DURATION_SECONDS
  const [previewEnded, setPreviewEnded] = useState(false);
  const [times, setTimes] = useState([]);
  const [guess, setGuess] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [history, setHistory] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [bestScore, setBestScore] = useState(loadChristmasBestScore);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [roundOptions, setRoundOptions] = useState(() => shuffleSongs(christmasSongs));
  const [summaryPlayingId, setSummaryPlayingId] = useState(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const deckRef = useRef([]);
  const lastPlayedIdRef = useRef(null);
  const rafRef = useRef(null);
  const activeSongRef = useRef(null);
  const roundActiveRef = useRef(false);
  const roundStartedAtRef = useRef(0);
  const scoreRef = useRef({ correct: 0, total: 0 });
  const timesRef = useRef([]);
  const inputRef = useRef(null);

  const maxRounds = christmasSongs.length;

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    timesRef.current = times;
  }, [times]);

  const stopProgressLoop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const stopAudio = (resetProgress = true) => {
    stopProgressLoop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setSummaryPlayingId(null);
    if (resetProgress) {
      setPreviewProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      roundActiveRef.current = false;
      stopAudio();
    };
  }, []);

  const startProgressLoop = () => {
    stopProgressLoop();
    const tick = () => {
      const audio = audioRef.current;
      if (!audio || audio.paused) {
        rafRef.current = null;
        return;
      }

      const current = audio.currentTime || 0;
      if (current >= PREVIEW_DURATION_SECONDS || audio.ended) {
        audio.pause();
        audio.currentTime = 0;
        setIsPlaying(false);
        setPreviewProgress(PREVIEW_DURATION_SECONDS);
        setPreviewEnded(true);
        rafRef.current = null;
        return;
      }

      setPreviewProgress(current);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const playSongAudio = (song) => {
    const audio = audioRef.current;
    const previewUrl = song ? getAssetUrl(song.previewUrl) : null;
    if (!audio || !previewUrl) {
      setAudioError('Ukázku se nepodařilo načíst.');
      return;
    }

    stopProgressLoop();
    audio.pause();
    audio.src = previewUrl;
    audio.currentTime = 0;
    audio.load();
    setAudioError('');
    setPreviewEnded(false);
    setPreviewProgress(0);

    audio.play().then(() => {
      setIsPlaying(true);
      startProgressLoop();
    }).catch((error) => {
      console.error('Christmas audio play failed', error, previewUrl);
      setIsPlaying(false);
      setAudioError('Audio se nepodařilo přehrát. Zkus kliknout na tlačítko přehrát.');
    });
  };

  const togglePlayPreview = () => {
    const audio = audioRef.current;
    if (!audio || !activeSongRef.current || status !== 'playing') return;

    if (isPlaying) {
      stopProgressLoop();
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (previewEnded || previewProgress >= PREVIEW_DURATION_SECONDS - 0.15 || !audio.src) {
      playSongAudio(activeSongRef.current);
      return;
    }

    audio.play().then(() => {
      setIsPlaying(true);
      startProgressLoop();
    }).catch(() => {
      playSongAudio(activeSongRef.current);
    });
  };

  const finishRound = (isCorrect, submittedGuess = '') => {
    const activeSong = activeSongRef.current || currentSong;
    if (!activeSong || !roundActiveRef.current) return;

    roundActiveRef.current = false;
    stopAudio();

    const elapsedSeconds = roundStartedAtRef.current
      ? Math.max(0.2, (Date.now() - roundStartedAtRef.current) / 1000)
      : 0;
    const roundedTime = Math.round(elapsedSeconds * 10) / 10;

    const nextCorrect = scoreRef.current.correct + (isCorrect ? 1 : 0);
    const nextTotal = scoreRef.current.total + 1;
    const nextTimes = isCorrect ? [...timesRef.current, roundedTime] : timesRef.current;

    setScore({ correct: nextCorrect, total: nextTotal });
    if (isCorrect) {
      setTimes(nextTimes);
    }

    setHistory((prev) => [
      ...prev,
      {
        id: activeSong.id,
        title: activeSong.title,
        previewUrl: activeSong.previewUrl,
        guessedCorrectly: isCorrect,
        userGuess: submittedGuess.trim(),
        timeSeconds: isCorrect ? roundedTime : null,
      },
    ]);

    setFeedback({
      type: isCorrect ? 'success' : 'error',
      message: isCorrect
        ? `Správně! To byla „${activeSong.title}“.`
        : `Škoda! Hrála vánoční klasika „${activeSong.title}“.`,
      songTitle: activeSong.title,
      artist: activeSong.artist,
      timeSeconds: isCorrect ? roundedTime : null,
    });

    setGuess('');
    setShowSuggestions(false);
    setPreviewEnded(false);

    if (nextTotal >= maxRounds) {
      const avg = nextTimes.length
        ? nextTimes.reduce((sum, val) => sum + val, 0) / nextTimes.length
        : 0;
      const shouldUpdateBest = !bestScore
        || nextCorrect > bestScore.correct
        || (nextCorrect === bestScore.correct && avg > 0 && (bestScore.avgSeconds === 0 || avg < bestScore.avgSeconds));

      if (shouldUpdateBest) {
        const nextBest = { correct: nextCorrect, total: maxRounds, avgSeconds: avg };
        setBestScore(nextBest);
        setIsNewRecord(true);
        try {
          window.localStorage.setItem(CHRISTMAS_BEST_STORAGE_KEY, JSON.stringify(nextBest));
        } catch {
          // ignore storage errors
        }
      } else {
        setIsNewRecord(false);
      }
    }

    if (isCorrect) {
      fireFestiveBurst(false);
    }
    setStatus('answered');
  };

  const openFinalSummary = () => {
    stopAudio();
    if (scoreRef.current.correct >= Math.ceil(maxRounds / 2)) {
      fireFestiveBurst(true);
    }
    setStatus('finished');
  };

  const toggleSummarySong = (item) => {
    const audio = audioRef.current;
    if (!audio || !item?.previewUrl) return;

    if (summaryPlayingId === item.id) {
      stopAudio();
      return;
    }

    stopAudio();
    audio.src = getAssetUrl(item.previewUrl);
    audio.currentTime = 0;
    audio.load();
    audio.play().then(() => {
      setSummaryPlayingId(item.id);
    }).catch((error) => {
      console.error('Summary preview play failed', error);
      setSummaryPlayingId(null);
    });
  };

  const copySummaryToClipboard = async () => {
    const pct = Math.round((score.correct / maxRounds) * 100);
    const trackRow = history.map((item) => (item.guessedCorrectly ? '🟩' : '🟥')).join('');
    const lines = [
      `SaulGuesser · Vánoční speciál`,
      `Skóre: ${score.correct} / ${maxRounds} (${pct} %)`,
      `Průměrný čas: ${averageTime ? `${averageTime.toFixed(1)} s` : '—'}`,
      trackRow,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const startRound = (forceReshuffle = false) => {
    stopAudio();
    if (forceReshuffle || deckRef.current.length === 0) {
      deckRef.current = shuffleSongs(christmasSongs, lastPlayedIdRef.current);
    }

    const nextSong = deckRef.current.pop();
    if (!nextSong) return;

    lastPlayedIdRef.current = nextSong.id;
    activeSongRef.current = nextSong;
    roundActiveRef.current = true;
    roundStartedAtRef.current = Date.now();
    setCurrentSong(nextSong);
    setRoundOptions(shuffleSongs(christmasSongs));
    setGuess('');
    setShowSuggestions(false);
    setFeedback(null);
    setAudioError('');
    setPreviewEnded(false);
    setPreviewProgress(0);
    setStatus('playing');

    playSongAudio(nextSong);
  };

  const handleGuess = () => {
    if (status !== 'playing' || !activeSongRef.current || !guess.trim()) return;
    const normalizedGuess = normalizeChristmasAnswer(guess);
    const normalizedTitle = normalizeChristmasAnswer(activeSongRef.current.title);
    finishRound(normalizedGuess === normalizedTitle, guess);
  };

  const resetGame = () => {
    roundActiveRef.current = false;
    stopAudio();
    deckRef.current = shuffleSongs(christmasSongs, lastPlayedIdRef.current);
    activeSongRef.current = null;
    scoreRef.current = { correct: 0, total: 0 };
    timesRef.current = [];
    roundStartedAtRef.current = 0;
    setCurrentSong(null);
    setRoundOptions(shuffleSongs(christmasSongs));
    setScore({ correct: 0, total: 0 });
    setTimes([]);
    setHistory([]);
    setGuess('');
    setShowSuggestions(false);
    setFeedback(null);
    setAudioError('');
    setPreviewEnded(false);
    setPreviewProgress(0);
    setIsNewRecord(false);
    setSummaryPlayingId(null);
    setCopiedSummary(false);
    setStatus('idle');
  };

  const suggestions = useMemo(() => {
    const query = normalizeChristmasAnswer(guess);
    if (!query) return roundOptions;
    return roundOptions.filter((song) => normalizeChristmasAnswer(song.title).includes(query));
  }, [guess, roundOptions]);

  const averageTime = times.length
    ? times.reduce((sum, val) => sum + val, 0) / times.length
    : 0;

  const fastestRound = useMemo(() => {
    const correctWithTime = history.filter((item) => item.guessedCorrectly && item.timeSeconds !== null);
    if (correctWithTime.length === 0) return null;
    return correctWithTime.reduce((best, item) => (item.timeSeconds < best.timeSeconds ? item : best), correctWithTime[0]);
  }, [history]);

  const longestStreak = useMemo(() => computeLongestStreak(history), [history]);
  const accuracyPercent = Math.round((score.correct / maxRounds) * 100);
  const rankInfo = useMemo(() => getChristmasRank(score.correct, maxRounds), [score.correct, maxRounds]);

  const previewPercent = Math.max(0, Math.min(100, (previewProgress / PREVIEW_DURATION_SECONDS) * 100));
  const remainingClipSeconds = Math.max(0, Math.ceil(PREVIEW_DURATION_SECONDS - previewProgress));

  return (
    <section className="sg-panel sg-christmas-panel" aria-label="Vánoční speciál">
      <ChristmasStringLights />

      <div className="sg-christmas-header">
        <div className="sg-christmas-title-group">
          <div className="sg-christmas-emblem" aria-hidden="true">
            <TreePine size={22} strokeWidth={1.75} />
          </div>
          <div>
            <p className="sg-eyebrow sg-christmas-eyebrow">Vánoční edice · Indian Christmas Remix</p>
            <h2>Vánoční speciál</h2>
          </div>
        </div>

        <div className="sg-christmas-pills">
          <div className="sg-score-pill sg-christmas-pill">
            <span className="sg-label">Skóre</span>
            <strong>{score.correct} / {maxRounds}</strong>
          </div>
          <div className="sg-score-pill sg-christmas-pill">
            <span className="sg-label">Kolo</span>
            <strong>{Math.min(score.total + 1, maxRounds)} / {maxRounds}</strong>
          </div>
        </div>
      </div>

      {/* Upgraded 9-round festive progress stepper */}
      <div className="sg-christmas-progress-wrap" aria-label={`Průběh kola ${score.total} z ${maxRounds}`}>
        <div className="sg-christmas-progress-head">
          <span>Postup playlistem</span>
          <strong>
            {status === 'finished'
              ? `Dokončeno · ${score.correct} z ${maxRounds} správně`
              : `${score.total} / ${maxRounds} hotovo`}
          </strong>
        </div>
        <div className="sg-christmas-stepper">
          {Array.from({ length: maxRounds }).map((_, index) => {
            const pastRound = history[index];
            let stepClass = 'is-upcoming';
            if (pastRound) {
              stepClass = pastRound.guessedCorrectly ? 'is-correct' : 'is-wrong';
            } else if (status === 'playing' && index === score.total) {
              stepClass = 'is-current';
            }
            return (
              <div key={index} className={`sg-christmas-step ${stepClass}`} title={`Kolo ${index + 1}`}>
                <span className="sg-christmas-step-bar" />
                <span className="sg-christmas-step-num">
                  {pastRound
                    ? pastRound.guessedCorrectly
                      ? <Check size={11} strokeWidth={2.8} />
                      : <X size={11} strokeWidth={2.6} />
                    : index + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {status === 'idle' && (
        <div className="sg-christmas-intro">
          <div className="sg-christmas-meta-row">
            <span className="sg-christmas-meta-chip">
              <Music2 size={15} strokeWidth={1.75} />
              {maxRounds} vánočních skladeb
            </span>
            <span className="sg-christmas-meta-chip">
              <Clock size={15} strokeWidth={1.75} />
              {PREVIEW_DURATION_SECONDS}s ukázka · tip kdykoliv
            </span>
            <span className="sg-christmas-meta-chip">
              <Gift size={15} strokeWidth={1.75} />
              Vindaloo Singh Remix
            </span>
            <span className="sg-christmas-meta-chip">
              <Shuffle size={15} strokeWidth={1.75} />
              Náhodné pořadí
            </span>
          </div>

          <p className="sg-christmas-lead">
            Poznáš světové vánoční klasiky v nečekaném indickém remixu? Každá z {maxRounds} skladeb zazní jednou v náhodném pořadí — tip můžeš potvrdit během ukázky i po jejím dohrání.
          </p>

          {bestScore && (
            <div className="sg-christmas-best">
              <Trophy size={16} strokeWidth={1.8} />
              <span>Tvůj osobní rekord:</span>
              <strong>{bestScore.correct} / {bestScore.total}</strong>
              {bestScore.avgSeconds > 0 && (
                <small>(průměr {bestScore.avgSeconds.toFixed(1)} s)</small>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => startRound(true)}
            className="sg-christmas-btn sg-christmas-btn-primary sg-christmas-btn-lg"
          >
            <Play size={18} fill="currentColor" strokeWidth={1.75} />
            Spustit vánoční kvíz
          </button>
        </div>
      )}

      {status === 'playing' && (
        <div className="sg-christmas-stage">
          {/* Sleek audio player card with smooth 60fps progress bar */}
          <div className={`sg-christmas-player-card ${previewEnded ? 'is-ended' : ''} ${isPlaying ? 'is-playing' : ''}`}>
            <button
              type="button"
              onClick={togglePlayPreview}
              className="sg-christmas-play-orb"
              aria-label={isPlaying ? 'Pozastavit ukázku' : previewEnded ? 'Přehrát ukázku znovu' : 'Přehrát ukázku'}
            >
              {isPlaying
                ? <Pause size={18} fill="currentColor" strokeWidth={2} />
                : previewEnded
                  ? <RotateCcw size={18} strokeWidth={2.2} />
                  : <Play size={18} fill="currentColor" strokeWidth={2} />}
            </button>

            <div className="sg-christmas-player-main">
              <div className="sg-christmas-player-top">
                <div className="sg-christmas-player-status">
                  <div className={`sg-christmas-equalizer ${isPlaying ? 'is-playing' : ''}`} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="sg-christmas-playing-label">
                    {isPlaying
                      ? 'Hraje vánoční ukázka…'
                      : previewEnded
                        ? 'Ukázka dohrála — můžeš zadat a potvrdit svůj tip'
                        : 'Ukázka pozastavena'}
                  </span>
                </div>
                <span className="sg-christmas-clip-time">
                  {formatClipTime(previewProgress)} / {formatClipTime(PREVIEW_DURATION_SECONDS)}
                </span>
              </div>

              <div className="sg-christmas-audio-track" aria-hidden="true">
                <div
                  className={`sg-christmas-audio-fill ${previewEnded ? 'is-ended' : ''}`}
                  style={{ width: `${previewPercent}%` }}
                >
                  <span className="sg-christmas-audio-thumb" />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => activeSongRef.current && playSongAudio(activeSongRef.current)}
              className="sg-christmas-btn sg-christmas-btn-ghost sg-christmas-btn-sm"
              title="Přehrát ukázku od začátku"
            >
              <RotateCcw size={14} strokeWidth={2} />
              <span>{previewEnded ? 'Přehrát znovu' : `Od začátku (${remainingClipSeconds}s)`}</span>
            </button>
          </div>

          {audioError && (
            <p role="alert" className="sg-album-audio-error">{audioError}</p>
          )}

          <div className="sg-guess sg-christmas-guess">
            <label htmlFor="christmas-guess">Jaká vánoční písnička to je?</label>
            <div className="sg-input-wrap sg-christmas-input-wrap">
              <Search size={16} strokeWidth={1.9} className="sg-christmas-input-icon" aria-hidden="true" />
              <input
                ref={inputRef}
                id="christmas-guess"
                value={guess}
                onChange={(event) => {
                  setGuess(event.target.value);
                  setShowSuggestions(true);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Tab' && suggestions.length === 1) {
                    event.preventDefault();
                    setGuess(suggestions[0].title);
                    setShowSuggestions(false);
                  }
                  if (event.key === 'Enter' && guess.trim()) {
                    event.preventDefault();
                    handleGuess();
                  }
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                placeholder="Začni psát nebo vyber ze seznamu, např. Last Christmas…"
                className="sg-input sg-christmas-input"
                autoComplete="off"
              />
              {guess && (
                <button
                  type="button"
                  onClick={() => {
                    setGuess('');
                    setShowSuggestions(true);
                    inputRef.current?.focus();
                  }}
                  className="sg-christmas-clear-btn"
                  aria-label="Vymazat text"
                >
                  <X size={15} strokeWidth={2} />
                </button>
              )}

              {showSuggestions && suggestions.length > 0 && (
                <ul
                  className="sg-suggestions sg-christmas-suggestions"
                  onMouseDown={(event) => event.preventDefault()}
                >
                  {suggestions.map((song) => (
                    <li key={song.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setGuess(song.title);
                          setShowSuggestions(false);
                          inputRef.current?.focus();
                        }}
                        className="sg-suggestion"
                      >
                        <span className="sg-christmas-suggestion-title">
                          <Music2 size={14} strokeWidth={1.75} />
                          <span>{song.title}</span>
                        </span>
                        <span className="sg-christmas-suggestion-tag">Vybrat</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="sg-christmas-actions">
            <button
              type="button"
              onClick={handleGuess}
              disabled={!guess.trim()}
              className="sg-christmas-btn sg-christmas-btn-primary"
            >
              <Check size={17} strokeWidth={2.4} />
              Potvrdit tip
            </button>
            <button
              type="button"
              onClick={() => finishRound(false)}
              className="sg-christmas-btn sg-christmas-btn-secondary"
            >
              <SkipForward size={15} strokeWidth={1.9} />
              Nevím / Přeskočit
            </button>
            <button
              type="button"
              onClick={resetGame}
              className="sg-christmas-btn sg-christmas-btn-ghost sg-christmas-btn-push"
            >
              <RotateCcw size={15} strokeWidth={1.9} />
              Restart
            </button>
          </div>
        </div>
      )}

      {status === 'answered' && feedback && (
        <div className="sg-christmas-answered">
          <div className={`sg-christmas-feedback ${feedback.type === 'success' ? 'is-success' : 'is-error'}`}>
            <div className="sg-christmas-feedback-icon" aria-hidden="true">
              {feedback.type === 'success'
                ? <CheckCircle2 size={24} strokeWidth={1.9} />
                : <XCircle size={24} strokeWidth={1.9} />}
            </div>
            <div className="sg-christmas-feedback-body">
              <p className="sg-christmas-feedback-title">{feedback.message}</p>
              <p className="sg-christmas-artist-note">
                {feedback.artist}
                {feedback.timeSeconds !== null ? ` · uhodnuto za ${feedback.timeSeconds.toFixed(1)} s` : ''}
              </p>
            </div>
          </div>

          <div className="sg-christmas-actions">
            {score.total >= maxRounds ? (
              <button
                type="button"
                onClick={openFinalSummary}
                className="sg-christmas-btn sg-christmas-btn-primary"
              >
                <Trophy size={17} strokeWidth={2} />
                Zobrazit závěrečný souhrn
                <ArrowRight size={17} strokeWidth={2.1} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startRound(false)}
                className="sg-christmas-btn sg-christmas-btn-primary"
              >
                Další písnička ({score.total + 1} / {maxRounds})
                <ArrowRight size={17} strokeWidth={2.1} />
              </button>
            )}
            <button
              type="button"
              onClick={resetGame}
              className="sg-christmas-btn sg-christmas-btn-ghost sg-christmas-btn-push"
            >
              <RotateCcw size={15} strokeWidth={1.9} />
              Restart
            </button>
          </div>
        </div>
      )}

      {status === 'finished' && (
        <div className="sg-christmas-finished">
          <div className="sg-christmas-result-card">
            <div className="sg-christmas-result-badge" aria-hidden="true">
              <Trophy size={26} strokeWidth={1.75} />
            </div>
            <p className="sg-eyebrow sg-christmas-eyebrow">Závěrečný souhrn · Všech {maxRounds} skladeb</p>
            <h3>{rankInfo.title}</h3>
            <p className="sg-christmas-rank-subtitle">{rankInfo.subtitle}</p>

            {isNewRecord && (
              <div className="sg-christmas-record-tag">
                <Sparkles size={14} strokeWidth={1.8} />
                Nový osobní rekord
              </div>
            )}

            <div className="sg-christmas-summary-grid">
              <div className="sg-christmas-stat-tile">
                <span className="sg-label">Úspěšnost</span>
                <strong>{score.correct} / {maxRounds}</strong>
                <small>{accuracyPercent} % správně</small>
              </div>
              <div className="sg-christmas-stat-tile">
                <span className="sg-label">Průměrný čas</span>
                <strong>{averageTime ? `${averageTime.toFixed(1)} s` : '—'}</strong>
                <small>{times.length > 0 ? 'na správný tip' : 'bez správného tipu'}</small>
              </div>
              <div className="sg-christmas-stat-tile">
                <span className="sg-label">
                  <Zap size={12} strokeWidth={2.2} /> Nejrychlejší
                </span>
                <strong>{fastestRound ? `${fastestRound.timeSeconds.toFixed(1)} s` : '—'}</strong>
                <small>{fastestRound ? fastestRound.title : 'žádný správný tip'}</small>
              </div>
              <div className="sg-christmas-stat-tile">
                <span className="sg-label">
                  <Flame size={12} strokeWidth={2.2} /> Nejdelší série
                </span>
                <strong>{longestStreak} v řadě</strong>
                <small>{bestScore ? `Rekord: ${bestScore.correct}/${bestScore.total}` : 'první hra'}</small>
              </div>
            </div>
          </div>

          {history.length > 0 && (
            <div className="sg-christmas-history-section">
              <div className="sg-christmas-history-heading">
                <h4>Přehled všech {history.length} písniček</h4>
                <span>Kliknutím na ▶ si skladbu můžeš znovu pustit</span>
              </div>
              <ul className="sg-christmas-history">
                {history.map((item, idx) => {
                  const isThisPlaying = summaryPlayingId === item.id;
                  return (
                    <li key={`${item.id}-${idx}`} className={item.guessedCorrectly ? 'is-correct' : 'is-wrong'}>
                      <span className="sg-christmas-history-index">#{idx + 1}</span>
                      <span className="sg-christmas-history-status" aria-hidden="true">
                        {item.guessedCorrectly
                          ? <CheckCircle2 size={17} strokeWidth={2} />
                          : <XCircle size={17} strokeWidth={2} />}
                      </span>
                      <div className="sg-christmas-history-info">
                        <span className="sg-christmas-history-title">{item.title}</span>
                        {!item.guessedCorrectly && (
                          <span className="sg-christmas-history-miss">
                            {item.userGuess ? `Tvůj tip: „${item.userGuess}“` : 'Přeskočeno'}
                          </span>
                        )}
                      </div>
                      <span className="sg-christmas-history-time">
                        {item.guessedCorrectly && item.timeSeconds !== null ? `${item.timeSeconds.toFixed(1)} s` : '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSummarySong(item)}
                        className={`sg-christmas-history-play ${isThisPlaying ? 'is-playing' : ''}`}
                        aria-label={isThisPlaying ? `Zastavit ${item.title}` : `Přehrát ${item.title}`}
                        title={isThisPlaying ? 'Zastavit ukázku' : 'Přehrát ukázku'}
                      >
                        {isThisPlaying
                          ? <Pause size={13} fill="currentColor" strokeWidth={2} />
                          : <Play size={13} fill="currentColor" strokeWidth={2} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="sg-christmas-actions">
            <button
              type="button"
              onClick={() => {
                resetGame();
                startRound(true);
              }}
              className="sg-christmas-btn sg-christmas-btn-primary sg-christmas-btn-lg"
            >
              <RotateCcw size={16} strokeWidth={2} />
              Hrát znovu v novém pořadí
            </button>
            <button
              type="button"
              onClick={copySummaryToClipboard}
              className="sg-christmas-btn sg-christmas-btn-secondary sg-christmas-btn-lg"
            >
              {copiedSummary ? <Check size={16} strokeWidth={2.2} /> : <Copy size={16} strokeWidth={1.9} />}
              {copiedSummary ? 'Výsledek zkopírován!' : 'Zkopírovat výsledek'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
