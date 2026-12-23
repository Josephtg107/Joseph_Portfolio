import { initBadges } from './badges';
import { initDoors } from './doors';
import { initPhone } from './phone';
import { initReveal } from './reveal';
import { initSupport } from './support';
import { initTilt } from './tilt';
import { initTour } from './tour';
import { initWallet } from './wallet';

const phone = initPhone();
const tour = initTour({ phone, wallet: initWallet(), support: initSupport(), badges: initBadges() });
initDoors(phone, tour);
initTilt();
initReveal();
