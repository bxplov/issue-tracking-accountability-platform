'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useState, useTransition, useEffect } from 'react';
import { Loader2, Wand2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { issueCategories, issuePriorities } from '@/lib/types';
import { createIssueAction } from '@/actions/issues';
import { suggestIssuePriority } from '@/ai/flows/suggest-issue-priority';
import { useDebounce } from '@/hooks/use-debounce';

const formSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
  category: z.enum(issueCategories, { required_error: 'Please select a category.' }),
  location: z.string().min(3, 'Location is required.'),
  priority: z.enum(issuePriorities, { required_error: 'Priority is required.' }),
});

export function IssueForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      location: '',
    },
  });

  const descriptionValue = form.watch('description');
  const debouncedDescription = useDebounce(descriptionValue, 1000);

  useEffect(() => {
    if (debouncedDescription && debouncedDescription.length >= 20) {
      const getSuggestion = async () => {
        setIsAiSuggesting(true);
        try {
          const result = await suggestIssuePriority({ description: debouncedDescription });
          if (result?.suggestedPriority) {
            const priority = result.suggestedPriority as z.infer<typeof formSchema>['priority'];
            if (issuePriorities.includes(priority)) {
              form.setValue('priority', priority);
              toast({
                title: 'AI Suggestion',
                description: `We've suggested a priority of "${priority}" based on your description.`,
              });
            }
          }
        } catch (error) {
          console.error("AI suggestion failed:", error);
        } finally {
          setIsAiSuggesting(false);
        }
      };
      getSuggestion();
    }
  }, [debouncedDescription, form, toast]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'You must be logged in.' });
      return;
    }
    startTransition(async () => {
      const result = await createIssueAction({ ...values, createdBy: user.uid });
      if (result.success) {
        toast({ title: 'Success!', description: result.message });
        router.push('/dashboard');
      } else {
        toast({
          variant: 'destructive',
          title: 'Uh oh! Something went wrong.',
          description: result.error,
        });
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Leaky faucet in kitchen" {...field} />
              </FormControl>
              <FormDescription>A brief, descriptive title for the issue.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Please provide as much detail as possible..."
                  className="min-h-[150px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>Describe the issue in detail.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {issueCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Building A, 2nd Floor" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  Priority
                  {isAiSuggesting && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {issuePriorities.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
                 <FormDescription className="flex items-center gap-1.5">
                    <Wand2 className="h-3 w-3 text-accent" />
                    Priority is suggested by AI based on your description.
                 </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        <Button type="submit" disabled={isPending || isAiSuggesting}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Issue
        </Button>
      </form>
    </Form>
  );
}
