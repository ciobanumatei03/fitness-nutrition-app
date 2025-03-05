import Image from "next/image";
import { addTask } from "@/lib/actions";
import TaskForm from "@/components/task-form";
export default function Home() {
  const tasks = [
    {
      id: 1,
      title: "Task 1",
    },
    {
      id: 2,
      title: "Task 2",
    },
    {
      id: 3,
      title: "Task 3",
    },
  ];

  return (
    <main className="flex flex-col items-center justify-center min-h-screen font-mono">
      <h1 className="text-5xl font-bold mb-5">All tasks:</h1>
      <ul className="p-5">
        {tasks.map((task) => (
          <li className="p-2" key={task.id}>
            {task.title}
          </li>
        ))}
      </ul>
      <TaskForm action={addTask} />
    </main>
  );
}
