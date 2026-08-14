import { earlyWorks } from "./works-early.js";
import { medievalWorks } from "./works-medieval.js";
import { enlightenmentWorks } from "./works-enlightenment.js";
import { laterWorks } from "./works-later.js";

export { eras, questions, traditions, regions, encounters, paths } from "./meta.js";
export { people } from "./people.js";
export { terms } from "./terms.js";

export const works = [...earlyWorks, ...medievalWorks, ...enlightenmentWorks, ...laterWorks];
