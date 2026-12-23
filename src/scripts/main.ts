import { initBadges } from './badges';
import { initDoors } from './doors';
import { initPhone } from './phone';
import { initReveal } from './reveal';
import { initSupport } from './support';
import { initTilt } from './tilt';
import { initWallet } from './wallet';

const phone = initPhone();
initDoors(phone);
initWallet();
initSupport();
initTilt();
initBadges();
initReveal();
