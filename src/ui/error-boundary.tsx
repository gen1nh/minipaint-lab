import { Component, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  onHome: () => void;
};

type State = {
  hasError: boolean;
};

export class StudioErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="tool-surface tool-page" role="alert">
        <h1>Não foi possível carregar esta ferramenta</h1>
        <p>
          Ocorreu uma falha inesperada ao abrir esta área. Suas receitas e
          rascunhos salvos no navegador continuam preservados.
        </p>
        <div className="studio-hero-actions">
          <button
            type="button"
            className="tool-primary"
            onClick={() => this.setState({ hasError: false })}
          >
            Tentar novamente
          </button>
          <button
            type="button"
            className="tool-secondary"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onHome();
            }}
          >
            Voltar ao início
          </button>
        </div>
      </section>
    );
  }
}
