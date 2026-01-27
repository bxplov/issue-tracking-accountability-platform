import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export async function updateIssueStatus(issueId: string, status: string) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  await updateDoc(doc(db, "issues", issueId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function updateIssuePriority(issueId: string, priority: string) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  await updateDoc(doc(db, "issues", issueId), {
    priority,
    updatedAt: serverTimestamp(),
  });
}
