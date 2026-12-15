import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError, setAuthToken, type Program, type ProgramInput } from './api';
import { fallbackPrograms } from './fallbackPrograms';

const TOKEN_KEY = 'prisma.token';

/** What the CRUD console should show when it opens. */
export type ConsoleTarget =
  | { tab: 'programs'; view: 'list' }
  | { tab: 'programs'; view: 'new' }
  | { tab: 'programs'; view: 'edit'; program: Program }
  | { tab: 'inquiries' };

interface StudioState {
  // auth
  isAdmin: boolean;
  adminEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: (reason?: string) => void;
  sessionNotice: string | null;
  /** 'on' when the backend hands out a session for presenting, so the login screen is skipped. */
  presentation: 'checking' | 'on' | 'off';
  // programs
  programs: Program[];
  programsSource: 'loading' | 'api' | 'fallback';
  saveProgram: (input: ProgramInput, id?: number) => Promise<Program>;
  deleteProgram: (id: number) => Promise<void>;
  // console
  consoleTarget: ConsoleTarget | null;
  openConsole: (target?: ConsoleTarget) => void;
  closeConsole: () => void;
  /** Runs an admin request and logs out if the token was rejected. */
  guard: <T>(run: () => Promise<T>) => Promise<T>;
}

const StudioContext = createContext<StudioState | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [programs, setPrograms] = useState<Program[]>(fallbackPrograms);
  const [programsSource, setProgramsSource] = useState<StudioState['programsSource']>('loading');
  const [consoleTarget, setConsoleTarget] = useState<ConsoleTarget | null>(null);
  const [presentation, setPresentation] = useState<StudioState['presentation']>('checking');

  setAuthToken(token);

  const logout = useCallback((reason?: string) => {
    sessionStorage.removeItem(TOKEN_KEY);
    setAuthToken(null);
    setToken(null);
    setAdminEmail(null);
    setSessionNotice(reason ?? null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { token: newToken } = await api.login(email, password);
    sessionStorage.setItem(TOKEN_KEY, newToken);
    setAuthToken(newToken);
    setToken(newToken);
    setAdminEmail(email.toLowerCase());
    setSessionNotice(null);
  }, []);

  const guard = useCallback(
    async <T,>(run: () => Promise<T>) => {
      try {
        return await run();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) logout('expired');
        throw err;
      }
    },
    [logout],
  );

  // Presentation mode: get an admin session without the login form (again after it expires)
  useEffect(() => {
    if (presentation === 'off' || (presentation === 'on' && token)) return;
    let cancelled = false;
    api
      .presentation()
      .then((session) => {
        if (cancelled) return;
        if (!session.enabled) return setPresentation('off');
        sessionStorage.setItem(TOKEN_KEY, session.token);
        setAuthToken(session.token);
        setToken(session.token);
        setAdminEmail(session.email);
        setSessionNotice(null);
        setPresentation('on');
      })
      .catch(() => !cancelled && setPresentation('off'));
    return () => {
      cancelled = true;
    };
  }, [presentation, token]);

  // A token kept from earlier in this tab: check it is still valid
  useEffect(() => {
    if (!token || adminEmail) return;
    api
      .me()
      .then((me) => setAdminEmail(me.sub))
      .catch(() => logout());
  }, [token, adminEmail, logout]);

  // Public list of programs, shown in the studio console
  useEffect(() => {
    const controller = new AbortController();
    api
      .listPrograms(controller.signal)
      .then((data) => {
        setPrograms(data);
        setProgramsSource('api');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('Could not load programs from the API, using fallback data.', err);
        setProgramsSource('fallback');
      });
    return () => controller.abort();
  }, []);

  const saveProgram = useCallback(
    async (input: ProgramInput, id?: number) => {
      const saved = await guard(() => (id ? api.updateProgram(id, input) : api.createProgram(input)));
      setPrograms((list) =>
        (id ? list.map((p) => (p.id === id ? saved : p)) : [...list, saved]).sort((a, b) =>
          a.number.localeCompare(b.number),
        ),
      );
      return saved;
    },
    [guard],
  );

  const deleteProgram = useCallback(
    async (id: number) => {
      await guard(() => api.deleteProgram(id));
      setPrograms((list) => list.filter((p) => p.id !== id));
    },
    [guard],
  );

  const openConsole = useCallback((target?: ConsoleTarget) => {
    setConsoleTarget(target ?? { tab: 'programs', view: 'list' });
  }, []);
  const closeConsole = useCallback(() => setConsoleTarget(null), []);

  const value = useMemo<StudioState>(
    () => ({
      isAdmin: !!token,
      adminEmail,
      login,
      logout,
      sessionNotice,
      presentation,
      programs,
      programsSource,
      saveProgram,
      deleteProgram,
      consoleTarget,
      openConsole,
      closeConsole,
      guard,
    }),
    [token, adminEmail, login, logout, sessionNotice, presentation, programs, programsSource, saveProgram, deleteProgram, consoleTarget, openConsole, closeConsole, guard],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside <StudioProvider>');
  return ctx;
}
