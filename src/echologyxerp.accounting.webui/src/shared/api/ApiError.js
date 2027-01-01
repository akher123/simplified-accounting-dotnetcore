export class ApiError extends Error {
  /**
   * @param {number} status HTTP status, or 0 when the server could not be reached.
   * @param {string[]} messages One entry per problem, safe to render as text.
   */
  constructor(status, messages, options) {
    super(messages.join(' '), options)
    this.name = 'ApiError'
    this.status = status
    this.messages = messages
  }
}
