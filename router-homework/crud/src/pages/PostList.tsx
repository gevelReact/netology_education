import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getPosts } from "../api";
import type { Post } from "../api";
import PostCard from "../components/PostCard";

export default function PostList() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    getPosts()
      .then((result) => {
        if (!ignore) setPosts(result);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="page">
      <div className="card top-bar">
        <Link to="/posts/new" className="button button-primary">
          Создать пост
        </Link>
      </div>

      {failed ? (
        <div className="card status-card">
          Не удалось загрузить посты. Проверьте, что backend запущен на{" "}
          <code>http://localhost:7070</code>.
        </div>
      ) : posts === null ? (
        <div className="card status-card">Загрузка…</div>
      ) : posts.length === 0 ? (
        <div className="card status-card">
          Постов пока нет — создайте первый!
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            content={post.content}
            created={post.created}
            onClick={() => navigate(`/posts/${post.id}`)}
          />
        ))
      )}
    </div>
  );
}
