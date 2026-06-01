export function createApi({ db }) {
  return {
    async health() {
      const connected = await db.checkHealth();

      return {
        status: connected ? 200 : 503,
        body: {
          ok: connected,
          database: { connected }
        }
      };
    },

    async listMessages() {
      const messages = await db.listMessages();

      return {
        status: 200,
        body: { messages }
      };
    },

    async createMessage(input) {
      const text = typeof input?.text === 'string' ? input.text.trim() : '';

      if (!text) {
        return {
          status: 400,
          body: { error: 'Message text is required.' }
        };
      }

      const message = await db.createMessage(text);

      return {
        status: 201,
        body: { message }
      };
    }
  };
}
