import { useEffect, useState } from 'react';

export function App() {
  const [health, setHealth] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('Loading API status...');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadData() {
    setStatus('Loading API status...');

    try {
      const [healthResponse, messagesResponse] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/messages')
      ]);

      const healthBody = await healthResponse.json();
      const messagesBody = await messagesResponse.json();

      setHealth(healthBody);
      setMessages(messagesBody.messages ?? []);
      setStatus(healthResponse.ok && messagesResponse.ok ? 'Frontend, API, and database are connected.' : 'API responded with an error.');
    } catch (error) {
      setStatus('Could not reach the API. Check that the server is running.');
      setHealth({ ok: false, database: { connected: false } });
      setMessages([]);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedText = text.trim();

    if (!trimmedText) {
      setStatus('Type a message before sending.');
      return;
    }

    setIsSubmitting(true);
    setStatus('Writing message to PostgreSQL...');

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: trimmedText })
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? 'Failed to save message.');
      }

      setMessages((currentMessages) => [body.message, ...currentMessages]);
      setText('');
      setStatus('Message saved through the API into PostgreSQL.');
    } catch (error) {
      setStatus(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <main className="page-shell">
      <section className="workspace">
        <div className="panel intro-panel">
          <p className="eyebrow">Fullstack chain check</p>
          <h1>React, Express, and PostgreSQL on one public service.</h1>
          <p className="summary">
            This page calls the Express API, writes to PostgreSQL, and reads the result back through the same deployed URL.
          </p>
          <div className="status-grid" aria-label="Service status">
            <StatusItem label="Frontend" isOk={true} />
            <StatusItem label="API" isOk={Boolean(health?.ok)} />
            <StatusItem label="Database" isOk={Boolean(health?.database?.connected)} />
          </div>
        </div>

        <div className="panel action-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">PostgreSQL write test</p>
              <h2>Send a message</h2>
            </div>
            <button className="icon-button" type="button" onClick={loadData} aria-label="Refresh messages">
              ↻
            </button>
          </div>

          <form className="message-form" onSubmit={handleSubmit}>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type a message to store in PostgreSQL"
              maxLength={200}
            />
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send'}
            </button>
          </form>

          <p className="status-line">{status}</p>

          <div className="message-list">
            {messages.length === 0 ? (
              <p className="empty-state">No messages yet.</p>
            ) : (
              messages.map((message) => (
                <article className="message-card" key={message.id}>
                  <p>{message.text}</p>
                  <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString()}</time>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function StatusItem({ label, isOk }) {
  return (
    <div className="status-item">
      <span className={isOk ? 'dot ok' : 'dot'} />
      <span>{label}</span>
    </div>
  );
}
