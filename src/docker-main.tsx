import { createRoot } from 'react-dom/client';
import RythuApp from './features/marketplace/RythuApp';
import './styles.css';
const root = document.getElementById('root');
if (root) createRoot(root).render(<RythuApp />);
