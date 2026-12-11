import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import './styles/main.css';
import { unlockAudio } from './audio/sfx';
import { startRouter } from './router';
import { startSnow } from './ui/widgets';

// AudioContext only after a user gesture (iOS).
const unlock = () => unlockAudio();
window.addEventListener('pointerdown', unlock, { capture: true });
window.addEventListener('keydown', unlock, { capture: true });

startSnow();
startRouter();
