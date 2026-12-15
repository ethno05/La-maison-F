import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F0E6] text-[#18382C] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full border border-[#D8C2A3] bg-white p-8 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#6E2E32] mb-3">
              F TRAITEUR MAROCAIN
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#18382C] mb-3">
              Service momentanément interrompu
            </h1>
            <p className="text-sm text-[#536B5B] leading-relaxed mb-6">
              Nous rencontrons une difficulté technique lors du chargement de cette page. Vous
              pouvez actualiser pour reprendre votre navigation.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#18382C] text-[#F6F0E6] text-sm font-medium hover:bg-[#6E2E32] transition-colors cursor-pointer"
            >
              Actualiser la page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
