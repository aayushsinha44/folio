import { pageOf } from "../components/skeletons";

/**
 * Runs in <head> on the first load, before the app: names the page being opened on <html>, so that the
 * page's loading outline shows. The first load's HTML is the same for every address, built once.
 */
export const pageScript = `document.documentElement.dataset.page = (${pageOf.toString()})(location.pathname);`;
