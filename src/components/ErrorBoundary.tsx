import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  children: ReactNode;
  fallback?: (reset: () => void) => ReactNode;
};

type State = {
  error: Error | null;
};

// Top-level safety net so a thrown render error doesn't take the whole app
// down to a blank screen. Pages and individual data hooks still handle
// their own expected error states (no clubs, fetch failure) — this only
// catches the unexpected.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Console only for now — wire up real error monitoring (Sentry, etc.)
    // when analytics lands per PROJECT_STATUS.
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    if (this.props.fallback) return this.props.fallback(this.reset);

    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-xl font-semibold">משהו השתבש</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          התרחשה שגיאה לא צפויה. נסו לרענן את הדף — אם זה ממשיך, רעננו
          ידנית או חזרו לעמוד הבית.
        </p>
        <Button variant="outline" onClick={this.reset}>
          נסיון נוסף
        </Button>
      </div>
    );
  }
}
