import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useForma } from '../context/FormaContext';
import {
  ExerciseItem,
  WORKOUT_CATEGORY_LABELS,
  WorkoutCategory,
  WorkoutTemplate,
} from '../types/forma';
import { WEEKDAY_SHORT_LABELS } from '../utils/date';

const createEmptyExercise = (): ExerciseItem => ({
  id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  instructions: '',
  sets: 3,
  reps: '12',
  restSeconds: 60,
  equipment: 'Halteres 3–5 kg',
});

export function WorkoutEditorModal() {
  const {
    editingWorkout,
    isCreatingWorkout,
    closeWorkoutEditor,
    saveWorkoutTemplate,
    deleteWorkoutTemplate,
  } = useForma();

  const isOpen = isCreatingWorkout || editingWorkout !== null;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WorkoutCategory>('superiores');
  const [estimatedMinutes, setEstimatedMinutes] = useState(35);
  const [equipmentSummary, setEquipmentSummary] = useState('Halteres 3–5 kg · Faixa elástica');
  const [scheduledDays, setScheduledDays] = useState<number[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([createEmptyExercise()]);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setConfirmDelete(false);
    if (editingWorkout) {
      setTitle(editingWorkout.title);
      setCategory(editingWorkout.category);
      setEstimatedMinutes(editingWorkout.estimatedMinutes);
      setEquipmentSummary(editingWorkout.equipmentSummary);
      setScheduledDays(editingWorkout.scheduledDays);
      setExercises(editingWorkout.exercises.map((e) => ({ ...e })));
    } else {
      setTitle('');
      setCategory('superiores');
      setEstimatedMinutes(35);
      setEquipmentSummary('Halteres 3–5 kg · Faixa elástica');
      setScheduledDays([]);
      setExercises([createEmptyExercise()]);
    }
  }, [isOpen, editingWorkout, isCreatingWorkout]);

  if (!isOpen) return null;

  const toggleDay = (idx: number) => {
    setScheduledDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const updateExercise = (index: number, partial: Partial<ExerciseItem>) => {
    setExercises((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...partial } : item))
    );
  };

  const addExercise = () => {
    setExercises((prev) => [...prev, createEmptyExercise()]);
  };

  const removeExercise = (index: number) => {
    if (exercises.length <= 1) {
      setFormError('O treino precisa ter pelo menos um exercício.');
      return;
    }
    setExercises((prev) => prev.filter((_, idx) => idx !== index));
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Informe um título para o treino.');
      return;
    }
    const validExercises = exercises.filter((ex) => ex.name.trim().length > 0);
    if (validExercises.length === 0) {
      setFormError('Adicione pelo menos um exercício com nome preenchido.');
      return;
    }

    const sanitizedExercises: ExerciseItem[] = validExercises.map((ex) => ({
      ...ex,
      name: ex.name.trim(),
      instructions:
        ex.instructions.trim() ||
        'Execute o movimento de forma controlada mantendo a respiração contínua.',
      sets: Math.max(1, Number(ex.sets) || 1),
      reps: ex.reps.trim() || '10–12',
      restSeconds: Math.max(0, Number(ex.restSeconds) || 0),
      equipment: ex.equipment.trim() || 'Peso corporal',
    }));

    const workoutToSave: WorkoutTemplate = {
      id: editingWorkout ? editingWorkout.id : `tpl-${Date.now()}`,
      title: title.trim(),
      category,
      estimatedMinutes: Math.max(5, Number(estimatedMinutes) || 30),
      equipmentSummary: equipmentSummary.trim() || 'Peso corporal',
      scheduledDays,
      exercises: sanitizedExercises,
    };

    saveWorkoutTemplate(workoutToSave);
    closeWorkoutEditor();
  };

  const handleDelete = () => {
    if (!editingWorkout) return;
    deleteWorkoutTemplate(editingWorkout.id);
    closeWorkoutEditor();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workout-editor-title"
    >
      <div className="bg-[#FFFFFF] w-full sm:max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl border border-[#E5E2DC] flex flex-col overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E5E2DC] flex items-center justify-between gap-4">
          <h2 id="workout-editor-title" className="font-display text-lg font-semibold text-[#1E2420]">
            {editingWorkout ? 'Editar treino' : 'Criar novo treino'}
          </h2>
          <button
            type="button"
            onClick={closeWorkoutEditor}
            aria-label="Fechar editor"
            className="min-h-[40px] min-w-[40px] rounded-xl text-[#5C655E] hover:bg-[#F1EFEA] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {formError && (
            <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="wo-title" className="text-xs font-medium text-[#1E2420] block">
                Nome do treino
              </label>
              <input
                id="wo-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Superiores e Postura com Halteres"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wo-cat" className="text-xs font-medium text-[#1E2420] block">
                Categoria
              </label>
              <select
                id="wo-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkoutCategory)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              >
                {(Object.keys(WORKOUT_CATEGORY_LABELS) as WorkoutCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {WORKOUT_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wo-dur" className="text-xs font-medium text-[#1E2420] block">
                Duração estimada (min)
              </label>
              <input
                id="wo-dur"
                type="number"
                min={5}
                max={180}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm tabular-nums text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="wo-equip" className="text-xs font-medium text-[#1E2420] block">
                Equipamentos utilizados
              </label>
              <input
                id="wo-equip"
                type="text"
                value={equipmentSummary}
                onChange={(e) => setEquipmentSummary(e.target.value)}
                placeholder="Ex.: Halteres 3–5 kg · Faixa elástica"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <span className="text-xs font-medium text-[#1E2420] block">
                Dias planejados na semana
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_SHORT_LABELS.map((label, idx) => {
                  const selected = scheduledDays.includes(idx);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-[#52725D] text-white'
                          : 'bg-[#F1EFEA] text-[#5C655E] hover:text-[#1E2420]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Exercises List */}
          <div className="space-y-4 pt-4 border-t border-[#E5E2DC]">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-sm font-semibold text-[#1E2420]">
                Exercícios ({exercises.length})
              </h3>
              <button
                type="button"
                onClick={addExercise}
                className="min-h-[38px] px-3 rounded-xl bg-[#EAF0EC] text-[#1E2420] text-xs font-medium hover:bg-[#DCE7DF] flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#52725D]" />
                <span>Adicionar exercício</span>
              </button>
            </div>

            <div className="space-y-4 divide-y divide-[#E5E2DC]">
              {exercises.map((ex, idx) => (
                <div key={ex.id} className={idx > 0 ? 'pt-4 space-y-3' : 'space-y-3'}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#5C655E]">
                      Exercício {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExercise(idx)}
                      className="min-h-[36px] px-2 rounded-lg text-xs text-[#838C85] hover:text-red-700 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remover</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={ex.name}
                        onChange={(e) => updateExercise(idx, { name: e.target.value })}
                        placeholder="Nome do exercício (ex.: Agachamento goblet)"
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <textarea
                        rows={2}
                        value={ex.instructions}
                        onChange={(e) => updateExercise(idx, { instructions: e.target.value })}
                        placeholder="Instruções de execução e postura"
                        className="w-full px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs text-[#1E2420] focus:outline-none focus:border-[#52725D]"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                      <div>
                        <label className="text-[11px] text-[#5C655E] block mb-1">Séries</label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={ex.sets}
                          onChange={(e) => updateExercise(idx, { sets: Number(e.target.value) })}
                          className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#5C655E] block mb-1">Repetições</label>
                        <input
                          type="text"
                          value={ex.reps}
                          onChange={(e) => updateExercise(idx, { reps: e.target.value })}
                          placeholder="10–12"
                          className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs text-[#1E2420]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#5C655E] block mb-1">Descanso (s)</label>
                        <input
                          type="number"
                          min={0}
                          max={300}
                          step={5}
                          value={ex.restSeconds}
                          onChange={(e) =>
                            updateExercise(idx, { restSeconds: Number(e.target.value) })
                          }
                          className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={ex.equipment}
                        onChange={(e) => updateExercise(idx, { equipment: e.target.value })}
                        placeholder="Equipamento (ex.: Halteres 3 kg, Faixa elástica, Peso corporal)"
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs text-[#1E2420]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            {editingWorkout ? (
              !confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors self-start sm:self-auto"
                >
                  Excluir treino
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="min-h-[38px] px-3 rounded-xl bg-red-600 text-white text-xs font-medium"
                  >
                    Confirmar exclusão
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[38px] px-3 rounded-xl bg-[#F1EFEA] text-xs text-[#5C655E]"
                  >
                    Cancelar
                  </button>
                </div>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5 justify-end">
              <button
                type="button"
                onClick={closeWorkoutEditor}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F1EFEA] text-[#1E2420] text-sm font-medium hover:bg-[#E5E2DC] transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors"
              >
                Salvar alterações
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
