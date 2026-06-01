import assert from 'node:assert/strict';
import test from 'node:test';

import { createApi } from '../../server/api.js';

function createFakeDb(initialMessages = []) {
  const messages = [...initialMessages];

  return {
    async checkHealth() {
      return true;
    },
    async listMessages() {
      return messages;
    },
    async createMessage(text) {
      const message = {
        id: messages.length + 1,
        text,
        created_at: new Date('2026-05-28T00:00:00.000Z').toISOString()
      };
      messages.unshift(message);
      return message;
    }
  };
}

test('health reports app and database status', async () => {
  const api = createApi({ db: createFakeDb() });

  const response = await api.health();

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    ok: true,
    database: { connected: true }
  });
});

test('listMessages returns messages from the database', async () => {
  const api = createApi({
    db: createFakeDb([
      { id: 1, text: 'hello from postgres', created_at: '2026-05-28T00:00:00.000Z' }
    ])
  });

  const response = await api.listMessages();

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    messages: [{ id: 1, text: 'hello from postgres', created_at: '2026-05-28T00:00:00.000Z' }]
  });
});

test('createMessage trims and stores a non-empty message', async () => {
  const api = createApi({ db: createFakeDb() });

  const response = await api.createMessage({ text: '  deployed from browser  ' });

  assert.equal(response.status, 201);
  assert.deepEqual(response.body, {
    message: {
      id: 1,
      text: 'deployed from browser',
      created_at: '2026-05-28T00:00:00.000Z'
    }
  });
});

test('createMessage rejects an empty message', async () => {
  const api = createApi({ db: createFakeDb() });

  const response = await api.createMessage({ text: '   ' });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, {
    error: 'Message text is required.'
  });
});
