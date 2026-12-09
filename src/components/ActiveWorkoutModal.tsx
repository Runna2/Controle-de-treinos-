import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useForma } from '../context/FormaContext';
import { WORKOUT_CATEGORY_LABELS } from '../types/forma';
import { toIsoDateString } from '../utils/date';

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Ignore audio errors if autoplay policy blocks sound
  }
}

export function ActiveWorkoutModal() {
  const { activeWorkoutSession, closeWorkoutSession, logCompletedWorkout } = useForma();

  const [completedSets, setCompletedSets] = useState<Record<string, boolean[]>>({});
  const [sessionStartMs, setSessionStartMs] = useState<number>(() => Date.now());
  const [notes, setNotes] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Built-in rest timer state
  const [restRemainingSec, setRestRemainingSec] = useState<number>(0);
  const [restTotalSec, setRestTotalSec] = useState<number>(0);
  const [restRunning, setRestRunning] = useState<boolean>(false);
  const [restExerciseName, setRestExerciseName] = useState<string>('');
  const [restFinishedBanner, setRestFinishedBanner] = useState<boolean>(false);
  const targetEndRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeWorkoutSession) return;
    const initialSets: Record<string, boolean[]> = {};
    for (const ex of activeWorkoutSession.exercises) {
      initialSets[ex.id] = Array.from({ length: ex.sets }, () => false);
    }
    setCompletedSets(initialSets);
    setSessionStartMs(Date.now());
    setNotes('');
    setRestRemainingSec(0);
    setRestTotalSec(0);
    setRestRunning(false);
    setRestExerciseName('');
    setRestFinishedBanner(false);
    targetEndRef.current = null;
  }, [activeWorkoutSession]);

  useEffect(() => {
    if (!restRunning) return;
    const interval = window.setInterval(() => {
      if (!targetEndRef.current) return;
      const diffSec = Math.max(0, Math.ceil((targetEndRef.current - Date.now()) / 1000));
      setRestRemainingSec(diffSec);
      if (diffSec <= 0) {
        setRestRunning(false);
        targetEndRef.current = null;
        setRestFinishedBanner(true);
        if (soundEnabled) {
          playGentleChime();
        }
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [restRunning, soundEnabled]);

  const progressSummary = useMemo(() => {
    if (!activeWorkoutSession) return { doneSets: 0, totalSets: 0, doneExercises: 0 };
    let doneSets = 0;
    let totalSets = 0;
    let doneExercises = 0;
    for (const ex of activeWorkoutSession.exercises) {
      const arr = completedSets[ex.id] || [];
      totalSets += ex.sets;
      const completedForEx = arr.filter(Boolean).length;
      doneSets += completedForEx;
      if (completedForEx === ex.sets && ex.sets > 0) {
        doneExercises += 1;
      }
    }
    return { doneSets, totalSets, doneExercises };
  }, [activeWorkoutSession, completedSets]);

  if (!activeWorkoutSession) return null;

  const startRestTimer = (seconds: number, exerciseName: string) => {
    if (seconds <= 0) return;
    setRestFinishedBanner(false);
    setRestTotalSec(seconds);
    setRestRemainingSec(seconds);
    setRestExerciseName(exerciseName);
    targetEndRef.current = Date.now() + seconds * 1000;
    setRestRunning(true);
  };

  const togglePauseRest = () => {
    if (restRunning) {
      setRestRunning(false);
      targetEndRef.current = null;
    } else if (restRemainingSec > 0) {
      targetEndRef.current = Date.now() + restRemainingSec * 1000;
      setRestRunning(true);
    }
  };

  const addFifteenSeconds = () => {
    const next = restRemainingSec + 15;
    setRestRemainingSec(next);
    setRestTotalSec((prev) => Math.max(prev, next));
    setRestFinishedBanner(false);
    if (restRunning) {
      targetEndRef.current = Date.now() + next * 1000;
    }
  };

  const skipRest = () => {
    setRestRunning(false);
    setRestRemainingSec(0);
    setRestTotalSec(0);
    setRestFinishedBanner(false);
    targetEndRef.current = null;
  };

  const handleToggleSet = (exerciseId: string, setIdx: number, restSec: number, exName: string) => {
    setCompletedSets((prev) => {
      const current = prev[exerciseId] ? [...prev[exerciseId]] : [];
      const nextValue = !current[setIdx];
      current[setIdx] = nextValue;

      if (nextValue && restSec > 0) {
        startRestTimer(restSec, exName);
      }

      return { ...prev, [exerciseId]: current };
    });
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleFinishWorkout = () => {
    const elapsedMinutes = Math.max(
      1,
      Math.round((Date.now() - sessionStartMs) / 60000) || activeWorkoutSession.estimatedMinutes
    );
    const durationToSave =
      elapsedMinutes < 5 ? activeWorkoutSession.estimatedMinutes : elapsedMinutes;

    logCompletedWorkout({
      workoutId: activeWorkoutSession.id,
      workoutTitle: activeWorkoutSession.title,
      category: activeWorkoutSession.category,
      date: toIsoDateString(new Date()),
      durationMinutes: durationToSave,
      completedExercises:
        progressSummary.doneExercises > 0
          ? progressSummary.doneExercises
          : activeWorkoutSession.exercises.length,
      totalExercises: activeWorkoutSession.exercises.length,
      notes: notes.trim() || undefined,
    });
    closeWorkoutSession();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="active-workout-title"
    >
      <div className="bg-[#F8F7F4] w-full sm:max-w-2xl max-h-[94vh] rounded-t-3xl sm:rounded-2xl border border-[#E5E2DC] flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-[#FFFFFF] px-5 sm:px-6 py-4 border-b border-[#E5E2DC] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#5C655E]">
              {WORKOUT_CATEGORY_LABELS[activeWorkoutSession.category]} ·{' '}
              <span className="tabular-nums">
                {progressSummary.doneSets}/{progressSummary.totalSets} séries concluídas
              </span>
            </p>
            <h2
              id="active-workout-title"
              className="font-display text-lg font-semibold text-[#1E2420] truncate"
            >
              {activeWorkoutSession.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Silenciar alerta de descanso' : 'Ativar som do descanso'}
              className="min-h-[40px] min-w-[40px] rounded-xl text-[#5C655E] hover:bg-[#F1EFEA] flex items-center justify-center"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={closeWorkoutSession}
              aria-label="Fechar treino"
              className="min-h-[40px] min-w-[40px] rounded-xl text-[#5C655E] hover:bg-[#F1EFEA] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Built-in Rest Timer Bar */}
        <div className="bg-[#EAF0EC] px-5 sm:px-6 py-3.5 border-b border-[#D5E0D8]">
          {restRemainingSec > 0 || restRunning ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#1E2420]">
                  {formatTimer(restRemainingSec)}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1E2420]">
                    Tempo de descanso
                  </p>
                  <p className="text-[11px] text-[#5C655E] truncate">
                    Após {restExerciseName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePauseRest}
                  className="min-h-[38px] px-3 rounded-xl bg-[#FFFFFF] border border-[#C7D5CB] text-xs font-medium text-[#1E2420] flex items-center gap-1.5"
                >
                  {restRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Retomar</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={addFifteenSeconds}
                  className="min-h-[38px] px-3 rounded-xl bg-[#FFFFFF] border border-[#C7D5CB] text-xs font-medium text-[#1E2420] tabular-nums flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>15s</span>
                </button>
                <button
                  type="button"
                  onClick={skipRest}
                  className="min-h-[38px] px-3 rounded-xl bg-[#52725D] text-white text-xs font-medium flex items-center gap-1"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Pular</span>
                </button>
              </div>

              {restTotalSec > 0 && (
                <div className="sm:hidden w-full h-1.5 rounded-full bg-[#D5E0D8] overflow-hidden">
                  <div
                    className="h-full bg-[#52725D] transition-all"
                    style={{ width: `${(restRemainingSec / restTotalSec) * 100}%` }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 text-xs text-[#1E2420]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#52725D] shrink-0" />
                <span>
                  {restFinishedBanner
                    ? 'Descanso finalizado — pronta para a próxima série no seu ritmo.'
                    : 'Ao marcar uma série abaixo, o cronômetro de descanso inicia automaticamente.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => startRestTimer(60, 'série')}
                className="min-h-[34px] px-3 rounded-lg bg-[#FFFFFF] border border-[#C7D5CB] text-xs font-medium text-[#1E2420] whitespace-nowrap shrink-0"
              >
                Iniciar 60s
              </button>
            </div>
          )}
        </div>

        {/* Checklist Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          {activeWorkoutSession.exercises.map((ex, idx) => {
            const setStates = completedSets[ex.id] || [];
            const allDone = setStates.length > 0 && setStates.every(Boolean);

            return (
              <div
                key={ex.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-colors ${
                  allDone
                    ? 'bg-[#EAF0EC]/45 border-[#B9CBBF]'
                    : 'bg-[#FFFFFF] border-[#E5E2DC]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#1E2420]">
                      {idx + 1}. {ex.name}
                    </p>
                    <p className="text-xs text-[#5C655E] leading-relaxed">
                      {ex.instructions}
                    </p>
                    <p className="text-[11px] text-[#838C85] tabular-nums">
                      {ex.sets} séries × {ex.reps} · Descanso {ex.restSeconds}s · {ex.equipment}
                    </p>
                  </div>

                  {allDone && (
                    <span className="text-xs font-semibold text-[#52725D] whitespace-nowrap shrink-0 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>Feito</span>
                    </span>
                  )}
                </div>

                {/* Set Checkboxes */}
                <div className="flex flex-wrap gap-2 mt-3.5">
                  {Array.from({ length: ex.sets }, (_, setIdx) => {
                    const checked = Boolean(setStates[setIdx]);
                    return (
                      <button
                        key={setIdx}
                        type="button"
                        onClick={() =>
                          handleToggleSet(ex.id, setIdx, ex.restSeconds, ex.name)
                        }
                        aria-pressed={checked}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium tabular-nums flex items-center gap-2 transition-colors ${
                          checked
                            ? 'bg-[#52725D] border-[#52725D] text-white'
                            : 'bg-[#F8F7F4] border-[#E5E2DC] text-[#1E2420] hover:bg-[#F1EFEA]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                            checked
                              ? 'bg-white/20 border-white/40'
                              : 'bg-white border-[#C8C3B9]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>Série {setIdx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Optional Session Notes */}
          <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-4 space-y-2">
            <label htmlFor="session-notes" className="text-xs font-medium text-[#1E2420] block">
              Como você se sentiu neste treino? (opcional)
            </label>
            <input
              id="session-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Consegui fazer com halteres de 4 kg sem desconforto."
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
            />
          </div>
        </div>

        {/* Bottom Completion Bar */}
        <div className="bg-[#FFFFFF] px-5 sm:px-6 py-4 border-t border-[#E5E2DC] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeWorkoutSession}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F1EFEA] text-[#5C655E] text-sm font-medium hover:text-[#1E2420] transition-colors"
          >
            Sair sem salvar
          </button>
          <button
            type="button"
            onClick={handleFinishWorkout}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Concluir treino</span>
          </button>
        </div>
      </div>
    </div>
  );
}
