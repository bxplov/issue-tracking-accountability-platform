import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { IssueStatus } from '@/lib/types';
import {
  CircleDotDashed,
  Loader,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const statusConfig: Record<
  IssueStatus,
  { label: string; color: string; icon: React.ElementType }
> = {
  Reported: {
    label: 'Reported',
    color: 'bg-yellow-500 hover:bg-yellow-500/90',
    icon: CircleDotDashed,
  },
  'In Progress': {
    label: 'In Progress',
    color: 'bg-blue-500 hover:bg-blue-500/90',
    icon: Loader,
  },
  Resolved: {
    label: 'Resolved',
    color: 'bg-green-600 hover:bg-green-600/90',
    icon: CheckCircle,
  },
  Closed: {
    label: 'Closed',
    color: 'bg-gray-500 hover:bg-gray-500/90',
    icon: XCircle,
  },
};

interface IssueStatusBadgeProps {
  status: IssueStatus;
}

export function IssueStatusBadge({ status }: IssueStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      className={cn(
        'border-transparent text-primary-foreground text-xs',
        config.color
      )}
    >
      <Icon className={cn('mr-1 h-3 w-3', status === 'In Progress' && 'animate-spin')} />
      {config.label}
    </Badge>
  );
}
