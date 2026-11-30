import { isCronFile, parseCrontabOutline } from './cron';
import { loadRemoteCrontab, runCrontabLint, toggleCrontabSplitPanel } from './ui/crontabPanel';

const PLUGIN_ID = 'crontab';

export function initializePlugin(manifest?: { id?: string; name?: string; version?: string }): void {
  const cs = (typeof window !== 'undefined' ? (window as any).ConfigStudio : undefined) || (globalThis as any).ConfigStudio;
  if (!cs) {
    console.warn('[Crontab Studio] ConfigStudio API not found.');
    return;
  }

  // 1. Outline Provider with Russian human-readable descriptions
  if (typeof cs.registerOutlineProvider === 'function') {
    for (const lang of ['shell', 'plaintext', 'cron', 'crontab', 'conf']) {
      cs.registerOutlineProvider({
        language: lang,
        parse: (content: string, filename: string) => isCronFile(filename) ? parseCrontabOutline(content, filename) : []
      });
    }
  }

  // 2. Toolbar Split Action Button
  cs.registerToolbarButton?.({
    id: `${manifest?.id || PLUGIN_ID}-action`,
    pluginId: manifest?.id || PLUGIN_ID,
    label: 'Crontab',
    title: 'Crontab Studio — Конструктор интервалов и Humanizer',
    icon: 'clock',
    options: [
      { id: 'panel', label: 'Открыть Crontab Конструктор', isDefault: true, onClick: () => toggleCrontabSplitPanel() },
      { id: 'load-user', label: 'Загрузить crontab -l (Local/SSH/Agent)', onClick: () => loadRemoteCrontab('user') },
      { id: 'lint', label: 'Проверить Crontab', onClick: () => runCrontabLint(true) }
    ],
    onClick: () => toggleCrontabSplitPanel()
  });

  // 3. Context Menu
  cs.registerContextMenu?.({
    id: 'crontab-open-panel-ctx',
    pluginId: PLUGIN_ID,
    label: '⏰ Расшифровать и настроить в Crontab Studio',
    group: 'tools',
    isVisible: (target: any) => isCronFile(target?.path || target?.name),
    onClick: () => toggleCrontabSplitPanel()
  });

  // 4. Linter on Save & Open
  cs.onFileSave?.((file: any) => {
    if (isCronFile(file?.path || file?.name)) {
      runCrontabLint(false);
    }
  });
  cs.onFileOpen?.((file: any) => {
    if (isCronFile(file?.path || file?.name)) {
      setTimeout(() => runCrontabLint(false), 180);
    }
  });

  console.log('[Crontab Studio v1.0.0] Loaded.');
}

if (typeof window !== 'undefined') {
  initializePlugin();
}
