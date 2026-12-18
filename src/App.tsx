/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SidebarLayout } from './components/SidebarLayout';
import { HomeDashboard } from './pages/HomeDashboard';
import { IdentifyPlantPage } from './pages/IdentifyPlantPage';
import { PlantLibraryPage } from './pages/PlantLibraryPage';
import { PlantDetailsPage } from './pages/PlantDetailsPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HistoryPage } from './pages/HistoryPage';
import { AboutPage } from './pages/AboutPage';

function PageRouter() {
  const { activePage } = useApp();

  switch (activePage) {
    case 'dashboard':
      return <HomeDashboard />;
    case 'identify':
      return <IdentifyPlantPage />;
    case 'library':
      return <PlantLibraryPage />;
    case 'details':
      return <PlantDetailsPage />;
    case 'assistant':
      return <AiAssistantPage />;
    case 'favorites':
      return <FavoritesPage />;
    case 'history':
      return <HistoryPage />;
    case 'about':
      return <AboutPage />;
    default:
      return <HomeDashboard />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <SidebarLayout>
          <PageRouter />
        </SidebarLayout>
      </AppProvider>
    </ErrorBoundary>
  );
}
