'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  where,
  getDocs,
  doc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import type { Issue, IssueStatus, IssuePriority, UserProfile } from '@/lib/types';
import { issueStatuses, issuePriorities } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { IssueStatusBadge } from './issue-status-badge';
import { IssuePriorityBadge } from './issue-priority-badge';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/button';
import Link from 'next/link';
import { PlusCircle, ArrowUpDown } from 'lucide-react';

interface IssueListProps {
  view: 'admin' | 'user';
}

export default function IssueList({ view }: IssueListProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<Record<string, UserProfile>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<IssuePriority | 'all'>('all');
  const [sortOption, setSortOption] = useState<string>('createdAt_desc');

  useEffect(() => {
    if (!user) return;

    // The base query is simple, sorting will be done client-side for responsiveness with real-time data
    const q = query(collection(db, 'issues'),
      view === 'user' ? where('createdBy', '==', user.uid) : undefined,
      orderBy('createdAt', 'desc')
    ).withConverter<Issue>({
      fromFirestore: (snapshot, options) => {
        const data = snapshot.data(options);
        return {
          id: snapshot.id,
          ...data,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        } as Issue;
      },
      toFirestore: (issue: Issue) => issue,
    });
    

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      setLoading(true);
      const issuesData: Issue[] = [];
      const userIds = new Set<string>();

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        issuesData.push(data);
        userIds.add(data.createdBy);
      });

      if (view === 'admin' && userIds.size > 0) {
        const usersData: Record<string, UserProfile> = { ...users };
        const usersToFetch = Array.from(userIds).filter(id => !users[id]);
        
        if (usersToFetch.length > 0) {
            const userDocs = await Promise.all(usersToFetch.map(id => getDocs(query(collection(db, 'users'), where('__name__', '==', id)))));
            userDocs.forEach((userSnapshot, index) => {
                if (!userSnapshot.empty) {
                    const userDoc = userSnapshot.docs[0];
                    usersData[usersToFetch[index]] = { uid: userDoc.id, ...userDoc.data() } as UserProfile;
                }
            });
            setUsers(usersData);
        }
      }
      
      setIssues(issuesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching issues:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, view]);

  const filteredIssues = useMemo(() => {
    const priorityValues: Record<IssuePriority, number> = { High: 3, Medium: 2, Low: 1 };
    
    return issues
      .filter((issue) => {
        const matchesSearch =
          issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          issue.location.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || issue.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        const [key, direction] = sortOption.split('_');
        
        let compare = 0;
        if (key === 'priority') {
            const valA = priorityValues[a.priority];
            const valB = priorityValues[b.priority];
            compare = valA - valB;
        } else if (key === 'createdAt' || key === 'updatedAt') {
            const valA = a[key as 'createdAt' | 'updatedAt'].toMillis();
            const valB = b[key as 'createdAt' | 'updatedAt'].toMillis();
            compare = valA - valB;
        }

        return direction === 'asc' ? compare : -compare;
      });
  }, [issues, searchTerm, statusFilter, priorityFilter, sortOption]);

  const handleRowClick = (id: string) => {
    router.push(`/issues/${id}`);
  };

  const renderEmptyState = () => (
    <TableRow>
      <TableCell colSpan={view === 'admin' ? 6 : 5}>
        <div className="text-center py-16">
            <h3 className="text-xl font-semibold">No issues found</h3>
            <p className="text-muted-foreground mt-2">
                {view === 'user' ? "You haven't submitted any issues yet." : "There are no issues matching your filters."}
            </p>
            {view === 'user' && (
                <Button asChild className="mt-4">
                    <Link href="/submit"><PlusCircle className="mr-2 h-4 w-4"/>Submit Your First Issue</Link>
                </Button>
            )}
        </div>
      </TableCell>
    </TableRow>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>{view === 'admin' ? 'All Issues' : 'My Reported Issues'}</CardTitle>
        <div className="mt-4 flex flex-col md:flex-row gap-2">
          <Input
            placeholder="Search by title or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <div className="flex flex-col sm:flex-row gap-2 flex-grow">
            <Select onValueChange={(value) => setStatusFilter(value as any)} defaultValue="all">
              <SelectTrigger className='w-full sm:w-[180px]'>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {issueStatuses.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select onValueChange={(value) => setPriorityFilter(value as any)} defaultValue="all">
              <SelectTrigger className='w-full sm:w-[180px]'>
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                {issuePriorities.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select onValueChange={setSortOption} defaultValue={sortOption}>
              <SelectTrigger className='w-full sm:w-[200px]'>
                 <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt_desc">Newest</SelectItem>
                <SelectItem value="createdAt_asc">Oldest</SelectItem>
                <SelectItem value="updatedAt_desc">Recently Updated</SelectItem>
                <SelectItem value="priority_desc">Priority: High-Low</SelectItem>
                <SelectItem value="priority_asc">Priority: Low-High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Category</TableHead>
              {view === 'admin' && <TableHead>Reporter</TableHead>}
              <TableHead className="text-right">Last Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  {view === 'admin' && <TableCell><Skeleton className="h-4 w-32" /></TableCell>}
                  <TableCell className="text-right"><Skeleton className="h-4 w-24 float-right" /></TableCell>
                </TableRow>
              ))
            ) : filteredIssues.length > 0 ? (
              filteredIssues.map((issue) => (
                <TableRow key={issue.id} onClick={() => handleRowClick(issue.id)} className="cursor-pointer">
                  <TableCell className="font-medium">{issue.title}</TableCell>
                  <TableCell><IssueStatusBadge status={issue.status} /></TableCell>
                  <TableCell><IssuePriorityBadge priority={issue.priority} /></TableCell>
                  <TableCell>{issue.category}</TableCell>
                   {view === 'admin' && <TableCell>{users[issue.createdBy]?.email || '...'}</TableCell>}
                  <TableCell className="text-right text-xs text-muted-foreground">
                    {formatDistanceToNow(issue.updatedAt.toDate(), { addSuffix: true })}
                  </TableCell>
                </TableRow>
              ))
            ) : renderEmptyState()}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
