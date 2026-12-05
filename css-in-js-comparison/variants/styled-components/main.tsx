import { createRoot } from 'react-dom/client';
import { App } from '../../shared/App';
import { Button } from './Button';

createRoot(document.getElementById('root')!).render(<App Button={Button} name="styled-components" />);
