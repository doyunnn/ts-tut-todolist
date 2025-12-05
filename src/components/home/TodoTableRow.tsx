import {
    createServerFn,
  useServerFn,
} from '@tanstack/react-start'
import {startTransition, useState} from "react";
import {Link, useRouter} from "@tanstack/react-router";
import {TableCell, TableRow} from "@/components/ui/table.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";
import {cn} from "@/lib/utils.ts";
import {Button} from "@/components/ui/button.tsx";
import {EditIcon, Trash2Icon} from "lucide-react";
import {ActionButton} from "@/components/ui/action-button.tsx";
import z from 'zod';
import {db} from "@/db";
import {todos} from "@/db/schema.ts";
import {eq} from "drizzle-orm";

const deleteFn =createServerFn({method:'POST'})
    .inputValidator(z.object({ id: z.string().min(1)}))
    .handler(async ({ data }) => {
        await db.delete(todos).where(eq(todos.id, data.id))
        return { error: false }
    })


const toggleFn = createServerFn({method:'POST'})
    .inputValidator(z.object({ id: z.string().min(1),  isComplete: z.boolean()}))
    .handler(async ({ data }) => {
        await new Promise((res) => setTimeout(res, 1000))
        await db.update(todos).set({isComplete: data.isComplete}).where(eq(todos.id, data.id))
    })


function TodoTableRow({
                        createdAt,
                        id,
                        isComplete,
                        name,
                      }: {
  id: string
  name: string
  isComplete: boolean
  createdAt: Date
}) {
  const deleteFnServer = useServerFn(deleteFn)
  const toggleFnServer = useServerFn(toggleFn)
  const [isCurrentComplete, setIsCurrentComplete] = useState(isComplete)
  const router = useRouter()

  return (
      <TableRow
          onClick={(e) => {
            const target = e.target as HTMLElement
            if (target.closest('[data-actions]')) return

            setIsCurrentComplete((c) => !c)
            startTransition(async () => {
              await toggleFnServer({ data: { id, isComplete: !isCurrentComplete } })
              router.invalidate()
            })
          }}
      >
        <TableCell>
          <Checkbox checked={isCurrentComplete} />
        </TableCell>
        <TableCell
            className={cn(
                'font-medium',
                isCurrentComplete && 'text-muted-foreground line-through',
            )}
        >
          {name}
        </TableCell>
        <TableCell className="text-sm text-muted-foreground">
          {formatDate(createdAt)}
        </TableCell>
        <TableCell data-actions>
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon-sm" asChild>
              <Link to="/todos/$id/edit" params={{ id }}>
                <EditIcon />
              </Link>
            </Button>
            <ActionButton
                action={async () => {
                  const res = await deleteFnServer({ data: { id } })
                  router.invalidate()
                  return res
                }}
                variant="destructiveGhost"
                size="icon-sm"
            >
              <Trash2Icon />
            </ActionButton>
          </div>
        </TableCell>
      </TableRow>
  )
}

function formatDate(date: Date) {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
  })

  return formatter.format(date)
}

export default TodoTableRow
