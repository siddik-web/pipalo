import { Component, ReactNode } from 'react';

interface State { failed: boolean }

/** Keeps a bug in one activity from leaving a child staring at a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(err: unknown) { console.error('Pipalo crashed', err); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="lock" role="alert">
        <div style={{ fontSize: '4rem' }}>🙈</div>
        <h2>Oops! Something went wrong.</h2>
        <button className="pill on" onClick={() => location.reload()}>Try again</button>
      </div>
    );
  }
}
