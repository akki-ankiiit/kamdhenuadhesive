import { Component, type ReactNode, Suspense } from "react";

// A missing roadside prop or house must not take down the vehicle and road.
export default class OptionalAsset extends Component<{
  children: ReactNode;
  onFailure?: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.warn("Skipping unavailable roadside model:", error);
    this.props.onFailure?.();
  }
  render() {
    return this.state.failed ? null : (
      <Suspense fallback={null}>{this.props.children}</Suspense>
    );
  }
}
