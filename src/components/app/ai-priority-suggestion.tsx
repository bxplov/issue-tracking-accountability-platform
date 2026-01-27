'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Loader2, Wand2, Lightbulb } from 'lucide-react';
import { prioritizeIssue, type PrioritizeIssueOutput } from '@/ai/flows/issue-prioritization';
import { updateIssuePriority } from "@/lib/updateIssue";
import { useToast } from '@/hooks/use-toast';
import type { Issue, IssuePriority } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AIPrioritySuggestionProps {
  issue: Issue;
}

export default function AIPrioritySuggestion({ issue }: AIPrioritySuggestionProps) {
  const [isAIPending, startAITransition] = useTransition();
  const [isUpdatePending, startUpdateTransition] = useTransition();
  const [suggestion, setSuggestion] = useState<PrioritizeIssueOutput | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();

  const handleGetSuggestion = () => {
    startAITransition(async () => {
      try {
        const result = await prioritizeIssue({
          description: issue.description,
          currentPriority: issue.priority,
        });
        setSuggestion(result);
        setShowDialog(true);
      } catch (error) {
        console.error('AI prioritization failed:', error);
        toast({
          variant: 'destructive',
          title: 'AI Suggestion Failed',
          description: 'Could not get a priority suggestion at this time.',
        });
      }
    });
  };

  const handleApplySuggestion = () => {
    if (!suggestion) return;

    startUpdateTransition(async () => {
      try {
        await updateIssuePriority(
          issue.id,
          suggestion.suggestedPriority as IssuePriority,
        );
        toast({
          title: "Success",
          description: "Priority updated based on AI suggestion.",
        });
        setShowDialog(false);
        setSuggestion(null);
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

  return (
    <>
      <div className="mt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleGetSuggestion}
          disabled={isAIPending}
          className="w-full"
        >
          {isAIPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Get AI Priority Suggestion
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>AI Priority Suggestion</DialogTitle>
            <DialogDescription>
              Based on the issue details, our AI suggests a new priority.
            </DialogDescription>
          </DialogHeader>
          {suggestion && (
            <div className="space-y-4">
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Suggestion: {suggestion.suggestedPriority}</AlertTitle>
                <AlertDescription>
                  <strong>Reason:</strong> {suggestion.reason}
                </AlertDescription>
              </Alert>
              <p className="text-sm text-muted-foreground">
                The current priority is <strong>{issue.priority}</strong>. You can choose to apply
                the AI's suggestion.
              </p>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={handleApplySuggestion}
              disabled={isUpdatePending || suggestion?.suggestedPriority === issue.priority}
            >
              {isUpdatePending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {suggestion?.suggestedPriority === issue.priority ? 'Already Applied' : 'Apply Suggestion'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
