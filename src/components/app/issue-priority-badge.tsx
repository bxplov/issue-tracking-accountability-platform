import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { IssuePriority } from '@/lib/types';
import { ChevronDown, ChevronUp, ChevronsUp } from 'lucide-react';

const priorityConfig: Record<
  IssuePriority,
  { label: string; color: string; icon: React.ElementType }
> = {
  Low: {
    label: 'Low',
    color: 'border-blue-400 text-blue-800 dark:text-blue-300 dark:border-blue-600',
    icon: ChevronDown,
  },
  Medium: {
    label: 'Medium',
    color: 'border-yellow-500 text-yellow-800 dark:text-yellow-300 dark:border-yellow-600',
    icon: ChevronUp,
  },
  High: {
    label: 'High',
    color: 'border-red-500 text-red-800 dark:text-red-300 dark:border-red-600',
    icon: ChevronsUp,
  },
};

interface IssuePriorityBadgeProps {
  priority: IssuePriority;
}

export function IssuePriorityBadge({ priority }: IssuePriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn('text-xs font-normal bg-card', config.color)}>
      <Icon className="mr-1 h-3 w-3" />
      {config.label}
    </Badge>
  );
}
