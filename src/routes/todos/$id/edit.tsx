import {createFileRoute, Link, notFound} from '@tanstack/react-router'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Button} from "@/components/ui/button.tsx";
import {ArrowLeftIcon} from "lucide-react";
import TodoForm from "@/components/home/todo-form.tsx";
import {createServerFn} from "@tanstack/react-start";
import {db} from "@/db";
import {eq} from "drizzle-orm";
import {todos} from "@/db/schema.ts";

const editLoaderFn = createServerFn({method:'GET'})
    .inputValidator((data: {id:string}) => data)
    .handler(async ({data}) => {
      const todo = await db.query.todos.findFirst({
        where: eq(todos.id, data.id)
      })

      if (todo === null) throw notFound()

      return todo
    })

export const Route = createFileRoute('/todos/$id/edit')({
  component: RouteComponent,
  loader: ({params}) => editLoaderFn({data: params}),
    head: ({loaderData}) => ({
        meta: [
            {
                name: 'og:title',
                content: loaderData?.name
            },
            {
                name: 'og:description',
                content: `done status: ${loaderData?.isComplete}`
            },
            {
                name: 'og:image',
                content: 'https://picsum.photos/200/300',
            }
        ]
    })
})

function RouteComponent() {
  const todo = Route.useLoaderData()

  return (
      <div className="container space-y-2">
        <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
        >
          <Link to="/">
            <ArrowLeftIcon /> Todo List
          </Link>
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Edit Todo</CardTitle>
            <CardDescription>
              Update the details of your todo item
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TodoForm todo={todo} />
          </CardContent>
        </Card>
      </div>
  )
}
