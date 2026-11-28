import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; path?: string };
        if (parsed.error) {
          friendly = `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
        }
      } catch {
        // plain error message
      }

      return (
        <div className="min-h-screen bg-[#F7F8FA] text-[#09182D] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#D9DEE8] rounded-lg p-8">
            <p className="text-xs uppercase tracking-widest text-[#C47D00] font-semibold mb-2">
              NEEMA LIGHT MEDIA
            </p>
            <h1 className="text-2xl font-serif font-semibold text-[#09182D] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#475569] mb-6 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#09182D] text-white text-sm font-medium rounded-md hover:bg-[#102645] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
