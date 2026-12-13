/** Today's date where the device is, as YYYY-MM-DD. */
export const today = () => new Intl.DateTimeFormat("en-CA").format(new Date());
