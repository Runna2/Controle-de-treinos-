import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useForma } from '../context/FormaContext';
import {
  addDays,
  formatShortDatePtBr,
  getStartOfWeekMonday,
  toIsoDateString,
} from '../utils/date';

type MetricChartMode = 'weightKg' | 'waistCm';

export function ProgressView() {
  const { state, addBodyMetric, deleteBodyMetric } = useForma();

  const [chartMode, setChartMode] = useState<MetricChartMode>('weightKg');
  const [showMetricForm, setShowMetricForm] = useState(false);

  // Optional body measurement form
  const [date, setDate] = useState(() => toIsoDateString(new Date()));
  const [weightKg, setWeightKg] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [hipCm, setHipCm] = useState('');
  const [thighCm, setThighCm] = useState('');
  const [armCm, setArmCm] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Build 4-week consistency buckets (oldest -> current week)
  const weeklyConsistency = useMemo(() => {
    const currentMonday = getStartOfWeekMonday(new Date());
    const buckets = Array.from({ length: 4 }, (_, idx) => {
      const offsetWeeks = 3 - idx;
      const start = addDays(currentMonday, -offsetWeeks * 7);
      const isoDays = new Set(
        Array.from({ length: 7 }, (__, d) => toIsoDateString(addDays(start, d)))
      );

      const workouts = state.workoutLogs.filter((l) => isoDays.has(l.date));
      const activities = state.activities.filter((a) => isoDays.has(a.date));
      const activityMinutes = activities.reduce((sum, a) => sum + a.durationMinutes, 0);

      const label =
        offsetWeeks === 0
          ? 'Esta sem.'
          : `${formatShortDatePtBr(toIsoDateString(start))}`;

      return {
        label,
        workoutCount: workouts.length,
        activityMinutes,
        activityCount: activities.length,
        hasSample:
          workouts.some((w) => w.isSample) || activities.some((a) => a.isSample),
      };
    });
    return buckets;
  }, [state.workoutLogs, state.activities]);

  const maxWorkoutsScale = Math.max(
    state.preferences.weeklyWorkoutGoal,
    ...weeklyConsistency.map((w) => w.workoutCount),
    2
  );
  const maxMinutesScale = Math.max(
    60,
    ...weeklyConsistency.map((w) => w.activityMinutes)
  );

  // Body metrics chart points
  const metricPoints = useMemo(() => {
    return state.bodyMetrics
      .filter((m) => typeof m[chartMode] === 'number')
      .slice(-8);
  }, [state.bodyMetrics, chartMode]);

  const handleAddMetric = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!date) {
      setFormError('Selecione a data do registro.');
      return;
    }

    const parseOptional = (raw: string): number | undefined => {
      if (!raw.trim()) return undefined;
      const num = Number(raw.replace(',', '.'));
      return Number.isFinite(num) && num > 0 ? Number(num.toFixed(1)) : NaN;
    };

    const w = parseOptional(weightKg);
    const waist = parseOptional(waistCm);
    const hip = parseOptional(hipCm);
    const thigh = parseOptional(thighCm);
    const arm = parseOptional(armCm);

    if ([w, waist, hip, thigh, arm].some((val) => Number.isNaN(val))) {
      setFormError('Verifique os valores numéricos informados (use apenas números positivos).');
      return;
    }

    if (
      w === undefined &&
      waist === undefined &&
      hip === undefined &&
      thigh === undefined &&
      arm === undefined
    ) {
      setFormError('Preencha pelo menos um campo (peso ou uma medida corporal).');
      return;
    }

    addBodyMetric({
      date,
      weightKg: w,
      waistCm: waist,
      hipCm: hip,
      thighCm: thigh,
      armCm: arm,
      notes: notes.trim() || undefined,
    });

    setWeightKg('');
    setWaistCm('');
    setHipCm('');
    setThighCm('');
    setArmCm('');
    setNotes('');
    setShowMetricForm(false);
  };

  // SVG line chart calculation
  const renderMetricSvg = () => {
    if (metricPoints.length === 0) {
      return (
        <div className="py-10 text-center space-y-2 border border-dashed border-[#E5E2DC] rounded-xl">
          <p className="text-sm text-[#5C655E]">
            Nenhum registro de {chartMode === 'weightKg' ? 'peso' : 'cintura'} ainda.
          </p>
          <p className="text-xs text-[#838C85]">
            Você pode adicionar medidas opcionais quando quiser acompanhar mudanças graduais.
          </p>
        </div>
      );
    }

    const values = metricPoints.map((p) => p[chartMode] as number);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const padding = Math.max(1, (maxVal - minVal) * 0.25);
    const yMin = minVal - padding;
    const yMax = maxVal + padding;

    const width = 420;
    const height = 160;
    const padX = 28;
    const padY = 20;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const coords = metricPoints.map((pt, i) => {
      const val = pt[chartMode] as number;
      const x =
        metricPoints.length === 1
          ? width / 2
          : padX + (i / (metricPoints.length - 1)) * innerW;
      const y =
        yMax === yMin
          ? height / 2
          : padY + innerH - ((val - yMin) / (yMax - yMin)) * innerH;
      return { x, y, val, date: pt.date, isSample: pt.isSample };
    });

    const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');

    return (
      <div className="space-y-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-44 overflow-visible"
          role="img"
          aria-label={`Gráfico de ${chartMode === 'weightKg' ? 'peso em kg' : 'cintura em cm'}`}
        >
          {/* Baseline guides */}
          <line x1={padX} y1={padY} x2={width - padX} y2={padY} stroke="#EFECE6" strokeWidth="1" />
          <line
            x1={padX}
            y1={padY + innerH / 2}
            x2={width - padX}
            y2={padY + innerH / 2}
            stroke="#EFECE6"
            strokeWidth="1"
          />
          <line
            x1={padX}
            y1={height - padY}
            x2={width - padX}
            y2={height - padY}
            stroke="#E5E2DC"
            strokeWidth="1"
          />

          {coords.length > 1 && (
            <polyline
              fill="none"
              stroke="#52725D"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {coords.map((c, idx) => (
            <g key={idx}>
              <circle
                cx={c.x}
                cy={c.y}
                r="4.5"
                fill={c.isSample ? '#FFFFFF' : '#52725D'}
                stroke="#52725D"
                strokeWidth="2"
              />
              <text
                x={c.x}
                y={c.y - 10}
                textAnchor="middle"
                className="fill-[#1E2420] text-[10px] font-medium tabular-nums"
              >
                {c.val.toFixed(1)}
              </text>
              <text
                x={c.x}
                y={height - 4}
                textAnchor="middle"
                className="fill-[#838C85] text-[10px]"
              >
                {formatShortDatePtBr(c.date)}
              </text>
            </g>
          ))}
        </svg>
        <p className="text-[11px] text-[#838C85]">
          {metricPoints.some((p) => p.isSample)
            ? 'Pontos vazados representam dados de exemplo até você inserir seus próprios registros.'
            : 'Seus registros pessoais salvos localmente.'}
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E2420]">
          Sua evolução
        </h1>
        <p className="text-sm text-[#5C655E] max-w-2xl">
          Acompanhe sua regularidade nos treinos e atividades ao lado das medidas corporais opcionais. Sem metas extremas: progresso sustentável vem da constância.
        </p>
      </section>

      {/* Equal Focus 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Column 1: Workout & Activity Consistency */}
        <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2420]">
              Consistência semanal (últimas 4 semanas)
            </h2>
            <p className="text-xs text-[#5C655E] mt-0.5">
              Treinos de força concluídos e minutos de caminhada ou ciclismo.
            </p>
          </div>

          {state.workoutLogs.length === 0 && state.activities.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-[#E5E2DC] rounded-xl space-y-2">
              <p className="text-sm text-[#5C655E]">
                Ainda não há treinos ou atividades para exibir no gráfico.
              </p>
              <p className="text-xs text-[#838C85]">
                Conclua um treino ou registre uma caminhada para acompanhar sua constância semanal.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Workouts per week bars */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1E2420]">Treinos por semana</span>
                  <span className="text-[#838C85] tabular-nums">
                    Meta: {state.preferences.weeklyWorkoutGoal}x/sem
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-3 items-end h-32 pt-4">
                  {weeklyConsistency.map((week) => {
                    const heightPct =
                      week.workoutCount > 0
                        ? Math.max(14, (week.workoutCount / maxWorkoutsScale) * 100)
                        : 4;
                    return (
                      <div key={week.label} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-xs font-semibold tabular-nums text-[#1E2420]">
                          {week.workoutCount}
                        </span>
                        <div className="w-full max-w-[44px] h-20 bg-[#F1EFEA] rounded-lg flex items-end overflow-hidden">
                          <div
                            className={`w-full rounded-lg transition-all duration-300 ${
                              week.workoutCount > 0 ? 'bg-[#52725D]' : 'bg-transparent'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#5C655E] whitespace-nowrap">
                          {week.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Activity minutes per week bars */}
              <div className="space-y-3 pt-4 border-t border-[#E5E2DC]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1E2420]">
                    Caminhada e ciclismo (minutos)
                  </span>
                  <span className="text-[#838C85]">Soma semanal</span>
                </div>

                <div className="grid grid-cols-4 gap-3 items-end h-32 pt-4">
                  {weeklyConsistency.map((week) => {
                    const heightPct =
                      week.activityMinutes > 0
                        ? Math.max(14, (week.activityMinutes / maxMinutesScale) * 100)
                        : 4;
                    return (
                      <div key={week.label} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-xs font-semibold tabular-nums text-[#1E2420]">
                          {week.activityMinutes}m
                        </span>
                        <div className="w-full max-w-[44px] h-20 bg-[#F1EFEA] rounded-lg flex items-end overflow-hidden">
                          <div
                            className={`w-full rounded-lg transition-all duration-300 ${
                              week.activityMinutes > 0 ? 'bg-[#86A390]' : 'bg-transparent'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#5C655E] whitespace-nowrap">
                          {week.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E2DC] grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#838C85]">Total de treinos salvos</p>
              <p className="font-display text-xl font-bold tabular-nums text-[#1E2420] mt-0.5">
                {state.workoutLogs.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#838C85]">Atividades registradas</p>
              <p className="font-display text-xl font-bold tabular-nums text-[#1E2420] mt-0.5">
                {state.activities.length}
              </p>
            </div>
          </div>
        </section>

        {/* Column 2: Optional Body Weight & Measurements */}
        <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1E2420]">
                Peso e medidas (opcional)
              </h2>
              <p className="text-xs text-[#5C655E] mt-0.5">
                Acompanhe apenas se fizer sentido para você.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowMetricForm((s) => !s)}
              className="self-start sm:self-auto min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EAF0EC] text-[#1E2420] text-xs font-medium hover:bg-[#DCE7DF] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#52725D]" />
              <span>{showMetricForm ? 'Fechar formulário' : 'Registrar medida'}</span>
            </button>
          </div>

          {/* Optional Registration Form */}
          {showMetricForm && (
            <form
              onSubmit={handleAddMetric}
              className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] space-y-4"
            >
              {formError && (
                <p className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="met-date" className="text-[11px] font-medium text-[#1E2420] block">
                    Data
                  </label>
                  <input
                    id="met-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs text-[#1E2420]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="met-weight" className="text-[11px] font-medium text-[#1E2420] block">
                    Peso (kg)
                  </label>
                  <input
                    id="met-weight"
                    type="text"
                    inputMode="decimal"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="Opcional"
                    className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="met-waist" className="text-[11px] font-medium text-[#1E2420] block">
                    Cintura (cm)
                  </label>
                  <input
                    id="met-waist"
                    type="text"
                    inputMode="decimal"
                    value={waistCm}
                    onChange={(e) => setWaistCm(e.target.value)}
                    placeholder="Opcional"
                    className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="met-hip" className="text-[11px] font-medium text-[#1E2420] block">
                    Quadril (cm)
                  </label>
                  <input
                    id="met-hip"
                    type="text"
                    inputMode="decimal"
                    value={hipCm}
                    onChange={(e) => setHipCm(e.target.value)}
                    placeholder="Opcional"
                    className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="met-thigh" className="text-[11px] font-medium text-[#1E2420] block">
                    Coxa (cm)
                  </label>
                  <input
                    id="met-thigh"
                    type="text"
                    inputMode="decimal"
                    value={thighCm}
                    onChange={(e) => setThighCm(e.target.value)}
                    placeholder="Opcional"
                    className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="met-arm" className="text-[11px] font-medium text-[#1E2420] block">
                    Braço (cm)
                  </label>
                  <input
                    id="met-arm"
                    type="text"
                    inputMode="decimal"
                    value={armCm}
                    onChange={(e) => setArmCm(e.target.value)}
                    placeholder="Opcional"
                    className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums text-[#1E2420]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="met-notes" className="text-[11px] font-medium text-[#1E2420] block">
                  Observação (opcional)
                </label>
                <input
                  id="met-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: Mais energia e roupas mais confortáveis."
                  className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs text-[#1E2420]"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMetricForm(false)}
                  className="min-h-[38px] px-3 rounded-lg text-xs text-[#5C655E] hover:text-[#1E2420]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] px-4 rounded-lg bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A]"
                >
                  Salvar registro
                </button>
              </div>
            </form>
          )}

          {/* Toggle Chart Metric */}
          <div className="flex items-center gap-1 p-1 bg-[#F1EFEA] rounded-xl self-start w-fit">
            <button
              type="button"
              onClick={() => setChartMode('weightKg')}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                chartMode === 'weightKg'
                  ? 'bg-[#FFFFFF] text-[#1E2420] shadow-xs'
                  : 'text-[#5C655E] hover:text-[#1E2420]'
              }`}
            >
              Peso (kg)
            </button>
            <button
              type="button"
              onClick={() => setChartMode('waistCm')}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                chartMode === 'waistCm'
                  ? 'bg-[#FFFFFF] text-[#1E2420] shadow-xs'
                  : 'text-[#5C655E] hover:text-[#1E2420]'
              }`}
            >
              Cintura (cm)
            </button>
          </div>

          {renderMetricSvg()}

          {/* Measurements Log */}
          <div className="pt-4 border-t border-[#E5E2DC] space-y-3">
            <h3 className="text-xs font-semibold text-[#1E2420]">Histórico de registros</h3>

            {state.bodyMetrics.length === 0 ? (
              <p className="text-xs text-[#838C85]">
                Nenhum registro de peso ou medida salvo no momento.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E2DC]">
                {[...state.bodyMetrics].reverse().map((entry) => {
                  const parts: string[] = [];
                  if (entry.weightKg !== undefined) parts.push(`${entry.weightKg.toFixed(1)} kg`);
                  if (entry.waistCm !== undefined) parts.push(`Cintura ${entry.waistCm} cm`);
                  if (entry.hipCm !== undefined) parts.push(`Quadril ${entry.hipCm} cm`);
                  if (entry.thighCm !== undefined) parts.push(`Coxa ${entry.thighCm} cm`);
                  if (entry.armCm !== undefined) parts.push(`Braço ${entry.armCm} cm`);

                  return (
                    <li
                      key={entry.id}
                      className="py-3 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-medium text-[#1E2420] tabular-nums">
                          {formatShortDatePtBr(entry.date)}
                          {entry.isSample ? ' · Dados de exemplo' : ''}
                        </p>
                        <p className="text-xs text-[#5C655E] tabular-nums">
                          {parts.join(' · ')}
                        </p>
                        {entry.notes && (
                          <p className="text-[11px] text-[#838C85]">{entry.notes}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteBodyMetric(entry.id)}
                        aria-label="Remover registro de medida"
                        className="min-h-[38px] min-w-[38px] rounded-xl text-[#838C85] hover:text-red-700 hover:bg-[#F8F7F4] flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p className="text-[11px] text-[#838C85] leading-relaxed pt-2 border-t border-[#E5E2DC]">
            Lembrete de bem-estar: o peso varia naturalmente ao longo da semana. Mudanças sustentáveis preservam massa muscular e respeitam o seu ritmo.
          </p>
        </section>
      </div>
    </div>
  );
}
