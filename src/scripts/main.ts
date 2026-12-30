import { initApps } from './apps';
import { initBadges } from './badges';
import { initContact } from './contact';
import { initCues } from './cues';
import { initDoors } from './doors';
import { initLang } from './lang';
import { initPhone } from './phone';
import { initReveal } from './reveal';
import { initTilt } from './tilt';
import { initWallet } from './wallet';

// Escritorio: puertas y gafetes.
initDoors(initPhone());
initWallet();
initBadges();
initTilt();

// Celular y tableta: pantalla de inicio con apps.
initApps(initContact());
initReveal();
initLang();

// Al final: lee qué puerta o app quedó abierta.
initCues();
