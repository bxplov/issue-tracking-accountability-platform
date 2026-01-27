"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState, useTransition, useEffect } from "react";
import { Loader2, Wand2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { issueCategories, issuePriorities } from "@/lib/types";
import { createIssue } from "@/lib/createIssue";
import { suggestIssuePriority } from "@/ai/flows/suggest-issue-priority";
import { useDebounce } from "@/hooks/use-debounce";

const formSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  category: z.enum(issueCategories),
  location: z.string().min(3),
  priority: z.enum(issuePriorities),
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
      title: "",
      description: "",
      location: "",
    },
  });

  const descriptionValue = form.watch("description");
  const debouncedDescription = useDebounce(descriptionValue, 1000);

  useEffect(() => {
    if (debouncedDescription && debouncedDescription.length >= 20) {
      const run = async () => {
        setIsAiSuggesting(true);
        try {
          const result = await suggestIssuePriority({
            description: debouncedDescription,
          });
          if (result?.suggestedPriority) {
            form.setValue("priority", result.suggestedPriority as any);
          }
        } finally {
          setIsAiSuggesting(false);
        }
      };
      run();
    }
  }, [debouncedDescription, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: "destructive", title: "You must be logged in." });
      return;
    }

    startTransition(async () => {
      try {
        await createIssue({
          ...values,
          createdBy: user.uid,
        });

        toast({
          title: "Success!",
          description: "Issue submitted successfully!",
        });

        router.push("/dashboard");
      } catch (err) {
        console.error(err);
        toast({
          variant: "destructive",
          title: "Submission failed",
          description: "Could not submit issue.",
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
                <Input
                  {...field}
                  placeholder="e.g. No electricity in Hostel 5"
                  className="placeholder:text-muted-foreground"
                />
              </FormControl>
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
                  {...field}
                  className="min-h-[150px] placeholder:text-muted-foreground"
                  placeholder="e.g. There has been no electricity since last night. Fans and lights are not working and students are facing difficulty."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {issueCategories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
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
                <Input
                  {...field}
                  placeholder="e.g. Hostel 5, 2nd Floor"
                  className="placeholder:text-muted-foreground"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                Priority
                {isAiSuggesting && <Loader2 className="h-4 w-4 animate-spin" />}
              </FormLabel>
              <Select onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {issuePriorities.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription className="flex items-center gap-1">
                <Wand2 className="h-3 w-3" /> AI suggested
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
