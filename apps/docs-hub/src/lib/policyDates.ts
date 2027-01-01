const timeOf = (date: string) => Date.parse(`${date} UTC`);

/**
 * The latest of the version dates of the policies. A policy states its date written out ("December 3, 2026"), so the
 * dates do not sort as text: October would come after December.
 *
 * @param dates - The dates as the policies state them; `undefined` for a policy whose date could not be read.
 * @returns The latest date as it was stated, or `undefined` when there is none.
 */
export function latestPolicyDate(dates: readonly (string | undefined)[]): string | undefined {
  return dates
    .filter((date): date is string => !!date && !Number.isNaN(timeOf(date)))
    .sort((a, b) => timeOf(a) - timeOf(b))
    .at(-1);
}
