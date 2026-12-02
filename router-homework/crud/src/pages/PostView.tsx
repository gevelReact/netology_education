import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { deletePost, getPost, updatePost } from "../api";
import type { Post } from "../api";
import PostCard from "../components/PostCard";
import {
  CloseIcon,
  EmojiFaceIcon,
  ImageIcon,
  PinIcon,
  SmileIcon,
  UserPlusIcon,
} from "../components/icons";

function EditCard({
  content,
  onChange,
  onCancel,
  onSave,
  saving,
  error,
}: {
  content: string;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error: boolean;
}) {
  const options = [
    { icon: <ImageIcon width={16} height={16} />, label: "Фото/видео" },
    { icon: <UserPlusIcon width={16} height={16} />, label: "Отметить друзей" },
    { icon: <SmileIcon width={16} height={16} />, label: "Чувства/действия" },
    { icon: <PinIcon width={16} height={16} />, label: "Отметить посещение" },
    { icon: <span className="gif-badge">GIF</span>, label: "GIF" },
  ];

  return (
    <div className="card modal-card">
      <div className="modal-header modal-header-title">
        <span className="modal-title">Редактировать публикацию</span>
        <button type="button" className="icon-button" aria-label="Закрыть" onClick={onCancel}>
          <CloseIcon />
        </button>
      </div>

      <div className="modal-body">
        <div className="avatar" />
        <textarea
          className="post-input"
          value={content}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>

      <div className="emoji-row">
        <EmojiFaceIcon width={22} height={22} />
      </div>

      <div className="options-grid">
        {options.map((option) => (
          <button type="button" className="option-button" key={option.label}>
            {option.icon}
            {option.label}
          </button>
        ))}
      </div>

      <div className="modal-footer">
        {error ? (
          <span className="form-error">Не удалось сохранить изменения</span>
        ) : null}
        <button
          type="button"
          className="button button-primary button-large"
          disabled={saving}
          onClick={onSave}
        >
          {saving ? "Сохранение…" : "Сохранить"}
        </button>
      </div>
    </div>
  );
}

export default function PostView() {
  // Ограничиваем postId цифрами: /posts/new ведёт на страницу создания,
  // а не на просмотр поста с id «new»
  const { postId } = useParams<{ postId: string }>();
  const numericPostId = /^\d+$/.test(postId ?? "") ? Number(postId) : null;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [editing, setEditing] = useState(false);
  const [draftContent, setDraftContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (numericPostId === null) return;

    let ignore = false;

    getPost(numericPostId)
      .then((data) => {
        if (ignore) return;
        if (data.post) {
          setPost(data.post);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!ignore) setNotFound(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [numericPostId]);

  if (numericPostId === null) {
    return <Navigate to="/" replace />;
  }

  function startEditing() {
    if (!post) return;
    setDraftContent(post.content);
    setActionError(false);
    setEditing(true);
  }

  async function handleSave() {
    if (!post || saving) return;
    setSaving(true);
    setActionError(false);

    try {
      await updatePost(post.id, draftContent);
      navigate("/");
    } catch {
      setActionError(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!post || deleting) return;
    setDeleting(true);
    setActionError(false);

    try {
      await deletePost(post.id);
      navigate("/");
    } catch {
      setActionError(true);
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="card status-card">Загрузка…</div>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="page">
        <div className="card status-card">
          Пост не найден.{" "}
          <Link to="/">Вернуться на главную</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {editing ? (
        <EditCard
          content={draftContent}
          onChange={setDraftContent}
          onCancel={() => {
            setEditing(false);
            setActionError(false);
          }}
          onSave={handleSave}
          saving={saving}
          error={actionError}
        />
      ) : (
        <PostCard
          content={post.content}
          created={post.created}
          footer={
            <>
              {actionError ? (
                <span className="form-error">Не удалось выполнить действие</span>
              ) : null}
              <button
                type="button"
                className="button button-primary"
                onClick={startEditing}
              >
                Изменить
              </button>
              <button
                type="button"
                className="button button-danger"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? "Удаление…" : "Удалить"}
              </button>
            </>
          }
        />
      )}
    </div>
  );
}
