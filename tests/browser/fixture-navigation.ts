import {
  fixtureClasses,
  fixtureDirectory,
  fixtureSessions,
} from "./fixture-data";

export function invalidateResources() {
  window.dispatchEvent(new Event("fixture-refresh"));
}

export function useResource<T>(key: string, loader: () => Promise<T>) {
  void loader;
  if (key.startsWith("dashboard:")) {
    return {
      data: { classes: fixtureClasses, sessions: fixtureSessions } as T,
      error: undefined,
      retry: invalidateResources,
    };
  }
  if (key.startsWith("classes-list:")) return { data: fixtureClasses as T, error: undefined, retry: invalidateResources };
  if (key === "students-directory") {
    return {
      data: fixtureDirectory as T,
      error: undefined,
      retry: invalidateResources,
    };
  }
  if (key.startsWith("calendar:")) {
    const sessions = fixtureSessions.map((session) => ({
      id: session.id,
      date: session.date,
      term: session.term,
      class_id: session.class_id,
      classes: {
        name: fixtureClasses.find((schoolClass) => schoolClass.id === session.class_id)?.name,
      },
    }));
    return { data: sessions as T, error: undefined, retry: invalidateResources };
  }
  return { data: [] as T, error: undefined, retry: invalidateResources };
}
