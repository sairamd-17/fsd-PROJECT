import { motion } from 'framer-motion';
import { Clock, Inbox, Package } from 'lucide-react';

const columns = [
  { id: 'TODO', title: 'To-do', color: '#6366F1' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: '#F59E0B' },
  { id: 'IN_REVIEW', title: 'In Review', color: '#8B5CF6' },
  { id: 'COMPLETE', title: 'Complete', color: '#10B981' },
];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: 0.6 + i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  }),
};

function EmptyColumn() {
  return (
    <div className="empty-state">
      <Inbox size={24} className="empty-state-icon" />
      <span className="empty-state-text">No tasks yet</span>
    </div>
  );
}

function TaskCard({ task, index }) {
  const priorityClass = task.priority === 'HIGH' ? 'priority-high' : task.priority === 'MEDIUM' ? 'priority-medium' : 'priority-low';
  const dateStr = task.scheduledDate ? new Date(task.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

  return (
    <motion.div className="kanban-card" variants={cardVariants} initial="hidden" animate="visible" custom={index}
      whileHover={{ y: -5, transition: { type: 'spring', stiffness: 300, damping: 15 } }}>
      <div className="kanban-card-title">{task.title}</div>
      {task.description && <div className="kanban-card-desc">{task.description}</div>}
      <div className="kanban-card-footer">
        {dateStr && <span className="kanban-card-date"><Clock size={12} /> {dateStr}</span>}
        <span className={`kanban-card-priority ${priorityClass}`}>{task.priority}</span>
      </div>
      {task.moved && <div className="moved-badge">⏳ Moved</div>}
    </motion.div>
  );
}

export default function KanbanBoard({ tasks, onAddTask }) {
  return (
    <div className="kanban-board">
      {columns.map((col) => {
        const colTasks = tasks.filter(t => t.status === col.id);
        return (
          <div key={col.id} className="kanban-column">
            <div className="kanban-column-header">
              <div className="kanban-column-title">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color, display: 'inline-block' }} />
                {col.title}
                <span className="kanban-column-count">{colTasks.length}</span>
              </div>
              <button className="kanban-add-btn" onClick={() => onAddTask && onAddTask(col.id)}>+</button>
            </div>
            {colTasks.length === 0 ? <EmptyColumn /> : colTasks.map((task, i) => (
              <TaskCard key={task.id} task={task} index={i} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
