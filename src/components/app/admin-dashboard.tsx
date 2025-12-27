'use client';

import { useEffect, useState, useMemo } from 'react';
import { collection, query, onSnapshot, orderBy, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IssuePriorityBadge } from './issue-priority-badge';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import IssueList from './issue-list';


const COLORS = {
  'In Progress': 'hsl(var(--chart-1))',
  'Reported': 'hsl(var(--chart-2))',
  'Resolved': 'hsl(var(--chart-3))',
  'Closed': 'hsl(var(--chart-4))'
};

export default function AdminDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const issuesData: Issue[] = [];
      querySnapshot.forEach((doc) => {
        issuesData.push({ id: doc.id, ...doc.data() } as Issue);
      });
      setIssues(issuesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching issues for dashboard:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const issuesByCategory = useMemo(() => {
    const counts = issues.reduce((acc, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1;
      return acc;
    }, {} as Record<IssueCategory, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, total: value }));
  }, [issues]);

  const issuesByStatus = useMemo(() => {
    const counts = issues.reduce((acc, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {} as Record<IssueStatus, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value, fill: COLORS[name as IssueStatus] }));
  }, [issues]);

  const highPriorityIssues = useMemo(() => {
    return issues
      .filter(issue => issue.priority === 'High' && issue.status !== 'Resolved' && issue.status !== 'Closed')
      .slice(0, 5);
  }, [issues]);
  
  const totalIssues = issues.length;
  const resolvedIssues = issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length;

  if (loading) {
    return (
        <div className="space-y-6">
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
             </div>
             <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-80" />
                <Skeleton className="h-80" />
             </div>
             <Skeleton className="h-96" />
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIssues}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resolvedIssues}</div>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIssues > 0 ? `${((resolvedIssues / totalIssues) * 100).toFixed(0)}%` : 'N/A'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIssues-resolvedIssues}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Issues by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px] w-full">
              <ResponsiveContainer>
                <BarChart data={issuesByCategory}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis />
                  <Tooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Issues by Status</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ChartContainer config={{}} className="h-[300px] w-full">
                <ResponsiveContainer>
                    <PieChart>
                        <Tooltip cursor={false} content={<ChartTooltipContent />} />
                        <Pie data={issuesByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label >
                            {issuesByStatus.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

       <Card>
          <CardHeader>
            <CardTitle>High-Priority Unresolved Issues</CardTitle>
            <CardDescription>Top 5 urgent issues that need attention.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Reported</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {highPriorityIssues.length > 0 ? highPriorityIssues.map(issue => (
                        <TableRow key={issue.id} onClick={() => router.push(`/issues/${issue.id}`)} className="cursor-pointer">
                            <TableCell className="font-medium">{issue.title}</TableCell>
                            <TableCell><IssuePriorityBadge priority={issue.priority}/></TableCell>
                            <TableCell>{issue.status}</TableCell>
                            <TableCell className="text-right text-xs text-muted-foreground">{formatDistanceToNow(issue.createdAt.toDate(), {addSuffix: true})}</TableCell>
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center h-24">No high-priority issues. Great job!</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </CardContent>
        </Card>

        <IssueList view="admin" />
    </div>
  );
}
