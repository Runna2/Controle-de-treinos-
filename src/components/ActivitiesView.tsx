import React, { useMemo, useState } from 'react';
import { Bike, Footprints, Info, Plus, Trash2 } from 'lucide-react';
import { useForma } from '../context/FormaContext';
import { ActivityType } from '../types/forma';
import { formatShortDatePtBr, getWeekDatesMonToSun, toIsoDateString } from '../utils/date';

type ActivityFilter = 'todas' | ActivityType;

export function ActivitiesView() {
  const { state, addActivity, deleteActivity } = useForma();

  // Inline quick registration form state
  const [type, setType] = useState<ActivityType>('caminhada');
  const [date, setDate] = useState<string>(() => toIsoDateString(new Date()));
  const [durationMinutes, setDurationMinutes] = useState<string>('30');
  const [distanceKm, setDistanceKm] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const [filter, setFilter] = useState<ActivityFilter>('todas');

  const weekIsoSet = useMemo(
    () => new Set(getWeekDatesMonToSun(new Date()).map((d) => d.isoDate)),
    []
  );

  const weeklyActivities = useMemo(
    () => state.activities.filter((a) => weekIsoSet.has(a.date)),
    [state.activities, weekIsoSet]
  );

  const weeklyMinutes = weeklyActivities.reduce((sum, a) => sum + a.durationMinutes, 0);
  const weeklyDistance = weeklyActivities.reduce((sum, a) => sum + (a.distanceKm || 0), 0);

  const filteredActivities = useMemo(() => {
    if (filter === 'todas') return state.activities;
    return state.activities.filter((a) => a.type === filter);
  }, [state.activities, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedDuration = Number(durationMinutes);

    if (!date) {
      setFormError('Selecione a data da atividade.');
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0 || parsedDuration > 600) {
      setFormError('Informe uma duração válida em minutos (entre 1 e 600).');
      return;
    }

    let parsedDistance: number | undefined;
    if (distanceKm.trim() !== '') {
      const normalized = Number(distanceKm.replace(',', '.'));
      if (!Number.isFinite(normalized) || normalized < 0 || normalized > 300) {
        setFormError('Informe uma distância válida em km ou deixe em branco.');
        return;
      }
      parsedDistance = Number(normalized.toFixed(2));
    }

    addActivity({
      type,
      date,
      durationMinutes: Math.round(parsedDuration),
      distanceKm: parsedDistance,
      notes: notes.trim() || undefined,
    });

    setDistanceKm('');
    setNotes('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E2420]">
          Caminhada e ciclismo
        </h1>
        <p className="text-sm text-[#5C655E] max-w-2xl">
          Registre manualmente suas caminhadas e pedaladas para acompanhar o tempo ativo na semana, sem pressão de desempenho.
        </p>
      </section>

      {/* Honest Tracking Notice */}
      <section className="px-4 py-3 rounded-2xl bg-[#FFFFFF] border border-[#E5E2DC] flex items-start gap-3 text-xs text-[#5C655E]">
        <Info className="w-4 h-4 text-[#52725D] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Esta versão registra apenas os dados informados manualmente por você. Não exibimos medições de GPS, frequência cardíaca ou calorias gastas porque não há sensores externos conectados.
        </p>
      </section>

      {/* Main Split: Registration Form + Weekly Summary & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Manual Registration Card */}
        <section className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2420]">
              Registrar nova atividade
            </h2>
            <p className="text-xs text-[#5C655E] mt-0.5">
              Anote data, tempo e observações opcionais.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {formError}
              </p>
            )}
            {savedNotice && (
              <p
                role="status"
                className="p-3 rounded-xl bg-[#EAF0EC] border border-[#52725D]/30 text-xs text-[#1E2420]"
              >
                Atividade salva no seu histórico local.
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setType('caminhada')}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${
                  type === 'caminhada'
                    ? 'bg-[#EAF0EC] border-[#52725D] text-[#1E2420]'
                    : 'bg-[#F8F7F4] border-[#E5E2DC] text-[#5C655E] hover:text-[#1E2420]'
                }`}
              >
                <Footprints className="w-4 h-4 text-[#52725D]" />
                <span>Caminhada</span>
              </button>
              <button
                type="button"
                onClick={() => setType('ciclismo')}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${
                  type === 'ciclismo'
                    ? 'bg-[#EAF0EC] border-[#52725D] text-[#1E2420]'
                    : 'bg-[#F8F7F4] border-[#E5E2DC] text-[#5C655E] hover:text-[#1E2420]'
                }`}
              >
                <Bike className="w-4 h-4 text-[#52725D]" />
                <span>Ciclismo</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="inline-act-date" className="text-xs font-medium text-[#1E2420] block">
                  Data
                </label>
                <input
                  id="inline-act-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs text-[#1E2420] focus:outline-none focus:border-[#52725D]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="inline-act-dur" className="text-xs font-medium text-[#1E2420] block">
                  Duração (min)
                </label>
                <input
                  id="inline-act-dur"
                  type="number"
                  min={1}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420] focus:outline-none focus:border-[#52725D]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inline-act-dist" className="text-xs font-medium text-[#1E2420] block">
                Distância em km (opcional)
              </label>
              <input
                id="inline-act-dist"
                type="text"
                inputMode="decimal"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                placeholder="Ex.: 3,2"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm tabular-nums text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inline-act-notes" className="text-xs font-medium text-[#1E2420] block">
                Observações (opcional)
              </label>
              <textarea
                id="inline-act-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Caminhada após o trabalho, ritmo confortável."
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar atividade</span>
            </button>
          </form>
        </section>

        {/* Weekly Summary + History */}
        <section className="lg:col-span-7 space-y-5">
          {/* Weekly Totals Strip */}
          <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-[#838C85]">Sessões na semana</p>
              <p className="font-display text-2xl font-bold tabular-nums text-[#1E2420] mt-1">
                {weeklyActivities.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#838C85]">Tempo na semana</p>
              <p className="font-display text-2xl font-bold tabular-nums text-[#1E2420] mt-1">
                {weeklyMinutes} <span className="text-sm font-normal text-[#5C655E]">min</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#838C85]">Distância informada</p>
              <p className="font-display text-2xl font-bold tabular-nums text-[#1E2420] mt-1">
                {weeklyDistance > 0 ? weeklyDistance.toFixed(1) : '—'}{' '}
                {weeklyDistance > 0 && (
                  <span className="text-sm font-normal text-[#5C655E]">km</span>
                )}
              </p>
            </div>
          </div>

          {/* History List */}
          <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-[#1E2420]">
                Histórico de atividades
              </h2>

              <div className="flex items-center gap-1 p-1 bg-[#F1EFEA] rounded-xl self-start sm:self-auto">
                {(
                  [
                    { id: 'todas', label: 'Todas' },
                    { id: 'caminhada', label: 'Caminhada' },
                    { id: 'ciclismo', label: 'Ciclismo' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      filter === item.id
                        ? 'bg-[#FFFFFF] text-[#1E2420] shadow-xs'
                        : 'text-[#5C655E] hover:text-[#1E2420]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="py-10 text-center border-t border-[#E5E2DC] space-y-1.5">
                <p className="text-sm text-[#5C655E]">
                  Nenhuma atividade encontrada para este filtro.
                </p>
                <p className="text-xs text-[#838C85]">
                  Use o formulário ao lado para registrar sua próxima caminhada ou pedalada.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E5E2DC] border-t border-[#E5E2DC]">
                {filteredActivities.map((act) => (
                  <li
                    key={act.id}
                    className="py-4 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#EAF0EC] text-[#52725D] flex items-center justify-center shrink-0 mt-0.5">
                        {act.type === 'caminhada' ? (
                          <Footprints className="w-4 h-4" />
                        ) : (
                          <Bike className="w-4 h-4" />
                        )}
                      </span>
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-sm font-medium text-[#1E2420]">
                          {act.type === 'caminhada' ? 'Caminhada' : 'Ciclismo'}
                        </p>
                        <p className="text-xs text-[#5C655E] tabular-nums">
                          {formatShortDatePtBr(act.date)} · {act.durationMinutes} min
                          {act.distanceKm ? ` · ${act.distanceKm} km` : ''}
                          {act.isSample ? ' · Dados de exemplo' : ''}
                        </p>
                        {act.notes && (
                          <p className="text-xs text-[#838C85] pt-0.5">{act.notes}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteActivity(act.id)}
                      aria-label="Excluir atividade"
                      className="min-h-[40px] min-w-[40px] rounded-xl text-[#838C85] hover:text-red-700 hover:bg-[#F8F7F4] flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
