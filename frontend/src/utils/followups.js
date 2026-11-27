
export function getTaskStatus(
  task,
  current = true,
  now = Date.now()
) {
  if (task.status === 'Completed') {
    return 'Completed'
  }

  if (!current) {
    return 'Blocked'
  }

  if (
    task.due_at &&
    new Date(task.due_at).getTime() < now
  ) {
    return 'Overdue'
  }

  return task.status || 'Pending'
}

export function formatTaskDate(value) {
  if (!value) return 'Not set'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Invalid date'
  }

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}

export function toDateTimeInput(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const localDate = new Date(
    date.getTime() -
    date.getTimezoneOffset() * 60000
  )

  return localDate.toISOString().slice(0, 16)
}

export function getFollowUpSummary(tasks) {
  return {
    total: tasks.length,

    pending: tasks.filter(
      task => task.display_status === 'Pending'
    ).length,

    scheduled: tasks.filter(
      task => task.display_status === 'Scheduled'
    ).length,

    completed: tasks.filter(
      task => task.display_status === 'Completed'
    ).length,

    overdue: tasks.filter(
      task => task.display_status === 'Overdue'
    ).length,

    blocked: tasks.filter(
      task => task.display_status === 'Blocked'
    ).length
  }
}

export function sortFollowUps(tasks) {
  const priority = {
    Overdue: 0,
    Pending: 1,
    Scheduled: 2,
    Blocked: 3,
    Completed: 4
  }

  return [...tasks].sort((a, b) => {
    const difference =
      (priority[a.display_status] ?? 5) -
      (priority[b.display_status] ?? 5)

    if (difference !== 0) {
      return difference
    }

    const dateA = a.due_at
      ? new Date(a.due_at).getTime()
      : Infinity

    const dateB = b.due_at
      ? new Date(b.due_at).getTime()
      : Infinity

    if (dateA === dateB) return 0

    return dateA - dateB
  })
}
