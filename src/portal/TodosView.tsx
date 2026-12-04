import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckIcon, PlusIcon, TrashIcon } from '../components/Icons'
import type { StudentTask, TodoGroup } from '../lib/portalStore'

type TodoFilter = 'All' | TodoGroup | 'Done'

type TodosViewProps = {
  tasks: StudentTask[]
  onToggle: (task: StudentTask) => void
  onAdd: (title: string, group: TodoGroup) => void
  onDelete: (task: StudentTask) => void
  onToast: (message: string) => void
}

const GROUPS: TodoGroup[] = ['Today', 'This week', 'Later']

function groupLabel(group: TodoGroup) {
  if (group === 'Today') return 'Today / the next right thing'
  if (group === 'This week') return 'This week / keep the thread'
  return 'Later / when the sprint allows'
}

export default function TodosView({
  tasks,
  onToggle,
  onAdd,
  onDelete,
  onToast,
}: TodosViewProps) {
  const [filter, setFilter] = useState<TodoFilter>('All')
  const [title, setTitle] = useState('')
  const [group, setGroup] = useState<TodoGroup>('Today')

  const openCount = tasks.filter((task) => !task.done).length
  const doneCount = tasks.length - openCount
  const todayCount = tasks.filter((task) => task.group === 'Today' && !task.done).length

  const submitTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAdd(trimmed, group)
    setTitle('')
    onToast('Task added to your list.')
  }

  const visibleGroups = GROUPS.filter((item) => {
    if (filter === 'All' || filter === 'Done') return true
    return filter === item
  })

  return (
    <div className="pv-todos">
      <header className="pv-todos-head">
        <div>
          <span className="ps-kicker">To-do / {openCount} open</span>
          <h1>A short list<br />for a long week.</h1>
        </div>
        <div className="pv-todos-aside">
          <p>
            The work that moves the course forward, kept in one place. Add the next small
            move, tick it off and let the list stay short enough to trust.
          </p>
          <div className="ps-stat-row">
            <span><strong>{todayCount}</strong>due today</span>
            <span><strong>{openCount}</strong>open</span>
            <span><strong>{doneCount}</strong>done</span>
          </div>
        </div>
      </header>

      <form className="pv-todo-compose" onSubmit={submitTask}>
        <div className="pv-todo-input">
          <label htmlFor="new-task">Add a task</label>
          <input
            id="new-task"
            type="text"
            value={title}
            maxLength={100}
            placeholder="What is the next small move?"
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="pv-todo-group">
          <label htmlFor="new-task-group">When</label>
          <select
            id="new-task-group"
            value={group}
            onChange={(event) => setGroup(event.target.value as TodoGroup)}
          >
            {GROUPS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="ps-button ps-button--dark" disabled={!title.trim()}>
          Add task
          <PlusIcon />
        </button>
      </form>

      <div className="pv-todo-toolbar">
        <div className="pv-filters" role="group" aria-label="Filter tasks">
          {(['All', ...GROUPS, 'Done'] as TodoFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? 'is-active' : ''}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="pv-todo-count">
          {String(openCount).padStart(2, '0')} open / {String(tasks.length).padStart(2, '0')} total
        </span>
      </div>

      <div className="pv-todo-groups">
        {visibleGroups.map((item) => {
          const groupTasks = tasks.filter((task) => {
            if (filter === 'Done') return task.done
            return task.group === item
          })
          if (groupTasks.length === 0) return null
          const ordered = [...groupTasks].sort((a, b) => Number(a.done) - Number(b.done))

          return (
            <section className="pv-todo-group-block" key={item}>
              <div className="pv-todo-group-head">
                <span className="ps-kicker">{groupLabel(item)}</span>
                <span>{groupTasks.filter((task) => !task.done).length} open</span>
              </div>
              <ul className="pv-todo-list">
                {ordered.map((task) => (
                  <li key={task.id} className={task.done ? 'is-done' : ''}>
                    <button
                      type="button"
                      className="pv-todo-check"
                      aria-pressed={task.done}
                      aria-label={`${task.done ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`}
                      onClick={() => {
                        onToggle(task)
                      }}
                    >
                      {task.done ? <CheckIcon /> : null}
                    </button>
                    <span className="pv-todo-copy">
                      <strong>{task.title}</strong>
                      <span>{task.meta} / {task.group}</span>
                    </span>
                    <button
                      type="button"
                      className="pv-todo-delete"
                      aria-label={`Delete task: ${task.title}`}
                      onClick={() => {
                        onDelete(task)
                        onToast('Task removed.')
                      }}
                    >
                      <TrashIcon />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        {filter === 'Done' && doneCount === 0 ? (
          <div className="pv-todo-empty">
            <span className="ps-kicker">Nothing here yet</span>
            <h2>Finished work will land here.</h2>
            <p>Start with one item from Today. A short list is easier to finish.</p>
            <button type="button" className="ps-text-link" onClick={() => setFilter('All')}>
              Back to all tasks
              <ArrowUpRight />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
