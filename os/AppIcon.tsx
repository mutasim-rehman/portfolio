import { BookOpen, FileText, Globe, Terminal } from 'lucide-react';
import type { AppId } from '../types';

export function AppIcon({ id, size = 18 }: { id: AppId; size?: number }) {
  if (id === 'browser') return <Globe size={size} />;
  if (id === 'opensource') return <Terminal size={size} />;
  if (id === 'research') return <BookOpen size={size} />;
  return <FileText size={size} />;
}
