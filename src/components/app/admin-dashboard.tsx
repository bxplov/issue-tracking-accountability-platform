"use client";

import { useEffect, useState, useMemo } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Issue, IssueCategory, IssueStatus } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IssuePriorityBadge } from "./issue-priority-badge";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import IssueList from "./issue-list";

const COLORS = {
  "In Progress": "hsl(var(--chart-1))",
  Reported: "hsl(var(--chart-2))",
  Resolved: "hsl(var(--chart-3))",
  Closed: "hsl(var(--chart-4))",
};

export default function AdminDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "issues"),
      (snapshot) => {
        const data: Issue[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Issue[];

        setIssues(data);
        setLoading(false);
      },
      (error) => {
        console.error("Admin dashboard error:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const issuesByCategory = useMemo(() => {
    const counts = issues.reduce(
      (acc, issue) => {
        acc[issue.category] = (acc[issue.category] || 0) + 1;
        return acc;
      },
      {} as Record<IssueCategory, number>,
    );
    return Object.entries(counts).map(([name, total]) => ({ name, total }));
  }, [issues]);

  const issuesByStatus = useMemo(() => {
    const counts = issues.reduce(
      (acc, issue) => {
        acc[issue.status] = (acc[issue.status] || 0) + 1;
        return acc;
      },
      {} as Record<IssueStatus, number>,
    );
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      fill: COLORS[name as IssueStatus],
    }));
  }, [issues]);

  const highPriorityIssues = useMemo(() => {
    return issues
      .filter(
        (i) =>
          i.priority === "High" &&
          i.status !== "Resolved" &&
          i.status !== "Closed",
      )
      .slice(0, 5);
  }, [issues]);

  const totalIssues = issues.length;
  const resolvedIssues = issues.filter(
    (i) => i.status === "Resolved" || i.status === "Closed",
  ).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28" />
        <Skeleton className="h-80" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Issues</CardTitle>
          </CardHeader>
          <CardContent>{totalIssues}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Resolved</CardTitle>
          </CardHeader>
          <CardContent>{resolvedIssues}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending</CardTitle>
          </CardHeader>
          <CardContent>{totalIssues - resolvedIssues}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Resolution Rate</CardTitle>
          </CardHeader>
          <CardContent>
            {totalIssues
              ? `${((resolvedIssues / totalIssues) * 100).toFixed(0)}%`
              : "N/A"}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Issues by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px]">
              <ResponsiveContainer>
                <BarChart data={issuesByCategory}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="total" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Issues by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px]">
              <ResponsiveContainer>
                <PieChart>
                  <Tooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={issuesByStatus}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                  >
                    {issuesByStatus.map((e, i) => (
                      <Cell key={i} fill={e.fill} />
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
          <CardTitle>High Priority Issues</CardTitle>
          <CardDescription>Top unresolved urgent issues</CardDescription>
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
              {highPriorityIssues.length ? (
                highPriorityIssues.map((issue) => (
                  <TableRow
                    key={issue.id}
                    onClick={() => router.push(`/issues/${issue.id}`)}
                    className="cursor-pointer"
                  >
                    <TableCell>{issue.title}</TableCell>
                    <TableCell>
                      <IssuePriorityBadge priority={issue.priority} />
                    </TableCell>
                    <TableCell>{issue.status}</TableCell>
                    <TableCell className="text-right text-xs">
                      {issue.createdAt?.toDate
                        ? formatDistanceToNow(issue.createdAt.toDate(), {
                            addSuffix: true,
                          })
                        : "Unknown"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No issues found
                  </TableCell>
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
