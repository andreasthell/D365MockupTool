import { Component, type ReactNode } from 'react';
import { useT } from './i18n';
import { download, stamp } from './export';
import { clearAutosave, rescueData, rescueSave } from './model/storage';

/** Felsida i stället för en vit skärm. Det som senast fungerade går att spara eller ladda om. */
function ErrorPage() {
  const t = useT().errorPage;
  const data = rescueData();
  return (
    <main className="error-page" role="alert" data-testid="error-page">
      <h1>{t.title}</h1>
      <p>{data ? t.text : t.textEmpty}</p>
      <div className="btn-row">
        <button type="button" className="primary" data-testid="error-reload" onClick={() => location.reload()}>
          {t.reload}
        </button>
        {data && (
          <button
            type="button"
            data-testid="error-save"
            onClick={() => download(new Blob([data], { type: 'application/json' }), `mockup_${stamp()}.d365mock.json`)}
          >
            {t.save}
          </button>
        )}
        <button
          type="button"
          data-testid="error-restart"
          onClick={() => {
            if (data && !confirm(t.restartConfirm)) return;
            clearAutosave();
            location.reload();
          }}
        >
          {t.restart}
        </button>
      </div>
      {data && <p className="muted">{t.hint}</p>}
    </main>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    // Den fördröjda autosparningen hann kanske inte köras – spara det som senast fungerade
    rescueSave();
  }

  render() {
    return this.state.failed ? <ErrorPage /> : this.props.children;
  }
}
