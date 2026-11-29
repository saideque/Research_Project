// Test harness: renders exactly one generated component, chosen by ?id=<file name>.
// It never modifies the generated code. It only reports whether the component mounted.
import React from 'react';
import { createRoot } from 'react-dom/client';

declare global {
  interface Window {
    __status?: 'ok' | 'empty' | 'error';
    __error?: string;
    __exportNote?: string;
    __runtimeErrors: string[];
  }
}

window.__runtimeErrors = [];
window.addEventListener('error', (e) => {
  window.__runtimeErrors.push(String(e.message));
  if (!window.__status) {
    window.__status = 'error';
    window.__error = 'runtime: ' + e.message;
  }
});
window.addEventListener('unhandledrejection', (e) => {
  window.__runtimeErrors.push('unhandledrejection: ' + String(e.reason));
});

class Boundary extends React.Component<{ children: React.ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { err: String(e) };
  }
  componentDidCatch(e: unknown) {
    window.__status = 'error';
    window.__error = 'render: ' + String(e);
  }
  render() {
    return this.state.err ? null : this.props.children;
  }
}

// data/code = generated components (the study); validation = hand-written reference components
// used only to check that the audit detects known good and known bad patterns.
const modules = { ...import.meta.glob('../../data/code/*.tsx'), ...import.meta.glob('../../validation/*.tsx') };
const id = new URLSearchParams(location.search).get('id');
const key = Object.keys(modules).find((k) => k.endsWith('/' + id + '.tsx'));
const rootEl = document.getElementById('root')!;

if (!key) {
  window.__status = 'error';
  window.__error = 'component file not found: ' + id;
} else {
  modules[key]()
    .then((mod: any) => {
      let C = mod.default;
      if (!C) {
        // Fallback: a single named function export (logged, the code itself is untouched).
        const named = Object.entries(mod).filter(([, v]) => typeof v === 'function');
        if (named.length === 1) {
          C = named[0][1];
          window.__exportNote = 'used named export ' + named[0][0];
        }
      }
      if (!C) throw new Error('no default export');
      createRoot(rootEl).render(
        <Boundary>
          <C />
        </Boundary>,
      );
      setTimeout(() => {
        if (!window.__status) {
          const hasContent = rootEl.innerText.trim().length > 0 || rootEl.querySelector('*') !== null;
          window.__status = hasContent ? 'ok' : 'empty';
        }
      }, 400);
    })
    .catch((e) => {
      window.__status = 'error';
      window.__error = 'load: ' + String(e?.message ?? e);
    });
}
