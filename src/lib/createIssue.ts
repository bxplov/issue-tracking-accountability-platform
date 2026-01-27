import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export async function createIssue(values: {
  title: string;
  description: string;
  category: string;
  location: string;
  priority: string;
  createdBy: string;
}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("User not authenticated");
  }

  await addDoc(collection(db, "issues"), {
    ...values,
    status: "Reported",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
