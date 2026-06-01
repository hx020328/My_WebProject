import assert from 'node:assert/strict';
import test from 'node:test';

import { createDatabase } from '../../server/db.js';

test('createDatabase rejects the example DATABASE_URL placeholder', () => {
  assert.throws(
    () =>
      createDatabase({
        connectionString: 'postgresql://USER:PASSWORD@HOST:5432/DATABASE'
      }),
    /DATABASE_URL still contains placeholder values/
  );
});
