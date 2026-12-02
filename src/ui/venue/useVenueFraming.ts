import { useLayoutEffect, type RefObject } from 'react';
import { venueSceneHandle } from '../../store/venueSceneHandle';

const EMPTY_INSETS = { top: 0, right: 0, bottom: 0 };
const GUTTER = 8;

export function useVenueFraming(panel: RefObject<HTMLElement | null>, inspector: RefObject<HTMLElement | null>, compact: boolean, moving: boolean, showPanel: boolean, showInspector: boolean) {
  useLayoutEffect(() => {
    if (moving) return;
    const panels = [showPanel ? panel.current : null, showInspector ? inspector.current : null]
      .filter((element) => element !== null);
    const view = panels[0]?.closest('.modern-venue');
    const hud = view?.querySelector('.modern-venue-hud');
    const frame = () => {
      const scene = venueSceneHandle.current;
      if (!scene) return;
      if (!view || panels.length === 0) return scene.setViewportInsets(EMPTY_INSETS);
      const bounds = view.getBoundingClientRect();
      const edges = panels.map((element) => element.getBoundingClientRect());
      if (compact) {
        const top = hud ? hud.getBoundingClientRect().bottom - bounds.top + GUTTER : 0;
        const bottom = bounds.bottom - Math.min(...edges.map((edge) => edge.top)) + GUTTER;
        return scene.setViewportInsets({ top, right: 0, bottom });
      }
      const right = bounds.right - Math.min(...edges.map((edge) => edge.left)) + GUTTER;
      scene.setViewportInsets({ top: 0, right, bottom: 0 });
    };
    frame();
    const observer = new ResizeObserver(frame);
    if (view) observer.observe(view);
    if (hud) observer.observe(hud);
    panels.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [panel, inspector, compact, moving, showPanel, showInspector]);

  useLayoutEffect(() => () => venueSceneHandle.current?.setViewportInsets(EMPTY_INSETS), []);
}
