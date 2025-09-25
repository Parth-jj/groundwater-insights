import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card } from './ui/card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <Card className="p-4 m-4 border-red-200 bg-red-50">
          <h3 className="text-red-700 mb-2">Something went wrong</h3>
          <p className="text-red-600 text-sm">
            Please refresh the page or try again later.
          </p>
        </Card>
      );
    }

    return this.props.children;
  }
}