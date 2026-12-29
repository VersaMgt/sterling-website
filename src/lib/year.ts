/** The year in London, where the company is registered. */
export const currentYear = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric" }).format(
    Date.now(),
  );
