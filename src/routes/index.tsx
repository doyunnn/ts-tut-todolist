import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "@/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import TodoListTable from "@/components/home/TodoListTable";

const serverLoader = createServerFn({ method: "GET" }).handler(() => {
  return db.query.todos.findMany();
});

export const Route = createFileRoute("/")({
  component: App,
  loader: () => {
    return serverLoader();
  },
});

function App() {
  const todos = useLoaderData({ from: "/" });
  const completedCount = todos.filter((todo) => todo.isComplete).length;
  const totalCount = todos.length;
  return (
    <div className={"min-h-screen container space-y-8"}>
      <div className={"flex justify-between items-center gap-4"}>
        <div className="space-y-2">
          <h1 className={"text-4xl font-bold"}>Todo List</h1>
          {totalCount > 0 && (
            <Badge>
              {completedCount} / {totalCount} completed
            </Badge>
          )}
        </div>

        <div>
          <Button size="sm" asChild>
            <Link to="/todos/new">
              <PlusIcon /> New Todo
            </Link>
          </Button>
        </div>
      </div>

      <TodoListTable todos={todos} />
    </div>
  );
}
