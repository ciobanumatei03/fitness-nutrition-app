"use client";

import { useActionState } from "react";

export default function TaskForm({ action }) {
  const [state, formAction] = useActionState(action, { message: "" });
  console.log(state);
  return (
    <form action={formAction} className="flex flex-col justify-center gap-2">
      <input
        className="text-center border-none bg-gray-700 rounded-md shadow-sm shadow-violet-300"
        type="text"
        placeholder="Add a new task"
        name="title"
      />
      <button
        type="submit"
        className="flex flex-row items-center justify-between p-1.5 rounded-md bg-gray-100 text-gray-700"
      >
        Add Task
        <svg
          width="20px"
          height="20px"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="inline-block"
        >
          <path
            d="M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15"
            stroke="#1C274C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7"
            stroke="#1C274C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
      {state.message && <p className="text-red-500 text-sm">{state.message}</p>}
    </form>
  );
}
