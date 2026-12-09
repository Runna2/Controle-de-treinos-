/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActiveWorkoutModal } from './components/ActiveWorkoutModal';
import { ActivitiesView } from './components/ActivitiesView';
import { ActivityLogModal } from './components/ActivityLogModal';
import { DashboardView } from './components/DashboardView';
import { Layout } from './components/Layout';
import { NutritionPreviewView } from './components/NutritionPreviewView';
import { ProgressView } from './components/ProgressView';
import { WorkoutEditorModal } from './components/WorkoutEditorModal';
import { WorkoutsView } from './components/WorkoutsView';
import { FormaProvider, useForma } from './context/FormaContext';

function FormaContent() {
  const { activeTab } = useForma();

  return (
    <Layout>
      {activeTab === 'inicio' && <DashboardView />}
      {activeTab === 'treinos' && <WorkoutsView />}
      {activeTab === 'atividades' && <ActivitiesView />}
      {activeTab === 'evolucao' && <ProgressView />}
      {activeTab === 'alimentacao' && <NutritionPreviewView />}

      <ActiveWorkoutModal />
      <WorkoutEditorModal />
      <ActivityLogModal />
    </Layout>
  );
}

export default function App() {
  return (
    <FormaProvider>
      <FormaContent />
    </FormaProvider>
  );
}
