import type { Layout } from '../../i18n/prefsStore';
import { LayoutBottomMenu } from './LayoutBottomMenu';
import { LayoutLeftMenu } from './LayoutLeftMenu';
import { LayoutRadial } from './LayoutRadial';

export function LegacyLayout({ layout }: { layout: Layout }) {
  if (layout === 'A') return <LayoutBottomMenu />;
  if (layout === 'B') return <LayoutRadial />;
  return <LayoutLeftMenu />;
}
