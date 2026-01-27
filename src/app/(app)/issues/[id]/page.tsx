"use client";

import { useEffect, useState, useTransition } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/use-auth";
import type { Issue } from "@/lib/types";
import { issueStatuses, issuePriorities } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { notFound } from "next/navigation";
import { IssueStatusBadge } from "@/components/app/issue-status-badge";
import { IssuePriorityBadge } from "@/components/app/issue-priority-badge";
import { format } from "date-fns";
import { Calendar, MapPin, User, Tag } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateIssueStatus, updateIssuePriority } from "@/lib/updateIssue";
import { useToast } from "@/hooks/use-toast";
import AIPrioritySuggestion from "@/components/app/ai-priority-suggestion";

export default function IssueDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStatusPending, startStatusTransition] = useTransition();
  const [isPriorityPending, startPriorityTransition] = useTransition();

  useEffect(() => {
    const ref = doc(db, "issues", params.id);

    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          notFound();
          return;
        }
        setIssue({ id: snap.id, ...snap.data() } as Issue);
        setLoading(false);
      },
      () => setLoading(false),
    );

    return () => unsubscribe();
  }, [params.id]);

  const handleStatusUpdate = (status: (typeof issueStatuses)[number]) => {
    startStatusTransition(async () => {
      try {
        await updateIssueStatus(params.id, status);
        toast({ title: "Success", description: "Status updated" });
      } catch {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update status",
        });
      }
    });
  };

  const handlePriorityUpdate = (priority: (typeof issuePriorities)[number]) => {
    startPriorityTransition(async () => {
      try {
        await updateIssuePriority(params.id, priority);
        toast({ title: "Success", description: "Priority updated" });
      } catch {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update priority",
        });
      }
    });
  };

  if (loading) return <IssueDetailSkeleton />;
  if (!issue) return null;

  const isAdmin = userProfile?.role === "admin";

  return (
    <div className="container mx-auto py-8">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">{issue.title}</CardTitle>
              <div className="flex gap-2 mt-2">
                <IssueStatusBadge status={issue.status} />
                <IssuePriorityBadge priority={issue.priority} />
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{issue.description}</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <DetailItem icon={Tag} label="Category" value={issue.category} />
              <DetailItem
                icon={MapPin}
                label="Location"
                value={issue.location}
              />
              <Separator />
              <DetailItem
                icon={Calendar}
                label="Reported On"
                value={
                  issue.createdAt?.toDate
                    ? format(issue.createdAt.toDate(), "PPP")
                    : "Unknown"
                }
              />
              <DetailItem
                icon={Calendar}
                label="Last Updated"
                value={
                  issue.updatedAt?.toDate
                    ? format(issue.updatedAt.toDate(), "PPP p")
                    : "Unknown"
                }
              />
              <Separator />
              <DetailItem
                icon={User}
                label="Reporter"
                value={issue.creatorEmail || issue.createdBy}
              />
            </CardContent>
          </Card>

          {isAdmin && (
            <Card>
              <CardHeader>
                <CardTitle>Admin Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Update Status</label>
                  <Select
                    onValueChange={handleStatusUpdate}
                    defaultValue={issue.status}
                  >
                    <SelectTrigger disabled={isStatusPending}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {issueStatuses.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Update Priority</label>
                  <Select
                    onValueChange={handlePriorityUpdate}
                    defaultValue={issue.priority}
                  >
                    <SelectTrigger disabled={isPriorityPending}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {issuePriorities.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <AIPrioritySuggestion issue={issue} />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center">
      <Icon className="h-4 w-4 mr-3 text-muted-foreground" />
      <span className="text-muted-foreground mr-2">{label}:</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function IssueDetailSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
