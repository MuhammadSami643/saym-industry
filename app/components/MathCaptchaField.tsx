"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

interface MathCaptchaFieldProps {
  refreshSignal?: number;
  onChange?: (token: string, answer: string) => void;
}

export default function MathCaptchaField({ refreshSignal = 0, onChange }: MathCaptchaFieldProps) {
  const [question, setQuestion] = useState<string>('');
  const [token, setToken] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Keep latest onChange callback in a ref so fetching never re-triggers on parent re-renders
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    setAnswer('');
    try {
      const res = await fetch('/api/captcha', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data?.question && data?.token) {
        setQuestion(data.question);
        setToken(data.token);
        onChangeRef.current?.(data.token, '');
      }
    } catch {
      setQuestion('');
      setToken('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenge();
  }, [loadChallenge, refreshSignal]);

  const handleAnswerChange = (val: string) => {
    setAnswer(val);
    onChangeRef.current?.(token, val);
  };

  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1.5px solid #cbd5e1',
        borderRadius: '10px',
        padding: '12px 14px',
        marginBottom: '12px',
      }}
    >
      <div
        style={{
          fontSize: '12px',
          fontWeight: 700,
          color: '#1e293b',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <span>
          Human Verification <span style={{ color: '#ef4444' }}>*</span>
        </span>
        <button
          type="button"
          onClick={loadChallenge}
          title="Load new question"
          style={{
            background: 'transparent',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            padding: '2px 8px',
            fontSize: '11.5px',
            fontWeight: 600,
            color: '#475569',
            cursor: 'pointer',
          }}
        >
          New Question
        </button>
      </div>

      <input type="hidden" name="captchaToken" value={token} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div
          style={{
            background: '#0f172a',
            color: '#f8fafc',
            fontWeight: 800,
            fontSize: '15px',
            padding: '8px 14px',
            borderRadius: '8px',
            letterSpacing: '0.04em',
            minWidth: '92px',
            textAlign: 'center',
            userSelect: 'none',
          }}
        >
          {loading ? '...' : `${question} = ?`}
        </div>

        <input
          type="text"
          name="captchaAnswer"
          inputMode="numeric"
          autoComplete="off"
          required
          value={answer}
          onChange={(e) => handleAnswerChange(e.target.value)}
          placeholder="Type answer"
          style={{
            flex: 1,
            minWidth: '120px',
            padding: '9px 12px',
            fontSize: '14px',
            fontWeight: 700,
            color: '#0f172a',
            background: '#ffffff',
            border: '1.5px solid #cbd5e1',
            borderRadius: '8px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>
    </div>
  );
}
