import { useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { SettingsModal } from './components/layout/SettingsModal';
import { BoothTab } from './components/booth/BoothTab';
import { EditorTab } from './components/editor/EditorTab';
import { BoardTab } from './components/board/BoardTab';
import { useNoteBoothStore } from './store/useNoteBoothStore';

export function App() {
  const activeTab = useNoteBoothStore((s) => s.activeTab);
  const theme = useNoteBoothStore((s) => s.settings.theme);
  const uiStyle = useNoteBoothStore((s) => s.settings.uiStyle);
  const hydrateBoard = useNoteBoothStore((s) => s.hydrateBoard);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-style', uiStyle);
  }, [uiStyle]);

  useEffect(() => {
    void hydrateBoard();
  }, [hydrateBoard]);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <Navbar />
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'booth' && <BoothTab />}
        {activeTab === 'editor' && <EditorTab />}
        {activeTab === 'board' && <BoardTab />}
      </div>
      <SettingsModal />
    </div>
  );
}

export default App;
