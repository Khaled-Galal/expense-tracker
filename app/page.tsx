import { ExpenseTracker } from "@/components/expense-tracker";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <ExpenseTracker />
    </main>
  );
}
