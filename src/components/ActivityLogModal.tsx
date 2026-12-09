import React, { useEffect, useState } from 'react';
import { Bike, Footprints, X } from 'lucide-react';
import { useForma } from '../context/FormaContext';
import { ActivityType } from '../types/forma';
import { toIsoDateString } from '../utils/date';

export function ActivityLogModal() {
  const {
    isActivityModalOpen,
    activityModalDefaultDate,
    closeActivityModal,
    addActivity,
  } = useForma();

  const [type, setType] = useState<ActivityType>('caminhada');
  const [date, setDate] = useState<string>(() => toIsoDateString(new Date()));
  const [durationMinutes, setDurationMinutes] = useState<string>('30');
  const [distanceKm, setDistanceKm] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isActivityModalOpen) return;
    setType('caminhada');
    setDate(activityModalDefaultDate || toIsoDateString(new Date()));
    setDurationMinutes('30');
    setDistanceKm('');
    setNotes('');
    setError(null);
  }, [isActivityModalOpen, activityModalDefaultDate]);

  if (!isActivityModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDuration = Number(durationMinutes);
    if (!date) {
      setError('Selecione a data da atividade.');
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0 || parsedDuration > 600) {
      setError('Informe uma duração válida em minutos (entre 1 e 600).');
      return;
    }

    let parsedDistance: number | undefined;
    if (distanceKm.trim() !== '') {
      const numDist = Number(distanceKm.replace(',', '.'));
      if (!Number.isFinite(numDist) || numDist < 0 || numDist > 300) {
        setError('Informe uma distância válida em km ou deixe o campo em branco.');
        return;
      }
      parsedDistance = Number(numDist.toFixed(2));
    }

    addActivity({
      type,
      date,
      durationMinutes: Math.round(parsedDuration),
      distanceKm: parsedDistance,
      notes: notes.trim() || undefined,
    });
    closeActivityModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
    >
      <div className="bg-[#FFFFFF] w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E5E2DC] flex items-center justify-between gap-4">
          <h2 id="activity-modal-title" className="font-display text-lg font-semibold text-[#1E2420]">
            Registrar atividade
          </h2>
          <button
            type="button"
            onClick={closeActivityModal}
            aria-label="Fechar registro de atividade"
            className="min-h-[40px] min-w-[40px] rounded-xl text-[#5C655E] hover:bg-[#F1EFEA] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 sm:px-6 py-5 space-y-5">
          {error && (
            <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </p>
          )}

          {/* Type Selector */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#1E2420] block">Tipo de atividade</span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setType('caminhada')}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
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
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                  type === 'ciclismo'
                    ? 'bg-[#EAF0EC] border-[#52725D] text-[#1E2420]'
                    : 'bg-[#F8F7F4] border-[#E5E2DC] text-[#5C655E] hover:text-[#1E2420]'
                }`}
              >
                <Bike className="w-4 h-4 text-[#52725D]" />
                <span>Ciclismo</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="act-date" className="text-xs font-medium text-[#1E2420] block">
                Data
              </label>
              <input
                id="act-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="act-dur" className="text-xs font-medium text-[#1E2420] block">
                Duração (minutos)
              </label>
              <input
                id="act-dur"
                type="number"
                min={1}
                max={600}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                placeholder="30"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm tabular-nums text-[#1E2420] focus:outline-none focus:border-[#52725D]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="act-dist" className="text-xs font-medium text-[#1E2420] block">
              Distância em km (opcional)
            </label>
            <input
              id="act-dist"
              type="text"
              inputMode="decimal"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              placeholder="Ex.: 2.5"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm tabular-nums text-[#1E2420] focus:outline-none focus:border-[#52725D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="act-notes" className="text-xs font-medium text-[#1E2420] block">
              Observações (opcional)
            </label>
            <textarea
              id="act-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Ritmo leve no parque, sensação agradável."
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-sm text-[#1E2420] focus:outline-none focus:border-[#52725D]"
            />
          </div>

          <p className="text-[11px] text-[#838C85] leading-relaxed">
            Registro manual: o Forma não estima calorias, frequência cardíaca ou rota por GPS sem integração com dispositivos.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5E2DC]">
            <button
              type="button"
              onClick={closeActivityModal}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F1EFEA] text-[#1E2420] text-sm font-medium hover:bg-[#E5E2DC] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors"
            >
              Salvar atividade
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
