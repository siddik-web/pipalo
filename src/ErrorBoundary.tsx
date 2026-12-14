import { Component, ReactNode } from 'react';
import { TOOL_ART } from './ui/pics';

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
        <svg className="hero-art" viewBox="0 0 120 120" width="96" height="96" aria-hidden="true" focusable="false"><TOOL_ART.MonkeyHide /></svg>
        <h2>Oops! Something went wrong.</h2>
        <button className="pill on" onClick={() => location.reload()}>Try again</button>
      </div>
    );
  }
}
