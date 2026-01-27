'use client';

import { useEffect, useState, useTransition } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import type { Issue } from '@/lib/types';
import { issueStatuses, issuePriorities } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { notFound } from 'next/navigation';
import { IssueStatusBadge } from '@/components/app/issue-status-badge';
import { IssuePriorityBadge } from '@/components/app/issue-priority-badge';
import { format } from 'date-fns';
import { Calendar, MapPin, User, Tag, ArrowRight } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { updateIssueStatus, updateIssuePriority } from "@/lib/updateIssue";
import { useToast } from '@/hooks/use-toast';
import AIPrioritySuggestion from '@/components/app/ai-priority-suggestion';

export default function IssueDetailPage({ params }: { params: { id: string } }) {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStatusPending, startStatusTransition] = useTransition();
  const [isPriorityPending, startPriorityTransition] = useTransition();

  useEffect(() => {
    const docRef = doc(db, 'issues', params.id);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setIssue({ id: docSnap.id, ...docSnap.data() } as Issue);
      } else {
        notFound();
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching issue:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [params.id]);

 const handleStatusUpdate = (newStatus: (typeof issueStatuses)[number]) => {
   startStatusTransition(async () => {
     try {
       await updateIssueStatus(params.id, newStatus);
       toast({ title: "Success", description: "Status updated" });
     } catch (error) {
       console.error(error);
       toast({
         variant: "destructive",
         title: "Error",
         description: "Failed to update status",
       });
     }
   });
 };

  const handlePriorityUpdate = (
    newPriority: (typeof issuePriorities)[number],
  ) => {
    startPriorityTransition(async () => {
      try {
        await updateIssuePriority(params.id, newPriority);
        toast({ title: "Success", description: "Priority updated" });
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update priority",
        });
      }
    });
  };

  if (loading) {
    return <IssueDetailSkeleton />;
  }

  if (!issue) {
    return null; // notFound() would have been called
  }

  const isAdmin = userProfile?.role === 'admin';

  return (
    <div className="container mx-auto py-8">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-3xl mb-2">{issue.title}</CardTitle>
                    <div className="flex gap-2">
                      <IssueStatusBadge status={issue.status} />
                      <IssuePriorityBadge priority={issue.priority} />
                    </div>
                  </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/80 whitespace-pre-wrap">{issue.description}</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
                <DetailItem icon={Tag} label="Category" value={issue.category} />
                <DetailItem icon={MapPin} label="Location" value={issue.location} />
                <Separator />
                <DetailItem icon={Calendar} label="Reported On" value={format(issue.createdAt.toDate(), 'PPP')} />
                <DetailItem icon={Calendar} label="Last Updated" value={format(issue.updatedAt.toDate(), 'PPP p')} />
                <Separator />
                <DetailItem icon={User} label="Reporter" value={issue.creatorEmail || issue.createdBy} />
            </CardContent>
          </Card>

          {isAdmin && (
            <Card>
              <CardHeader><CardTitle>Admin Actions</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Update Status</label>
                  <Select onValueChange={handleStatusUpdate} defaultValue={issue.status}>
                    <SelectTrigger disabled={isStatusPending}>
                      <SelectValue placeholder="Change status..." />
                    </SelectTrigger>
                    <SelectContent>
                      {issueStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Update Priority</label>
                  <Select onValueChange={handlePriorityUpdate} defaultValue={issue.priority}>
                    <SelectTrigger disabled={isPriorityPending}>
                      <SelectValue placeholder="Change priority..." />
                    </SelectTrigger>
                    <SelectContent>
                      {issuePriorities.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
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

function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string }) {
    return (
        <div className="flex items-center">
            <Icon className="h-4 w-4 mr-3 text-muted-foreground" />
            <span className="text-muted-foreground mr-2">{label}:</span>
            <span className="font-semibold text-foreground">{value}</span>
        </div>
    )
}

function IssueDetailSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4 mb-2" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
