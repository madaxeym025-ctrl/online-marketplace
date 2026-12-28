export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}
/** Also used for records of another branch, so that a reply never reveals that they exist. */
export const notFound = (what: string) => new HttpError(404, `${what} not found.`);
