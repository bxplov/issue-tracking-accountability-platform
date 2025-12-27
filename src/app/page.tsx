import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, BarChart, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Logo from '@/components/app/logo';

export default function Home() {
  const features = [
    {
      icon: <CheckCircle className="h-8 w-8 text-primary" />,
      title: 'Transparent Tracking',
      description: 'Submit issues and track their resolution status in real-time, from "Reported" to "Resolved".'
    },
    {
      icon: <BarChart className="h-8 w-8 text-primary" />,
      title: 'Data-Driven Insights',
      description: 'Admins get access to powerful analytics to identify trends and prioritize effectively.'
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-primary" />,
      title: 'Enforced Accountability',
      description: 'Role-based permissions ensure clear ownership and responsibility for every reported issue.'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Logo className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-foreground">IssueTrace</span>
        </div>
        <Button asChild>
          <Link href="/dashboard">Go to App <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </header>
      <main className="flex-grow">
        <section className="text-center py-20 px-4 sm:py-32">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-foreground tracking-tight">
            Bring Clarity to Every Issue.
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground sm:text-xl">
            IssueTrace is the modern platform for reporting, tracking, and resolving issues with full transparency and accountability.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/signup">Get Started for Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </section>
        
        <section className="py-20 px-4 bg-card/50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-foreground">Why IssueTrace?</h2>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="p-8 bg-card rounded-lg shadow-sm text-center">
                  <div className="flex justify-center mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="text-center p-6 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} IssueTrace. All rights reserved.</p>
      </footer>
    </div>
  );
}
