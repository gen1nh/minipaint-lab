type StudioHistoryState = {
  toolReturn?: string;
  returnFocus?: string;
  academyFocusId?: string;
  academyReturn?: { label: string };
};

export function readStudioPath() {
  return location.hash.slice(1) || location.pathname.slice(1);
}

export function readStudioHistory(): StudioHistoryState {
  return history.state ?? {};
}

export function navigateStudio(
  url: string | URL,
  state: StudioHistoryState | null = null,
  replace = false,
) {
  if (replace) history.replaceState(state, '', url);
  else history.pushState(state, '', url);
  window.dispatchEvent(new Event('studio-navigate'));
}

export function updateStudioHistory(patch: StudioHistoryState) {
  history.replaceState({ ...readStudioHistory(), ...patch }, '');
}

export function onStudioBack(restore: () => void) {
  window.addEventListener('popstate', restore);
  return () => window.removeEventListener('popstate', restore);
}
