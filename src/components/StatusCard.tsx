import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { CheckCircle, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';

interface StatusCardProps {
  title: string;
  status: 'success' | 'warning' | 'error' | 'loading';
  message: string;
  onRetry?: () => void;
}

export function StatusCard({ title, status, message, onRetry }: StatusCardProps) {
  const getIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'loading':
        return <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'loading':
        return 'border-blue-200 bg-blue-50';
    }
  };

  return (
    <Card className={`p-4 ${getStatusColor()}`}>
      <div className="flex items-start space-x-3">
        {getIcon()}
        <div className="flex-1">
          <h4 className="font-medium mb-1">{title}</h4>
          <p className="text-sm text-gray-600">{message}</p>
          {onRetry && status === 'error' && (
            <Button
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={onRetry}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Retry
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}