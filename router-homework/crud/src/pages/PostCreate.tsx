import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { createPost } from "../api";
import {
  CameraIcon,
  CloseIcon,
  DotsIcon,
  EmojiFaceIcon,
  PencilIcon,
  VideoIcon,
} from "../components/icons";

const DRAFT_KEY = "post-draft";

const TABS = [
  { icon: <PencilIcon width={16} height={16} />, label: "Публикация", active: true },
  { icon: <CameraIcon width={16} height={16} />, label: "Фото/видео", active: false },
  { icon: <VideoIcon width={16} height={16} />, label: "Прямой эфир", active: false },
  { icon: <DotsIcon width={16} height={16} />, label: "Ещё", active: false },
];

export default function PostCreate() {
  const [content, setContent] = useState(() => {
    try {
      return localStorage.getItem(DRAFT_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, content);
    } catch {
      // localStorage может быть недоступен — черновик не критичен
    }
  }, [content]);

  async function handlePublish() {
    if (saving) return;
    setSaving(true);
    setError(false);

    try {
      await createPost(content);
    } catch {
      setError(true);
      setSaving(false);
      return;
    }

    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // черновик не критичен
    }
    navigate("/");
  }

  return (
    <div className="page">
      <div className="card modal-card">
        <div className="modal-header">
          <div className="tabs">
            {TABS.map((tab) => (
              <span
                key={tab.label}
                className={`tab${tab.active ? " tab-active" : ""}`}
              >
                {tab.icon}
                {tab.label}
              </span>
            ))}
          </div>
          <Link to="/" className="icon-button" aria-label="Закрыть">
            <CloseIcon />
          </Link>
        </div>

        <div className="modal-body">
          <div className="avatar" />
          <textarea
            className="post-input"
            placeholder="Что у вас нового?"
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
        </div>

        <div className="emoji-row">
          <EmojiFaceIcon width={22} height={22} />
        </div>

        <div className="modal-footer">
          {error ? (
            <span className="form-error">Не удалось опубликовать пост</span>
          ) : null}
          <button
            type="button"
            className="button button-primary button-large"
            disabled={saving || content.trim() === ""}
            onClick={handlePublish}
          >
            {saving ? "Публикация…" : "Опубликовать"}
          </button>
        </div>
      </div>
    </div>
  );
}
