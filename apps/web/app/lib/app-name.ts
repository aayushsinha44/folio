/** Also in the web manifest. */
export const APP_NAME = "Folio";

/** The title of the browser tab, such as "Sign in | Folio". */
export const titleOf = (page: string) => [{ title: `${page} | ${APP_NAME}` }];
