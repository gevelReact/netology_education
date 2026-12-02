import type { ReactNode } from "react";
import { timeAgo } from "../time";
import { CommentIcon, SproutIcon, ThumbUpIcon } from "./icons";

interface PostCardProps {
  content: string;
  created: number;
  onClick?: () => void;
  footer?: ReactNode;
}

export default function PostCard({ content, created, onClick, footer }: PostCardProps) {
  return (
    <article
      className={`card post-card${onClick ? " post-card-clickable" : ""}`}
      onClick={onClick}
    >
      <div className="post-header">
        <div className="avatar" />
        <div className="post-author">
          <span className="post-name">Saveliy Gevel</span>
        </div>
      </div>

      <p className="post-content">{content}</p>

      <div className="post-actions" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="action-button">
          <ThumbUpIcon />
          Нравится
        </button>
        <button type="button" className="action-button">
          <CommentIcon />
          Комментировать
        </button>
      </div>

      {footer ? <div className="post-footer">{footer}</div> : null}
    </article>
  );
}
