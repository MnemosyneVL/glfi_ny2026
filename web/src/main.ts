import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import './styles/main.css';
import './games/detective/detective.css';
import './games/quiz/quiz.css';
import './games/catch/catch.css';
import './games/memory/memory.css';
import './games/story/story.css';
import './games/cipher/cipher.css';
import './games/spot/spot.css';
import './games/simon/simon.css';
import './games/logic/logic.css';
import './games/emojiquiz/emojiquiz.css';
import './games/slide/slide.css';
import './games/sleigh/sleigh.css';
import './games/timeline/timeline.css';
import './games/dots/dots.css';
import { unlockAudio } from './audio/sfx';
import { startRouter } from './router';
import { startSnow } from './ui/widgets';

// AudioContext only after a user gesture (iOS).
const unlock = () => unlockAudio();
window.addEventListener('pointerdown', unlock, { capture: true });
window.addEventListener('keydown', unlock, { capture: true });

startSnow();
startRouter();
