import { renderToString } from 'react-dom/server';
import { App } from '../../shared/App';
import { Button } from './Button';

// Styles live in the static CSS file: the server only renders markup.
export function render() {
  return { html: renderToString(<App Button={Button} name="vanilla-extract" />), styleTags: '' };
}
