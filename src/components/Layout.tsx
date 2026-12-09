import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  Apple,
  BarChart3,
  Dumbbell,
  Home,
  Info,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useForma } from '../context/FormaContext';
import { NavTab } from '../types/forma';

interface NavItemConfig {
  id: NavTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  isFuture?: boolean;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'inicio', label: 'Início', mobileLabel: 'Início', icon: Home },
  { id: 'treinos', label: 'Treinos', mobileLabel: 'Treinos', icon: Dumbbell },
  { id: 'atividades', label: 'Atividades', mobileLabel: 'Atividades', icon: Activity },
  { id: 'evolucao', label: 'Evolução', mobileLabel: 'Evolução', icon: BarChart3 },
  {
    id: 'alimentacao',
    label: 'Alimentação',
    mobileLabel: 'Nutrição',
    icon: Apple,
    isFuture: true,
  },
];

const TAB_HEADINGS: Record<NavTab, string> = {
  inicio: 'Visão geral',
  treinos: 'Treinos em casa',
  atividades: 'Atividades ao ar livre',
  evolucao: 'Evolução e medidas',
  alimentacao: 'Alimentação',
};

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    isHydrated,
    storageError,
    activeTab,
    setActiveTab,
    hasAnySampleRecords,
    state,
    clearSampleRecords,
    restoreSampleData,
    openActivityModal,
    openCreateWorkout,
  } = useForma();

  const [confirmClearSample, setConfirmClearSample] = useState(false);

  const handleClearSample = () => {
    clearSampleRecords();
    setConfirmClearSample(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1E2420] flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#FFFFFF] border-r border-[#E5E2DC] px-5 py-7 justify-between">
        <div>
          <div className="px-3 mb-8">
            <button
              type="button"
              onClick={() => setActiveTab('inicio')}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52725D] rounded-lg"
            >
              <span className="font-display text-2xl font-bold tracking-tight text-[#1E2420] block">
                Forma
              </span>
              <span className="text-xs text-[#838C85] block mt-0.5">
                Movimento no seu ritmo
              </span>
            </button>
          </div>

          <nav aria-label="Navegação principal" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52725D] ${
                    isActive
                      ? 'bg-[#EAF0EC] text-[#1E2420] font-semibold'
                      : 'text-[#5C655E] hover:bg-[#F1EFEA] hover:text-[#1E2420] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap shrink-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#52725D]' : 'text-[#838C85]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.isFuture && (
                    <span className="text-[11px] font-normal text-[#838C85] whitespace-nowrap shrink-0">
                      Em breve
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Local storage honesty note & sample data controls */}
        <div className="pt-6 border-t border-[#E5E2DC] space-y-3 px-2">
          <p className="text-xs leading-relaxed text-[#838C85]">
            Dados salvos localmente neste navegador. Sem sincronização entre dispositivos nesta versão.
          </p>

          {hasAnySampleRecords ? (
            !confirmClearSample ? (
              <button
                type="button"
                onClick={() => setConfirmClearSample(true)}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-[#5C655E] bg-[#F1EFEA] hover:bg-[#E5E2DC] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar dados de exemplo</span>
              </button>
            ) : (
              <div className="p-2.5 rounded-xl bg-[#F1EFEA] space-y-2">
                <p className="text-[11px] text-[#1E2420] leading-snug">
                  Remover registros de exemplo? Seus treinos editados serão mantidos.
                </p>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearSample}
                    className="flex-1 min-h-[36px] px-2 rounded-lg bg-[#52725D] text-white text-xs font-medium hover:bg-[#415B4A] transition-colors"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearSample(false)}
                    className="flex-1 min-h-[36px] px-2 rounded-lg bg-white text-[#5C655E] text-xs font-medium border border-[#E5E2DC] hover:text-[#1E2420] transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )
          ) : (
            state.preferences.sampleDataCleared && (
              <button
                type="button"
                onClick={restoreSampleData}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-[#5C655E] hover:bg-[#F1EFEA] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar exemplos</span>
              </button>
            )
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Compact Sticky Top Header (48px) */}
        <header className="lg:hidden sticky top-0 z-30 h-12 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#E5E2DC] px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab('inicio')}
            className="font-display text-lg font-bold tracking-tight text-[#1E2420] whitespace-nowrap shrink-0"
          >
            Forma
          </button>
          <span className="text-xs font-medium text-[#5C655E] truncate px-2">
            {TAB_HEADINGS[activeTab]}
          </span>
          <button
            type="button"
            onClick={() =>
              activeTab === 'treinos' ? openCreateWorkout() : openActivityModal()
            }
            aria-label={
              activeTab === 'treinos' ? 'Novo treino' : 'Registrar atividade'
            }
            className="min-h-[40px] px-3 rounded-lg bg-[#52725D] text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 hover:bg-[#415B4A] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeTab === 'treinos' ? 'Treino' : 'Atividade'}</span>
          </button>
        </header>

        {/* Desktop Top Contextual Bar */}
        <header className="hidden lg:flex items-center justify-between gap-8 px-10 py-5 border-b border-[#E5E2DC] bg-[#F8F7F4]">
          <p className="text-sm font-medium text-[#5C655E] whitespace-nowrap shrink-0">
            {TAB_HEADINGS[activeTab]}
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                activeTab === 'treinos' ? openCreateWorkout() : openActivityModal()
              }
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#52725D] text-white text-sm font-medium hover:bg-[#415B4A] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52725D] focus-visible:ring-offset-2"
            >
              <Plus className="w-4 h-4" />
              <span>
                {activeTab === 'treinos' ? 'Criar treino' : 'Registrar atividade'}
              </span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-24 lg:pb-12 space-y-6">
          {/* Storage Error Banner */}
          {storageError && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-[#FFFFFF] border border-amber-300 text-sm text-[#1E2420] flex items-start gap-3"
            >
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p>{storageError}</p>
            </div>
          )}

          {/* Sample Data Disclosure Banner */}
          {isHydrated && hasAnySampleRecords && (
            <div className="px-4 py-3 rounded-2xl bg-[#EAF0EC]/70 border border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#1E2420]">
              <div className="flex items-start sm:items-center gap-2.5">
                <Info className="w-4 h-4 text-[#52725D] shrink-0 mt-0.5 sm:mt-0" />
                <p className="text-[#5C655E] leading-relaxed">
                  <strong className="font-semibold text-[#1E2420]">Dados de exemplo ativos:</strong>{' '}
                  Os registros históricos abaixo são ilustrativos para você explorar o aplicativo. Você pode editá-los ou começar do zero a qualquer momento.
                </p>
              </div>
              <button
                type="button"
                onClick={clearSampleRecords}
                className="self-start sm:self-center min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs font-medium text-[#1E2420] hover:bg-[#F1EFEA] transition-colors whitespace-nowrap shrink-0"
              >
                Começar com histórico limpo
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {!isHydrated ? (
            <div className="space-y-6 animate-pulse" aria-label="Carregando conteúdo">
              <div className="h-20 rounded-2xl bg-[#EAE8E2]" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-40 rounded-2xl bg-[#EAE8E2]" />
                <div className="h-40 rounded-2xl bg-[#EAE8E2]" />
                <div className="h-40 rounded-2xl bg-[#EAE8E2]" />
              </div>
              <div className="h-56 rounded-2xl bg-[#EAE8E2]" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (56px + safe area) */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E5E2DC] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  isActive ? 'text-[#52725D]' : 'text-[#838C85] hover:text-[#1E2420]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span
                  className={`text-[10px] leading-tight truncate max-w-full ${
                    isActive ? 'font-semibold text-[#1E2420]' : 'font-medium'
                  }`}
                >
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
