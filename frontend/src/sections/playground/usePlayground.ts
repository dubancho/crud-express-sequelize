import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SqlEntry } from '../../components/SqlLog';
import { useI18n } from '../../lib/i18n';
import { translateApiMessage } from '../../lib/i18n/apiMessages';
import { type Coffee, type CoffeeInput, type Method, playgroundApi, type PlaygroundResponse } from '../../lib/playgroundApi';
import { randomMock, toInput } from './mockCoffees';

/** The response block of the demo. */
export interface Result {
  ok: boolean;
  status: string;
  body: string;
}

const SQL_LOG_SIZE = 6;
const FLASH_MS = 1600;

/**
 * State and actions of the live demo: the table rows, the request being built, the last
 * response and the SQL log. The Playground component only renders what this returns.
 */
export function usePlayground() {
  const { t, lang } = useI18n();
  const [rows, setRows] = useState<Coffee[]>([]);
  const [method, setMethod] = useState<Method>('GET');
  const [pickedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<CoffeeInput>(() => randomMock());
  const [result, setResult] = useState<Result | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [flashId, setFlashId] = useState<number | null>(null);
  const [sqlLog, setSqlLog] = useState<SqlEntry[]>([]);
  const sqlId = useRef(0);

  const loadRows = useCallback(async () => {
    try {
      setRows(await playgroundApi.list());
    } catch {
      /* the response block shows network errors */
    }
  }, []);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  // Clear the row highlight after its animation
  useEffect(() => {
    if (flashId === null) return;
    const timer = setTimeout(() => setFlashId(null), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flashId]);

  // The selection only counts while its row is still in the table (it may have been deleted)
  const selected = rows.find((r) => r.id === pickedId) ?? null;
  const selectedId = selected?.id ?? null;
  const needsId = method === 'PUT' || method === 'DELETE';
  const hasBody = method === 'POST' || method === 'PUT';
  const path = playgroundApi.path(method === 'POST' ? null : selectedId);
  const canSend = !busy && (!needsId || selectedId !== null);

  /** The HTTP request as text, shown before it is sent. */
  const requestText = useMemo(() => {
    const target = needsId && selectedId === null ? `/api${playgroundApi.path()}/:id` : `/api${path}`;
    const head = `${method} ${target} HTTP/1.1\nHost: localhost:4000`;
    if (!hasBody) return head;
    return `${head}\nContent-Type: application/json\n\n${JSON.stringify(form, null, 2)}`;
  }, [method, needsId, selectedId, path, hasBody, form]);

  function logSql(res: PlaygroundResponse, requestMethod: string, requestPath: string) {
    const entry = { id: ++sqlId.current, method: requestMethod, path: `/api${requestPath}`, status: res.status, statements: res.sql };
    setSqlLog((log) => [entry, ...log].slice(0, SQL_LOG_SIZE));
  }

  const networkError = (): Result => ({ ok: false, status: t.stack.api.networkError, body: JSON.stringify(t.playground.networkError) });

  function chooseMethod(next: Method) {
    setMethod(next);
    setErrors({});
    if (next === 'PUT' && selected) setForm(toInput(selected));
    if (next === 'POST') setForm(randomMock());
  }

  function selectRow(row: Coffee) {
    setSelectedId(row.id);
    if (method === 'POST') setMethod('PUT');
    if (method === 'POST' || method === 'PUT') setForm(toInput(row));
    setErrors({});
  }

  function chooseTarget(value: string) {
    const row = rows.find((r) => r.id === Number(value));
    if (!row) return setSelectedId(null);
    setSelectedId(row.id);
    if (method === 'PUT') setForm(toInput(row));
  }

  function setField<K extends keyof CoffeeInput>(key: K, value: CoffeeInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const rollMock = () => setForm(randomMock(form.name));

  async function send() {
    if (!canSend) return;
    setBusy(true);
    setErrors({});
    try {
      const res = await playgroundApi.send(method, path, hasBody ? form : undefined);
      logSql(res, method, path);
      setResult({
        ok: res.ok,
        status: `${res.status} ${res.statusText} · ${res.ms} ms`,
        body: res.body === null ? t.stack.api.emptyBody : JSON.stringify(res.body, null, 2),
      });

      if (res.status === 400 && res.body?.error?.details) {
        const next: Record<string, string> = {};
        for (const d of res.body.error.details as { field: string; message: string }[]) {
          next[d.field] ??= translateApiMessage(d.message, lang);
        }
        setErrors(next);
      }
      if (res.ok && method !== 'GET') {
        await loadRows();
        if (method === 'POST') {
          setFlashId(res.body.data.id);
          setSelectedId(res.body.data.id);
          setForm(randomMock(form.name));
        }
        if (method === 'PUT') setFlashId(selectedId);
      }
      if (res.ok && method === 'GET' && selectedId !== null) setFlashId(selectedId);
    } catch {
      setResult(networkError());
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setResetting(true);
    try {
      const res = await playgroundApi.reset();
      logSql(res, 'POST', `${playgroundApi.path()}/reset`);
      setResult({
        ok: res.ok,
        status: `${res.status} ${res.statusText} · POST /api${playgroundApi.path()}/reset`,
        body: JSON.stringify(res.body, null, 2),
      });
      if (res.ok) setRows(res.body.data);
    } catch {
      setResult(networkError());
    } finally {
      setResetting(false);
    }
  }

  return {
    rows,
    method,
    selectedId,
    form,
    result,
    errors,
    busy,
    resetting,
    flashId,
    sqlLog,
    hasBody,
    canSend,
    requestText,
    chooseMethod,
    selectRow,
    chooseTarget,
    setField,
    rollMock,
    send,
    reset,
  };
}
