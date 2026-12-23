import { initDoors } from './doors';
import { initPhone } from './phone';
import { initSupport } from './support';
import { initTilt } from './tilt';
import { initWallet } from './wallet';

const phone = initPhone();
initDoors(phone);
initWallet();
initSupport();
initTilt();
