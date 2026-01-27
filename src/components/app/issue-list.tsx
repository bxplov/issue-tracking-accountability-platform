"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/use-auth";
import type { Issue } from "@/lib/types";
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
import { IssueStatusBadge } from "./issue-status-badge";
import { useRouter } from "next/navigation";

export default function IssueList({ view }: { view: "user" | "admin" }) {
  const { user } = useAuth();
  const router = useRouter();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    let q;

    if (view === "admin") {
      // ✅ Admin: fetch ALL issues
      q = collection(db, "issues");
    } else {
      // ✅ User: fetch ONLY own issues
      q = query(collection(db, "issues"), where("createdBy", "==", user.uid));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Issue[];

        setIssues(data);
        setLoading(false);
      },
      (error) => {
        console.error("IssueList error:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user, view]);

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-6">
        No issues found.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Priority</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {issues.map((issue) => (
          <TableRow
            key={issue.id}
            className="cursor-pointer"
            onClick={() => router.push(`/issues/${issue.id}`)}
          >
            <TableCell className="font-medium">{issue.title}</TableCell>
            <TableCell>
              <IssueStatusBadge status={issue.status} />
            </TableCell>
            <TableCell>
              <IssuePriorityBadge priority={issue.priority} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
