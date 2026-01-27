//"use server";

import { z } from "zod";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase";
import { issueCategories, issuePriorities, issueStatuses } from "@/lib/types";

const issueSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long."),
  description: z.string().min(20, "Description must be at least 20 characters long."),
  category: z.enum(issueCategories),
  location: z.string().min(3, "Location is required."),
  priority: z.enum(issuePriorities),
  createdBy: z.string(),
});

export async function createIssueAction(values: z.infer<typeof issueSchema>) {
  try {
    const validatedFields = issueSchema.safeParse(values);
    if (!validatedFields.success) {
      return { success: false, error: "Invalid fields." };
    }

    await addDoc(collection(db, "issues"), {
      ...validatedFields.data,
      status: "Reported",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    revalidatePath("/dashboard");
    revalidatePath("/issues");

    return { success: true, message: "Issue submitted successfully!" };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return { success: false, error: errorMessage };
  }
}

const updateStatusSchema = z.object({
  id: z.string(),
  status: z.enum(issueStatuses),
});

export async function updateIssueStatusAction(values: z.infer<typeof updateStatusSchema>) {
    try {
        const validatedFields = updateStatusSchema.safeParse(values);
        if (!validatedFields.success) {
            return { success: false, error: "Invalid fields." };
        }
        
        const issueRef = doc(db, "issues", validatedFields.data.id);
        await updateDoc(issueRef, {
            status: validatedFields.data.status,
            updatedAt: serverTimestamp(),
        });
        
        revalidatePath(`/issues/${validatedFields.data.id}`);
        revalidatePath("/dashboard");

        return { success: true, message: "Status updated." };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        return { success: false, error: errorMessage };
    }
}

const updatePrioritySchema = z.object({
  id: z.string(),
  priority: z.enum(issuePriorities),
});

export async function updateIssuePriorityAction(values: z.infer<typeof updatePrioritySchema>) {
    try {
        const validatedFields = updatePrioritySchema.safeParse(values);
        if (!validatedFields.success) {
            return { success: false, error: "Invalid fields." };
        }
        
        const issueRef = doc(db, "issues", validatedFields.data.id);
        await updateDoc(issueRef, {
            priority: validatedFields.data.priority,
            updatedAt: serverTimestamp(),
        });
        
        revalidatePath(`/issues/${validatedFields.data.id}`);
        revalidatePath("/dashboard");
        
        return { success: true, message: "Priority updated." };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        return { success: false, error: errorMessage };
    }
}
