'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

const TaskSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueDate: z.string().optional().nullable(),
  assigneeIds: z.array(z.string()).optional(),
})

export type TaskState = {
  errors?: {
    title?: string[]
    description?: string[]
    status?: string[]
    priority?: string[]
  }
  message?: string | null
}

export async function createTask(prevState: TaskState, formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return { message: 'Unauthorized' }

  const validatedFields = TaskSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    status: formData.get('status') || 'TODO',
    priority: formData.get('priority') || 'MEDIUM',
    assigneeIds: formData.getAll('assigneeIds'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Task.',
    }
  }

  const { title, description, status, priority, assigneeIds } = validatedFields.data

  try {
    await db.task.create({
      data: {
        title,
        description,
        status,
        priority,
        creatorId: session.user.id,
        assignees: assigneeIds && assigneeIds.length > 0 ? {
          create: assigneeIds.map((userId: string) => ({ userId }))
        } : undefined
      }
    })
  } catch (error) {
    return { message: 'Database Error: Failed to Create Task.' }
  }

  revalidatePath('/')
  return { message: 'Success' }
}

export async function updateTaskStatus(id: string, status: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return { message: 'Unauthorized' }

  try {
    await db.task.update({
      where: { id },
      data: { status }
    })
  } catch (error) {
    return { message: 'Database Error: Failed to Update Task.' }
  }

  revalidatePath('/')
}

export async function deleteProject(id: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return { message: 'Unauthorized' }

  try {
    await db.project.delete({
      where: { id }
    })
  } catch (error) {
    return { message: 'Database Error: Failed to Delete Project.' }
  }

  revalidatePath('/')
}
