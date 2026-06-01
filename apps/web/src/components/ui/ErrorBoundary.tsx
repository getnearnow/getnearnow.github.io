import { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props { children: ReactNode }
interface State { hasError: boolean; error?: Error }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    console.error('[ErrorBoundary]', error, info);
    // Optionally forward to Sentry: window.Sentry?.captureException(error);
  }

  reset = () => { this.setState({ hasError: false, error: undefined }); };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-amber-400" />
        </div>
        <h1 className="text-base font-semibold mb-1">Something broke.</h1>
        <p className="text-xs text-zinc-500 max-w-xs mb-4">
          {this.state.error?.message ?? 'Unknown error'}
        </p>
        <button onClick={() => { this.reset(); window.location.reload(); }} className="btn-primary">
          <RefreshCw className="w-4 h-4" /> Reload
        </button>
      </div>
    );
  }
}
