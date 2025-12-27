'use client';

import AdminDashboard from "@/components/app/admin-dashboard";
import IssueList from "@/components/app/issue-list";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
    const { userProfile, loading } = useAuth();

    if (loading || !userProfile) {
        return (
            <div>
                <Skeleton className="h-8 w-1/4 mb-4" />
                <Skeleton className="h-96 w-full" />
            </div>
        )
    }

    if (userProfile.role === 'admin') {
        return <AdminDashboard />;
    }
    
    // Default to user view
    return <IssueList view="user" />;
}
