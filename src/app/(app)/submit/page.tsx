import { IssueForm } from "@/components/app/issue-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function SubmitIssuePage() {
    return (
        <div className="container mx-auto py-8">
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-3xl">Report a New Issue</CardTitle>
                    <CardDescription>
                        Fill out the form below to submit a new issue. Please be as detailed as possible.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <IssueForm />
                </CardContent>
            </Card>
        </div>
    )
}
