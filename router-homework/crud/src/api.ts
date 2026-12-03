const BASE_URL = "http://localhost:7070";

export interface Post {
  id: number;
  content: string;
  created: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Ошибка запроса: HTTP ${response.status}`);
  }

  // Server answers 204 No Content on POST/PUT/DELETE
  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getPosts(): Promise<Post[]> {
  return request<Post[]>("/posts");
}

export function getPost(id: number): Promise<{ post: Post }> {
  return request<{ post: Post }>(`/posts/${id}`);
}

export function createPost(content: string): Promise<void> {
  return request<void>("/posts", {
    method: "POST",
    body: JSON.stringify({ id: 0, content }),
  });
}

export function updatePost(id: number, content: string): Promise<void> {
  return request<void>(`/posts/${id}`, {
    method: "PUT",
    body: JSON.stringify({ id, content }),
  });
}

export function deletePost(id: number): Promise<void> {
  return request<void>(`/posts/${id}`, {
    method: "DELETE",
  });
}
