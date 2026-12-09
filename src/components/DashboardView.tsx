import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Dumbbell,
  Play,
  Plus,
} from 'lucide-react';
import { useForma } from '../context/FormaContext';
import { WORKOUT_CATEGORY_LABELS } from '../types/forma';
import {
  formatShortDatePtBr,
  formatTodayHeaderPtBr,
  getGreetingPtBr,
  getMonFirstDayIndex,
  getWeekDatesMonToSun,
  toIsoDateString,
} from '../utils/date';

export function DashboardView() {
  const {
    state,
    setActiveTab,
    startWorkoutSession,
    openActivityModal,
  } = useForma();

  const today = new Date();
  const todayIso = toIsoDateString(today);
  const todayIndex = getMonFirstDayIndex(today);
  const weekDays = useMemo(() => getWeekDatesMonToSun(today), [todayIso]);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayIndex);

  const weekIsoSet = useMemo(() => new Set(weekDays.map((d) => d.isoDate)), [weekDays]);

  const weeklyWorkoutLogs = useMemo(
    () => state.workoutLogs.filter((log) => weekIsoSet.has(log.date)),
    [state.workoutLogs, weekIsoSet]
  );

  const weeklyActivities = useMemo(
    () => state.activities.filter((act) => weekIsoSet.has(act.date)),
    [state.activities, weekIsoSet]
  );

  const totalActivityMinutesWeek = useMemo(
    () => weeklyActivities.reduce((sum, act) => sum + act.durationMinutes, 0),
    [weeklyActivities]
  );

  // Determine next planned workout starting from today through the rest of the week, then wrapping to next week
  const nextPlanned = useMemo(() => {
    for (let offset = 0; offset < 7; offset++) {
      const checkIdx = (todayIndex + offset) % 7;
      const dayInfo = weekDays[checkIdx];
      const alreadyDoneToday =
        offset === 0 && weeklyWorkoutLogs.some((l) => l.date === dayInfo.isoDate);
      if (alreadyDoneToday) continue;

      const scheduled = state.workouts.find((w) => w.scheduledDays.includes(checkIdx));
      if (scheduled) {
        return {
          workout: scheduled,
          dayLabel: offset === 0 ? 'Hoje' : offset === 1 ? 'Amanhã' : dayInfo.fullLabel,
          isToday: offset === 0,
        };
      }
    }
    return state.workouts[0]
      ? { workout: state.workouts[0], dayLabel: 'Flexível', isToday: false }
      : null;
  }, [state.workouts, todayIndex, weekDays, weeklyWorkoutLogs]);

  const selectedDay = weekDays[selectedDayIndex] ?? weekDays[todayIndex];
  const selectedDayPlannedWorkouts = state.workouts.filter((w) =>
    w.scheduledDays.includes(selectedDay.dayIndex)
  );
  const selectedDayCompletedWorkouts = state.workoutLogs.filter(
    (l) => l.date === selectedDay.isoDate
  );
  const selectedDayActivities = state.activities.filter(
    (a) => a.date === selectedDay.isoDate
  );

  const latestMetric = state.bodyMetrics[state.bodyMetrics.length - 1];
  const latestWorkoutLog = state.workoutLogs[0];
  const weeklyGoal = state.preferences.weeklyWorkoutGoal;
  const completedCount = weeklyWorkoutLogs.length;

  const combinedWeeklyTimeline = useMemo(() => {
    const items: Array<{
      id: string;
      date: string;
      title: string;
      meta: string;
      kind: 'treino' | 'atividade';
      isSample?: boolean;
    }> = [
      ...weeklyWorkoutLogs.map((w) => ({
        id: w.id,
        date: w.date,
        title: w.workoutTitle,
        meta: `${WORKOUT_CATEGORY_LABELS[w.category]} · ${w.durationMinutes} min`,
        kind: 'treino' as const,
        isSample: w.isSample,
      })),
      ...weeklyActivities.map((a) => ({
        id: a.id,
        date: a.date,
        title: a.type === 'caminhada' ? 'Caminhada' : 'Ciclismo',
        meta: `${a.durationMinutes} min${a.distanceKm ? ` · ${a.distanceKm} km` : ''}`,
        kind: 'atividade' as const,
        isSample: a.isSample,
      })),
    ];
    return items.sort((a, b) => b.date.localeCompare(a.date));
  }, [weeklyWorkoutLogs, weeklyActivities]);

  return (
    <div className="space-y-8">
      {/* Greeting & Quick Actions */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-1">
          <p className="text-sm text-[#5C655E]">{formatTodayHeaderPtBr(today)}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E2420] text-balance">
            {getGreetingPtBr(today)}
            {state.preferences.userName ? `, ${state.preferences.userName}` : ''}. Vamos no seu ritmo.
          </h1>
          <p className="text-sm text-[#5C655E] max-w-xl">
            Constância vale mais do que intensidade. Planeje seus dias de força, caminhadas e descansos com tranquilidade.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {nextPlanned && (
            <button
              type="button"
              onClick={() => startWorkoutSession(nextPlanned.workout)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              <span>Iniciar treino</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openActivityModal(todayIso)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E5E2DC] text-[#1E2420] text-sm font-medium hover:bg-[#F1EFEA] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-[#52725D]" />
            <span>Registrar atividade</span>
          </button>
        </div>
      </section>

      {/* Weekly Calendar Strip */}
      <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2420]">
              Calendário da semana
            </h2>
            <p className="text-xs text-[#5C655E] mt-0.5">
              Toque em um dia para conferir o treino planejado, atividades ou descanso.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('treinos')}
            className="self-start sm:self-auto text-xs font-medium text-[#52725D] hover:text-[#415B4A] flex items-center gap-1 whitespace-nowrap"
          >
            <span>Editar agenda semanal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {weekDays.map((day) => {
            const hasCompletedWorkout = state.workoutLogs.some((l) => l.date === day.isoDate);
            const hasPlannedWorkout = state.workouts.some((w) =>
              w.scheduledDays.includes(day.dayIndex)
            );
            const hasActivity = state.activities.some((a) => a.date === day.isoDate);
            const isSelected = selectedDayIndex === day.dayIndex;

            let statusText = 'Descanso';
            if (hasCompletedWorkout) statusText = 'Feito';
            else if (hasPlannedWorkout) statusText = 'Treino';
            else if (hasActivity) statusText = 'Ativ.';

            return (
              <button
                key={day.isoDate}
                type="button"
                onClick={() => setSelectedDayIndex(day.dayIndex)}
                aria-pressed={isSelected}
                className={`min-h-[76px] sm:min-h-[84px] p-2 rounded-xl border text-center flex flex-col items-center justify-between transition-colors ${
                  isSelected
                    ? 'bg-[#EAF0EC] border-[#52725D] text-[#1E2420]'
                    : day.isToday
                      ? 'bg-[#F8F7F4] border-[#C5CFC8] text-[#1E2420] hover:bg-[#F1EFEA]'
                      : 'bg-[#FFFFFF] border-[#E5E2DC] text-[#5C655E] hover:bg-[#F8F7F4]'
                }`}
              >
                <span className="text-[11px] font-medium">
                  {day.shortLabel}
                </span>
                <span className="font-display text-base sm:text-lg font-semibold tabular-nums text-[#1E2420]">
                  {day.dayNumber}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] truncate max-w-full ${
                    hasCompletedWorkout
                      ? 'text-[#415B4A] font-semibold'
                      : hasPlannedWorkout
                        ? 'text-[#52725D] font-medium'
                        : hasActivity
                          ? 'text-[#1E2420] font-medium'
                          : 'text-[#838C85]'
                  }`}
                >
                  {hasCompletedWorkout ? '✓ Feito' : statusText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Details (hairline separated, no nested card box) */}
        <div className="pt-4 border-t border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs text-[#838C85]">
              {selectedDay.fullLabel} · {formatShortDatePtBr(selectedDay.isoDate)}
              {selectedDay.isToday ? ' · Hoje' : ''}
            </p>

            {selectedDayCompletedWorkouts.length === 0 &&
            selectedDayPlannedWorkouts.length === 0 &&
            selectedDayActivities.length === 0 ? (
              <p className="text-sm text-[#5C655E]">
                Dia reservado para descanso e recuperação muscular. Se sentir disposição, você pode fazer uma caminhada leve.
              </p>
            ) : (
              <div className="space-y-1">
                {selectedDayCompletedWorkouts.map((log) => (
                  <p key={log.id} className="text-sm font-medium text-[#1E2420] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#52725D] shrink-0" />
                    <span>
                      Concluído: {log.workoutTitle} ({log.durationMinutes} min)
                    </span>
                  </p>
                ))}
                {selectedDayPlannedWorkouts.map((w) => {
                  const alreadyLogged = selectedDayCompletedWorkouts.some(
                    (l) => l.workoutId === w.id
                  );
                  if (alreadyLogged) return null;
                  return (
                    <p key={w.id} className="text-sm font-medium text-[#1E2420] flex items-center gap-2">
                      <Dumbbell className="w-4 h-4 text-[#52725D] shrink-0" />
                      <span>
                        Planejado: {w.title} · ~{w.estimatedMinutes} min
                      </span>
                    </p>
                  );
                })}
                {selectedDayActivities.map((act) => (
                  <p key={act.id} className="text-sm text-[#5C655E] flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#52725D] shrink-0" />
                    <span>
                      {act.type === 'caminhada' ? 'Caminhada' : 'Ciclismo'} · {act.durationMinutes} min
                      {act.distanceKm ? ` · ${act.distanceKm} km` : ''}
                    </span>
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedDayPlannedWorkouts.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => startWorkoutSession(w)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors whitespace-nowrap"
              >
                Iniciar {w.title.split('—')[0].trim()}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openActivityModal(selectedDay.isoDate)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F1EFEA] text-[#1E2420] text-xs font-medium hover:bg-[#E5E2DC] transition-colors whitespace-nowrap"
            >
              Registrar atividade neste dia
            </button>
          </div>
        </div>
      </section>

      {/* Primary Summary Trio */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Next Planned Workout */}
        <article className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs text-[#838C85]">
              Próximo treino planejado{nextPlanned ? ` · ${nextPlanned.dayLabel}` : ''}
            </p>
            {nextPlanned ? (
              <>
                <h2 className="font-display text-lg font-semibold text-[#1E2420] leading-snug">
                  {nextPlanned.workout.title}
                </h2>
                <p className="text-xs text-[#5C655E]">
                  {WORKOUT_CATEGORY_LABELS[nextPlanned.workout.category]} · ~
                  {nextPlanned.workout.estimatedMinutes} min ·{' '}
                  {nextPlanned.workout.exercises.length} exercícios
                </p>
                <p className="text-xs text-[#838C85]">
                  {nextPlanned.workout.equipmentSummary}
                </p>
              </>
            ) : (
              <p className="text-sm text-[#5C655E]">
                Nenhum treino cadastrado ainda. Crie ou escolha um plano na aba Treinos.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] flex items-center justify-between gap-3">
            {nextPlanned ? (
              <button
                type="button"
                onClick={() => startWorkoutSession(nextPlanned.workout)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Começar agora</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setActiveTab('treinos')}
              className="text-xs font-medium text-[#5C655E] hover:text-[#1E2420] whitespace-nowrap"
            >
              Ver todos os treinos
            </button>
          </div>
        </article>

        {/* Card 2: Completed Workouts */}
        <article className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs text-[#838C85]">Treinos concluídos na semana</p>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tabular-nums text-[#1E2420]">
                {completedCount}
              </span>
              <span className="text-sm text-[#5C655E] tabular-nums">
                de {weeklyGoal} planejados
              </span>
            </div>

            {/* Subtle progress bar */}
            <div className="w-full h-2 rounded-full bg-[#F1EFEA] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#52725D] transition-all duration-300"
                style={{
                  width: `${Math.min(100, weeklyGoal > 0 ? (completedCount / weeklyGoal) * 100 : 0)}%`,
                }}
              />
            </div>

            {latestWorkoutLog ? (
              <p className="text-xs text-[#5C655E] pt-1">
                Último registro: <strong className="font-medium text-[#1E2420]">{latestWorkoutLog.workoutTitle}</strong> em{' '}
                {formatShortDatePtBr(latestWorkoutLog.date)}
                {latestWorkoutLog.isSample ? ' · Exemplo' : ''}
              </p>
            ) : (
              <p className="text-xs text-[#5C655E] pt-1">
                Nenhum treino registrado ainda. Quando concluir um treino, ele aparecerá aqui.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] flex items-center justify-between gap-3">
            <span className="text-xs text-[#5C655E] flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#52725D]" />
              <span>
                {completedCount >= weeklyGoal
                  ? 'Meta semanal atingida'
                  : 'Progresso gradual'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('treinos')}
              className="text-xs font-medium text-[#52725D] hover:text-[#415B4A] whitespace-nowrap"
            >
              Histórico
            </button>
          </div>
        </article>

        {/* Card 3: Progress Summary */}
        <article className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs text-[#838C85]">Resumo de atividades e evolução</p>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tabular-nums text-[#1E2420]">
                {totalActivityMinutesWeek}
              </span>
              <span className="text-sm text-[#5C655E]">
                min de caminhada/ciclismo na semana
              </span>
            </div>
            <p className="text-xs text-[#5C655E]">
              {weeklyActivities.length}{' '}
              {weeklyActivities.length === 1 ? 'atividade registrada' : 'atividades registradas'}{' '}
              nesta semana
              {latestMetric?.weightKg
                ? ` · Peso opcional mais recente: ${latestMetric.weightKg.toFixed(1)} kg`
                : ''}
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => openActivityModal(todayIso)}
              className="text-xs font-medium text-[#1E2420] hover:text-[#52725D] whitespace-nowrap"
            >
              + Caminhada ou ciclismo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('evolucao')}
              className="text-xs font-medium text-[#52725D] hover:text-[#415B4A] flex items-center gap-1 whitespace-nowrap"
            >
              <span>Ver evolução</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </section>

      {/* Weekly Activity Overview */}
      <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2420]">
              Movimentos desta semana
            </h2>
            <p className="text-xs text-[#5C655E] mt-0.5">
              Treinos e atividades ao ar livre registrados entre segunda e domingo.
            </p>
          </div>
          <Calendar className="w-4 h-4 text-[#838C85] shrink-0" />
        </div>

        {combinedWeeklyTimeline.length === 0 ? (
          <div className="py-8 text-center space-y-3 border-t border-[#E5E2DC]">
            <p className="text-sm text-[#5C655E]">
              Ainda não há treinos ou atividades registrados nesta semana.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {nextPlanned && (
                <button
                  type="button"
                  onClick={() => startWorkoutSession(nextPlanned.workout)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors"
                >
                  Iniciar primeiro treino
                </button>
              )}
              <button
                type="button"
                onClick={() => openActivityModal(todayIso)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F1EFEA] text-[#1E2420] text-xs font-medium hover:bg-[#E5E2DC] transition-colors"
              >
                Registrar caminhada ou ciclismo
              </button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-t border-[#E5E2DC]">
            {combinedWeeklyTimeline.map((item) => (
              <li
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#EAF0EC] text-[#52725D] flex items-center justify-center shrink-0">
                    {item.kind === 'treino' ? (
                      <Dumbbell className="w-4 h-4" />
                    ) : (
                      <Activity className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1E2420] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#5C655E]">
                      {item.meta}
                      {item.isSample ? ' · Dados de exemplo' : ''}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[#838C85] tabular-nums pl-11 sm:pl-0 shrink-0">
                  {formatShortDatePtBr(item.date)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
