'use client';

import { useState, type FormEvent } from 'react';
import { useLanguage } from '../language-provider';
import { DisplayViewMenu, type DisplayView } from './display-view-menu';
import styles from './artist-reviews.module.css';

type Review = { id: string; author: string; date: string; vi: string; en: string; helpful: number };

const comments = [
  {
    vi: 'Âm nhạc có màu sắc riêng, phần sản xuất tạo nên một không gian rất cuốn hút.',
    en: 'The music has a distinctive character, and the production creates an immersive atmosphere.',
  },
  {
    vi: 'Tôi thích cách nghệ sĩ thử nghiệm nhiều âm thanh và mang đến trải nghiệm khác nhau qua từng bản phát hành.',
    en: 'I enjoy the way this artist experiments with different sounds across releases.',
  },
  {
    vi: 'Một danh mục thú vị để khám phá; mỗi lần nghe lại tôi đều để ý thêm một chi tiết mới.',
    en: 'An interesting catalog to explore; each listen reveals another detail.',
  },
  {
    vi: 'Phần hình ảnh và âm nhạc kết hợp tốt, khiến trải nghiệm trở nên đáng nhớ.',
    en: 'The visual direction and music work well together and make the experience memorable.',
  },
];

const sampleReviews: Review[] = Array.from({ length: 12 }, (_, index) => ({
  id: `sample-${index}`,
  author: `MusicFan${String(index + 1).padStart(2, '0')}`,
  date: `202${5 - Math.floor(index / 4)}-${String((index % 12) + 1).padStart(2, '0')}-15`,
  ...comments[index % comments.length],
  helpful: index % 5,
}));

export function ArtistReviews({ artistName }: { artistName: string }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [reviews, setReviews] = useState(sampleReviews);
  const [comment, setComment] = useState('');
  const [view, setView] = useState<DisplayView>('list');
  const [visibleCount, setVisibleCount] = useState(10);
  const [helpful, setHelpful] = useState<string[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [replies, setReplies] = useState<Record<string, string[]>>({});

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = comment.trim();
    if (!text) return;
    setReviews((current) => [
      {
        id: `local-${Date.now()}`,
        author: vi ? 'Bạn' : 'You',
        date: new Date().toISOString().slice(0, 10),
        vi: text,
        en: text,
        helpful: 0,
      },
      ...current,
    ]);
    setComment('');
  };
  const submitReply = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const text = reply.trim();
    if (!text) return;
    setReplies((current) => ({ ...current, [id]: [...(current[id] ?? []), text] }));
    setReply('');
    setReplyTo(null);
  };

  return (
    <section className={styles.section} aria-labelledby="artist-reviews-title">
      <div className={styles.heading}>
        <h2 id="artist-reviews-title">
          Reviews <span>({reviews.length})</span>
        </h2>
        <DisplayViewMenu value={view} onChange={setView} vi={vi} />
      </div>
      <form className={styles.form} onSubmit={submitReview}>
        <label className={styles.srOnly} htmlFor="artist-review-input">
          {vi ? `Viết đánh giá về ${artistName}` : `Write a review of ${artistName}`}
        </label>
        <textarea
          id="artist-review-input"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder={vi ? 'Viết đánh giá của bạn...' : 'Write your review...'}
          maxLength={2000}
        />
        <div className={styles.formActions}>
          <button type="submit" disabled={!comment.trim()}>
            {vi ? 'Gửi đánh giá' : 'Submit'}
          </button>
          <details className={styles.help}>
            <summary>{vi ? 'Hướng dẫn' : 'View help'}</summary>
            <p>
              {vi
                ? 'Chia sẻ cảm nhận về nghệ sĩ một cách lịch sự và tôn trọng người khác.'
                : 'Share your thoughts about the artist respectfully.'}
            </p>
          </details>
        </div>
      </form>
      <p className={styles.notice}>
        {vi
          ? 'Đánh giá mẫu. Nội dung gửi và tương tác chỉ hiển thị tạm thời, sẽ mất khi tải lại trang.'
          : 'Sample reviews. Submissions and interactions are temporary and will be lost on reload.'}
      </p>
      <div className={`${styles.reviews} ${styles[view]}`}>
        {reviews.slice(0, visibleCount).map((review) => (
          <article className={styles.card} key={review.id}>
            <div className={styles.authorRow}>
              <div className={styles.avatar} aria-hidden="true">
                {review.author.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <strong>{review.author}</strong>
                <time dateTime={review.date}>
                  {new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-US', {
                    dateStyle: 'medium',
                    timeZone: 'UTC',
                  }).format(new Date(`${review.date}T00:00:00Z`))}
                </time>
              </div>
            </div>
            <p className={styles.comment}>{vi ? review.vi : review.en}</p>
            <div className={styles.actions}>
              <button
                type="button"
                aria-pressed={helpful.includes(review.id)}
                onClick={() =>
                  setHelpful((current) =>
                    current.includes(review.id)
                      ? current.filter((id) => id !== review.id)
                      : [...current, review.id],
                  )
                }
              >
                <span aria-hidden="true">✓</span>{' '}
                {review.helpful + (helpful.includes(review.id) ? 1 : 0) || ''}{' '}
                {vi ? 'Hữu ích' : 'Helpful'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplyTo(replyTo === review.id ? null : review.id);
                  setReply('');
                }}
                aria-expanded={replyTo === review.id}
              >
                <span aria-hidden="true">↩</span> {vi ? 'Trả lời' : 'Reply'}
              </button>
            </div>
            {(replies[review.id] ?? []).map((text, index) => (
              <p className={styles.reply} key={index}>
                <strong>{vi ? 'Bạn' : 'You'}:</strong> {text}
              </p>
            ))}
            {replyTo === review.id && (
              <form
                className={styles.replyForm}
                onSubmit={(event) => submitReply(event, review.id)}
              >
                <label className={styles.srOnly} htmlFor={`reply-${review.id}`}>
                  {vi ? 'Viết câu trả lời' : 'Write a reply'}
                </label>
                <input
                  id={`reply-${review.id}`}
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder={vi ? 'Viết câu trả lời...' : 'Write a reply...'}
                  maxLength={1000}
                />
                <button type="submit" disabled={!reply.trim()}>
                  {vi ? 'Gửi' : 'Send'}
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
      {visibleCount < reviews.length && (
        <button
          type="button"
          className={styles.showMore}
          onClick={() => setVisibleCount((current) => current + 10)}
        >
          {vi ? 'Xem thêm đánh giá' : 'Show more reviews'}
        </button>
      )}
    </section>
  );
}
