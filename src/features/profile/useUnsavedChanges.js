import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Guards against losing unsaved edits. While `dirty`:
 *  - warns on tab close / reload (native beforeunload — the one case a custom
 *    modal can't cover),
 *  - intercepts in-app link navigation (sidebar/top-nav <a href="/…">) and
 *    surfaces `pending` so the page can show a custom confirmation modal
 *    instead of a native confirm().
 *
 * Returns { pending, confirm, cancel }. Render the modal when `pending` is set.
 */
export function useUnsavedChanges(dirty) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(null);

  useEffect(() => {
    if (!dirty) return undefined;

    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    const onClickCapture = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const anchor = e.target.closest?.('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/') || anchor.target === '_blank') return;
      if (href === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      setPending(href);
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClickCapture, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClickCapture, true);
    };
  }, [dirty]);

  const confirm = useCallback(() => {
    const to = pending;
    setPending(null);
    if (to) navigate(to);
  }, [pending, navigate]);

  const cancel = useCallback(() => setPending(null), []);

  return { pending, confirm, cancel };
}
