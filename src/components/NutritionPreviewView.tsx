import React from 'react';
import { ArrowLeft, BookOpen, CalendarDays, Utensils } from 'lucide-react';
import { useForma } from '../context/FormaContext';

export function NutritionPreviewView() {
  const { setActiveTab } = useForma();

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs font-medium text-[#52725D]">
          Módulo em preparação · Versão futura
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E2420]">
          Alimentação
        </h1>
        <p className="text-sm text-[#5C655E] max-w-2xl leading-relaxed">
          Esta área está sendo estruturada para acompanhar sua rotina alimentar com leveza, sem metas restritivas ou contagens rígidas de calorias. O sistema completo será ativado em uma próxima etapa.
        </p>
      </section>

      {/* Structural Preview of Future Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#EAF0EC] text-[#52725D] flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <span className="text-xs text-[#838C85]">Em breve</span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#1E2420]">
              Diário alimentar consciente
            </h2>
            <p className="text-sm text-[#5C655E] leading-relaxed">
              Espaço planejado para registrar refeições do dia (café da manhã, almoço, lanches e jantar), hidratação e percepção de saciedade, sem prometer valores nutricionais exatos sem banco de dados validado.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] space-y-2.5 text-xs text-[#838C85]">
            <div className="flex items-center justify-between py-1.5 border-b border-[#F1EFEA]">
              <span>Café da manhã</span>
              <span>Registro qualitativo futuro</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#F1EFEA]">
              <span>Almoço e jantar</span>
              <span>Equilíbrio de proteínas e fibras</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span>Lanches e água</span>
              <span>Acompanhamento de rotina</span>
            </div>
          </div>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#EAF0EC] text-[#52725D] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xs text-[#838C85]">Em breve</span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#1E2420]">
              Biblioteca de receitas práticas
            </h2>
            <p className="text-sm text-[#5C655E] leading-relaxed">
              Coleção futura de receitas simples com ingredientes acessíveis para apoiar energia nos treinos, preservação muscular e praticidade na semana.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] space-y-2.5 text-xs text-[#838C85]">
            <div className="flex items-center justify-between py-1.5 border-b border-[#F1EFEA]">
              <span>Cafés da manhã rápidos</span>
              <span>Categoria planejada</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#F1EFEA]">
              <span>Almoços equilibrados</span>
              <span>Categoria planejada</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span>Lanches ricos em proteína</span>
              <span>Categoria planejada</span>
            </div>
          </div>
        </article>
      </div>

      {/* Return CTA */}
      <section className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Utensils className="w-4 h-4 text-[#52725D] shrink-0 mt-0.5" />
          <p className="text-xs text-[#5C655E] leading-relaxed">
            Enquanto este módulo não é liberado, você já pode organizar seus treinos em casa, registrar caminhadas e acompanhar sua evolução.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('inicio')}
          className="self-start sm:self-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Início</span>
        </button>
      </section>
    </div>
  );
}
