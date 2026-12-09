import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useForma } from '../context/FormaContext';
import { WORKOUT_CATEGORY_LABELS, WorkoutCategory, WorkoutTemplate } from '../types/forma';
import { formatShortDatePtBr, toIsoDateString, WEEKDAY_SHORT_LABELS } from '../utils/date';

type CategoryFilter = 'todos' | WorkoutCategory;

const FILTER_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'superiores', label: 'Superiores' },
  { id: 'gluteos_inferiores', label: 'Glúteos e Inferiores' },
  { id: 'corpo_inteiro', label: 'Corpo Inteiro' },
  { id: 'treino_resistido', label: 'Treino Resistido' },
];

export function WorkoutsView() {
  const {
    state,
    startWorkoutSession,
    openEditWorkout,
    openCreateWorkout,
    toggleWorkoutScheduledDay,
    logCompletedWorkout,
    deleteWorkoutLog,
    updatePreferences,
  } = useForma();

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('todos');
  const [expandedWorkoutIds, setExpandedWorkoutIds] = useState<Record<string, boolean>>({
    'tpl-superiores-a': true,
    'tpl-gluteos-b': true,
  });
  const [quickCompletedFeedback, setQuickCompletedFeedback] = useState<string | null>(null);

  const filteredWorkouts =
    categoryFilter === 'todos'
      ? state.workouts
      : state.workouts.filter((w) => w.category === categoryFilter);

  const toggleExpand = (id: string) => {
    setExpandedWorkoutIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuickComplete = (workout: WorkoutTemplate) => {
    logCompletedWorkout({
      workoutId: workout.id,
      workoutTitle: workout.title,
      category: workout.category,
      date: toIsoDateString(new Date()),
      durationMinutes: workout.estimatedMinutes,
      completedExercises: workout.exercises.length,
      totalExercises: workout.exercises.length,
      notes: 'Marcado como concluído diretamente.',
    });
    setQuickCompletedFeedback(workout.title);
    window.setTimeout(() => setQuickCompletedFeedback(null), 3500);
  };

  return (
    <div className="space-y-8">
      {/* Page Intro */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E2420]">
            Seus treinos em casa
          </h1>
          <p className="text-sm text-[#5C655E] max-w-2xl">
            Planos adaptados para halteres de 3 a 5 kg e faixas elásticas. Todos os exercícios, cargas e dias da semana são editáveis.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateWorkout}
          className="self-start sm:self-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Novo treino</span>
        </button>
      </section>

      {quickCompletedFeedback && (
        <div
          role="status"
          className="px-4 py-3 rounded-2xl bg-[#EAF0EC] border border-[#52725D]/30 text-sm text-[#1E2420] flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-[#52725D] shrink-0" />
          <span>
            <strong>{quickCompletedFeedback}</strong> registrado no seu histórico de hoje.
          </span>
        </div>
      )}

      {/* Weekly Workout Schedule */}
      <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2420]">
              Cronograma semanal
            </h2>
            <p className="text-xs text-[#5C655E] mt-0.5">
              Recomendação inicial: 2 sessões por semana com dias de descanso entre elas. Ajuste livremente conforme sua rotina.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-[#5C655E] whitespace-nowrap">Meta semanal:</span>
            <div className="flex items-center border border-[#E5E2DC] rounded-xl bg-[#F8F7F4]">
              <button
                type="button"
                aria-label="Diminuir meta semanal"
                onClick={() =>
                  updatePreferences({
                    weeklyWorkoutGoal: Math.max(1, state.preferences.weeklyWorkoutGoal - 1),
                  })
                }
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-sm font-medium text-[#5C655E] hover:text-[#1E2420]"
              >
                -
              </button>
              <span className="px-2 text-xs font-semibold tabular-nums text-[#1E2420]">
                {state.preferences.weeklyWorkoutGoal}x/sem
              </span>
              <button
                type="button"
                aria-label="Aumentar meta semanal"
                onClick={() =>
                  updatePreferences({
                    weeklyWorkoutGoal: Math.min(7, state.preferences.weeklyWorkoutGoal + 1),
                  })
                }
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-sm font-medium text-[#5C655E] hover:text-[#1E2420]"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {WEEKDAY_SHORT_LABELS.map((dayLabel, dayIdx) => {
            const assignedWorkouts = state.workouts.filter((w) =>
              w.scheduledDays.includes(dayIdx)
            );
            return (
              <div
                key={dayLabel}
                className={`p-3 rounded-xl border min-h-[96px] flex flex-col justify-between gap-2 ${
                  assignedWorkouts.length > 0
                    ? 'bg-[#EAF0EC]/60 border-[#C7D5CB]'
                    : 'bg-[#F8F7F4] border-[#E5E2DC]'
                }`}
              >
                <span className="text-xs font-semibold text-[#1E2420]">{dayLabel}</span>
                {assignedWorkouts.length > 0 ? (
                  <div className="space-y-1.5">
                    {assignedWorkouts.map((w) => (
                      <div key={w.id} className="space-y-1">
                        <p className="text-xs font-medium text-[#1E2420] leading-snug line-clamp-2">
                          {w.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => startWorkoutSession(w)}
                          className="text-[11px] font-medium text-[#52725D] hover:underline"
                        >
                          Iniciar
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#838C85]">Dia de descanso</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Category Filter + Workout Cards */}
      <section className="space-y-5">
        <div className="flex items-center gap-1.5 p-1 bg-[#F1EFEA] rounded-xl overflow-x-auto">
          {FILTER_OPTIONS.map((opt) => {
            const active = categoryFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategoryFilter(opt.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#FFFFFF] text-[#1E2420] shadow-xs'
                    : 'text-[#5C655E] hover:text-[#1E2420]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {filteredWorkouts.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-8 text-center space-y-3">
            <Dumbbell className="w-6 h-6 text-[#838C85] mx-auto" />
            <p className="text-sm text-[#5C655E]">
              Nenhum treino encontrado nesta categoria.
            </p>
            <button
              type="button"
              onClick={openCreateWorkout}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors"
            >
              Criar treino nesta categoria
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredWorkouts.map((workout) => {
              const isExpanded = Boolean(expandedWorkoutIds[workout.id]);
              const scheduledLabel =
                workout.scheduledDays.length > 0
                  ? workout.scheduledDays.map((d) => WEEKDAY_SHORT_LABELS[d]).join(', ')
                  : 'Sem dia fixo';

              return (
                <article
                  key={workout.id}
                  className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    {/* Header Metadata (Unboxed inline text) */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs text-[#5C655E]">
                          {WORKOUT_CATEGORY_LABELS[workout.category]} · ~{workout.estimatedMinutes} min ·{' '}
                          {scheduledLabel}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-[#1E2420]">
                          {workout.title}
                        </h3>
                        <p className="text-xs text-[#838C85]">
                          {workout.equipmentSummary} · {workout.exercises.length}{' '}
                          {workout.exercises.length === 1 ? 'exercício' : 'exercícios'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openEditWorkout(workout)}
                        aria-label={`Editar ${workout.title}`}
                        className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E5E2DC] text-[#5C655E] hover:text-[#1E2420] hover:bg-[#F8F7F4] flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick Day Assignment Row */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-[#838C85] mr-1">Dias:</span>
                      {WEEKDAY_SHORT_LABELS.map((dayName, idx) => {
                        const isScheduled = workout.scheduledDays.includes(idx);
                        return (
                          <button
                            key={dayName}
                            type="button"
                            onClick={() => toggleWorkoutScheduledDay(workout.id, idx)}
                            aria-pressed={isScheduled}
                            className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-medium transition-colors ${
                              isScheduled
                                ? 'bg-[#52725D] text-white'
                                : 'bg-[#F1EFEA] text-[#5C655E] hover:text-[#1E2420]'
                            }`}
                          >
                            {dayName}
                          </button>
                        );
                      })}
                    </div>

                    {/* Expand / Collapse Exercises */}
                    <div className="border-t border-[#E5E2DC] pt-3">
                      <button
                        type="button"
                        onClick={() => toggleExpand(workout.id)}
                        className="w-full min-h-[40px] flex items-center justify-between text-xs font-medium text-[#1E2420] hover:text-[#52725D] transition-colors"
                      >
                        <span>
                          {isExpanded
                            ? 'Ocultar lista de exercícios'
                            : `Ver ${workout.exercises.length} exercícios e instruções`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#838C85]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#838C85]" />
                        )}
                      </button>

                      {isExpanded && (
                        <ol className="mt-3 divide-y divide-[#E5E2DC] border-t border-[#E5E2DC]">
                          {workout.exercises.map((ex, i) => (
                            <li key={ex.id} className="py-3 space-y-1.5">
                              <div className="flex items-baseline justify-between gap-2">
                                <p className="text-sm font-medium text-[#1E2420]">
                                  {i + 1}. {ex.name}
                                </p>
                                <span className="text-xs font-medium tabular-nums text-[#52725D] whitespace-nowrap shrink-0">
                                  {ex.sets} × {ex.reps}
                                </span>
                              </div>
                              <p className="text-xs text-[#5C655E] leading-relaxed">
                                {ex.instructions}
                              </p>
                              <p className="text-[11px] text-[#838C85] flex items-center gap-2 tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  Descanso: {ex.restSeconds}s
                                </span>
                                {ex.equipment && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{ex.equipment}</span>
                                  </>
                                )}
                              </p>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-4 border-t border-[#E5E2DC] flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => startWorkoutSession(workout)}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Iniciar treino</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickComplete(workout)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F1EFEA] text-[#1E2420] text-xs font-medium hover:bg-[#E5E2DC] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5 text-[#52725D]" />
                      <span>Marcar concluído</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Workout History Area */}
      <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#1E2420]">
            Histórico de treinos
          </h2>
          <p className="text-xs text-[#5C655E] mt-0.5">
            Sessões concluídas registradas neste navegador.
          </p>
        </div>

        {state.workoutLogs.length === 0 ? (
          <div className="py-8 text-center border-t border-[#E5E2DC] space-y-2">
            <p className="text-sm text-[#5C655E]">
              Você ainda não registrou nenhum treino concluído.
            </p>
            <p className="text-xs text-[#838C85]">
              Clique em &ldquo;Iniciar treino&rdquo; ou &ldquo;Marcar concluído&rdquo; em qualquer plano acima para salvar seu primeiro registro.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-t border-[#E5E2DC]">
            {state.workoutLogs.map((log) => (
              <li
                key={log.id}
                className="py-3.5 flex items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-medium text-[#1E2420]">
                    {log.workoutTitle}
                  </p>
                  <p className="text-xs text-[#5C655E] tabular-nums">
                    {formatShortDatePtBr(log.date)} · {WORKOUT_CATEGORY_LABELS[log.category]} ·{' '}
                    {log.durationMinutes} min · {log.completedExercises}/{log.totalExercises} exercícios
                    {log.isSample ? ' · Dados de exemplo' : ''}
                  </p>
                  {log.notes && (
                    <p className="text-xs text-[#838C85] italic pt-0.5">{log.notes}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteWorkoutLog(log.id)}
                  aria-label={`Remover registro de ${log.workoutTitle}`}
                  className="min-h-[40px] min-w-[40px] rounded-xl text-[#838C85] hover:text-red-700 hover:bg-[#F8F7F4] flex items-center justify-center shrink-0 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
