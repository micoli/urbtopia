import { Fragment, lazy, Suspense, useEffect } from 'react';
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { LegacyLayout } from './LegacyLayout';
import { ModernLayout } from './ModernLayout';
import { Overlays } from './Overlays';
import { SceneCanvas } from './SceneCanvas';
import { isDevelopmentHost } from '../../devtools/isDevelopmentHost';
import { uiStore } from '../../store/uiStore';
import { StreetViewHud } from './StreetViewHud';
import { useBugReportInboxPolling } from '../bugReport/useBugReportInboxPolling';
import { useBugReportShortcut } from '../bugReport/useBugReportShortcut';

const DevTools = import.meta.env.DEV ? lazy(() => import('../../devtools/DevTools')) : null;

export function App() {
  useBugReportShortcut();
  useBugReportInboxPolling();
  const language = useStore(prefsStore, (store) => store.language);
  const layout = useStore(prefsStore, (store) => store.layout);
  const interfaceHand = useStore(prefsStore, (store) => store.interfaceHand);
  const interfaceMode = useStore(prefsStore, (store) => store.interfaceMode);
  const interfaceTheme = useStore(prefsStore, (store) => store.interfaceTheme);
  const streetView = useStore(uiStore, (store) => store.streetView);
  const analytics = useStore(uiStore, (store) => store.analyticsLayer !== null);

  useEffect(() => {
    document.documentElement.dataset.layout = interfaceMode === 'legacy' ? layout : 'modern';
    document.documentElement.dataset.interfaceMode = interfaceMode;
    document.documentElement.dataset.interfaceTheme = interfaceTheme;
    document.documentElement.dataset.interfaceHand = interfaceHand;
    document.documentElement.lang = language;
  }, [layout, language, interfaceMode, interfaceTheme, interfaceHand]);
  return (
    <>
      <SceneCanvas />
      {DevTools && isDevelopmentHost(window.location.hostname) ? <Suspense fallback={null}><DevTools /></Suspense> : null}
      <Fragment key={language}>
        <Overlays />
        {streetView ? <StreetViewHud /> : analytics ? null : interfaceMode === 'legacy' ? <LegacyLayout layout={layout} /> : <ModernLayout mode={interfaceMode} />}
      </Fragment>
    </>
  );
}
