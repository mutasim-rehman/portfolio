import { Desktop } from './os/Desktop';
import { MobileShell } from './os/MobileShell';
import { useIsMobile } from './os/useIsMobile';

export default function App() {
  const mobile = useIsMobile();
  return mobile ? <MobileShell /> : <Desktop />;
}
