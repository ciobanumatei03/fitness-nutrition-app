"use server";

export async function addTask(prevState, formData) {
  const title = formData.get("title");

  if (!title) {
    return { message: "Title is required" };
  }

  console.log("added task", title);
  return { message: "" }; // Return empty message on success
}
