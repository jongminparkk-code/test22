import { MessageSquare, ThumbsUp, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { BoardPost } from '../types/insight';

const STORAGE_KEY = 'segida_anonymous_board_v1';

function loadPosts(): BoardPost[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BoardPost =>
        typeof item?.id === 'string' &&
        typeof item?.author === 'string' &&
        typeof item?.content === 'string' &&
        typeof item?.createdAt === 'string' &&
        typeof item?.likes === 'number'
    );
  } catch {
    return [];
  }
}

function formatNow(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd} ${hh}:${min}`;
}

export function AnonymousBoard() {
  const [posts, setPosts] = useState<BoardPost[]>(() => loadPosts());
  const [authorInput, setAuthorInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [posts]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedContent = contentInput.trim();
    if (!trimmedContent) {
      setNotice('내용을 입력한 뒤 등록 버튼을 눌러주세요.');
      return;
    }

    const cleanAuthor = authorInput.trim() || '익명';
    const newPost: BoardPost = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      author: cleanAuthor,
      content: trimmedContent,
      createdAt: formatNow(),
      likes: 0,
    };

    setPosts((prev) => [newPost, ...prev]);
    setContentInput('');
    setNotice('');
  };

  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, likes: post.likes + 1 } : post
      )
    );
  };

  const handleDelete = (postId: string) => {
    setPosts((prev) => prev.filter((post) => post.id !== postId));
  };

  return (
    <section
      aria-labelledby="anonymous-board-title"
      className="mt-12 pt-10 border-t border-[#E6E2D8]"
    >
      <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E2D8] shadow-[0_2px_14px_rgba(44,44,40,0.04)] p-5 sm:p-7">
        <div className="flex items-center gap-2.5 mb-1.5">
          <MessageSquare className="w-5 h-5 text-[#DF2029]" aria-hidden="true" />
          <h2
            id="anonymous-board-title"
            className="text-lg sm:text-xl font-bold text-[#2C2C28]"
          >
            익명 게시판
          </h2>
        </div>
        <p className="text-sm text-[#6E6D68] mb-5">
          오늘 인사이트를 보며 떠오른 생각이나 팀원에게 전하고 싶은 이야기를 가볍게 남겨보세요.
        </p>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="board-author" className="sr-only">
              작성자 ID (선택 입력)
            </label>
            <input
              id="board-author"
              type="text"
              maxLength={20}
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              placeholder="작성자 ID (비워두면 '익명'으로 표시)"
              className="w-full sm:w-72 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F7F5F0] border border-[#E6E2D8] text-sm text-[#2C2C28] placeholder:text-[#A8A59E] focus:outline-none focus:border-[#DF2029] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div>
            <label htmlFor="board-content" className="sr-only">
              게시글 내용
            </label>
            <textarea
              id="board-content"
              rows={3}
              maxLength={500}
              value={contentInput}
              onChange={(e) => {
                setContentInput(e.target.value);
                if (notice) setNotice('');
              }}
              placeholder="마음 속의 이야기를 편하게 말해보아요"
              className="w-full px-3.5 py-3 rounded-xl bg-[#F7F5F0] border border-[#E6E2D8] text-sm text-[#2C2C28] placeholder:text-[#A8A59E] leading-relaxed resize-y focus:outline-none focus:border-[#DF2029] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-h-[20px]">
              {notice && (
                <p role="status" className="text-xs font-medium text-[#DF2029]">
                  {notice}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#DF2029] hover:bg-[#C41922] active:scale-[0.98] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] focus-visible:ring-offset-2 cursor-pointer"
            >
              등록
            </button>
          </div>
        </form>

        {/* Post List */}
        <div className="mt-7 pt-6 border-t border-[#F0ECE3]">
          {posts.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-[#F7F5F0]/70 border border-dashed border-[#E6E2D8]">
              <p className="text-sm text-[#6E6D68]">
                아직 남겨진 이야기가 없어요. 첫 번째 인사이트 메모를 남겨보세요.
              </p>
            </div>
          ) : (
            <ul className="space-y-3" aria-label="익명 게시판 목록">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="rounded-xl bg-[#F7F5F0]/75 border border-[#E6E2D8] p-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-[#2C2C28] truncate">
                        {post.author}
                      </span>
                      <span aria-hidden="true" className="text-[#A8A59E] text-xs">
                        ·
                      </span>
                      <time className="text-xs text-[#6E6D68] tabular-nums whitespace-nowrap">
                        {post.createdAt}
                      </time>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      aria-label={`${post.author}님의 글 삭제`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-[#6E6D68] hover:text-[#DF2029] hover:bg-[#EFECE4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>삭제</span>
                    </button>
                  </div>

                  <p className="text-sm text-[#2C2C28] leading-relaxed whitespace-pre-wrap break-words mb-3">
                    {post.content}
                  </p>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleLike(post.id)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E6E2D8] hover:border-[#DF2029] hover:bg-[#FDF2F2] active:scale-[0.97] text-xs font-semibold text-[#2C2C28] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029]"
                    >
                      <span>좋아요 👍</span>
                      <span className="tabular-nums text-[#DF2029] font-bold">
                        {post.likes}
                      </span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
