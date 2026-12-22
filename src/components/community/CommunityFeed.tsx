"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Heart,
  MessageCircle,
  Send,
  UsersRound,
} from "lucide-react";
import { Avatar, EmptyState } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { COMMUNITY_GROUPS } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { cn, getCourse, getUser, timeAgo } from "@/lib/utils";

const CARD = "rounded-[18px] border border-[#D8DEE6] bg-white";
const MUTED = "text-[#57606A]";
const INK = "text-[#0D1117]";

export function CommunityFeed({
  courseId,
  showSidebar = true,
}: {
  courseId?: string;
  showSidebar?: boolean;
}) {
  const { state, currentUser, addPost, togglePostLike, addReply, toast } = useDemo();
  const [group, setGroup] = useState("All");
  const [composerGroup, setComposerGroup] = useState(courseId ? "Product Design" : "Career Club");
  const [composerCourse, setComposerCourse] = useState(courseId ?? "");
  const [text, setText] = useState("");
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [joined, setJoined] = useState<Set<string>>(new Set(["Product Design"]));

  const posts = useMemo(() => {
    return state.posts
      .filter((p) => (courseId ? p.courseId === courseId : true))
      .filter((p) => group === "All" || p.group === group)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [state.posts, group, courseId]);

  const groups = useMemo(() => {
    const names = Array.from(new Set([...COMMUNITY_GROUPS.map((g) => g.name), ...state.posts.map((p) => p.group)]));
    return names.map((name) => {
      const seedGroup = COMMUNITY_GROUPS.find((g) => g.name === name);
      return {
        name,
        members: seedGroup?.members ?? 1200,
        color: seedGroup?.color ?? "#5B4BFF",
        soft: seedGroup?.soft ?? "#ECE9FF",
        posts: state.posts.filter((p) => p.group === name).length,
      };
    });
  }, [state.posts]);

  const upcoming = useMemo(
    () => [...state.liveSessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 3),
    [state.liveSessions],
  );

  const submitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!text.trim()) {
      toast("Write something first — even a quick question works.", "info");
      return;
    }
    addPost({ text, group: composerGroup, courseId: composerCourse || undefined });
    setText("");
    toast("Posted to the community.");
  };

  const submitReply = (postId: string) => {
    const draft = (replyDrafts[postId] ?? "").trim();
    if (!draft) return;
    addReply(postId, draft);
    setReplyDrafts((prev) => ({ ...prev, [postId]: "" }));
  };

  return (
    <div className={cn("grid grid-cols-1 gap-6", showSidebar && "lg:grid-cols-[minmax(0,1fr)_310px]")}>
      <div className="min-w-0">
        {/* Composer */}
        {currentUser ? (
          <form onSubmit={submitPost} className={cn(CARD, "p-3.5 sm:p-4")}>
            <div className="flex gap-3">
              <Avatar user={currentUser} size={40} />
              <div className="min-w-0 flex-1">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={3}
                  placeholder="Share a win, ask a question or start a discussion…"
                  aria-label="Write a community post"
                  className="w-full resize-none rounded-xl border border-[#D8DEE6] bg-[#F6F8FA] px-4 py-3 text-sm font-medium text-[#24292F] placeholder:text-[#8C959F] transition focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Select
                    value={composerGroup}
                    onChange={setComposerGroup}
                    ariaLabel="Choose a group"
                    variant="compact"
                    minPanelWidth={200}
                    options={groups.map((g) => ({ value: g.name, label: g.name }))}
                  />
                  {!courseId && (
                    <Select
                      value={composerCourse}
                      onChange={setComposerCourse}
                      ariaLabel="Link to a course (optional)"
                      variant="compact"
                      className="max-w-[210px]"
                      minPanelWidth={240}
                      options={[
                        { value: "", label: "No course linked" },
                        ...state.courses
                          .filter((c) => c.status === "published")
                          .map((c) => ({ value: c.id, label: c.title })),
                      ]}
                    />
                  )}
                  <button
                    type="submit"
                    className="ml-auto inline-flex items-center gap-2 rounded-lg bg-[#161B22] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-black"
                  >
                    Post <Send className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className={cn(CARD, "flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between")}>
            <div className="flex items-center gap-3.5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#4F3FE8]">
                <UsersRound className="size-5" />
              </span>
              <div>
                <p className={cn("font-display text-lg font-extrabold", INK)}>Join the conversation</p>
                <p className={cn("text-sm", MUTED)}>Log in to post, reply and react in the community.</p>
              </div>
            </div>
            <Link
              href="/login?next=/community"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#161B22] px-5 py-3 text-sm font-bold text-white transition hover:bg-black"
            >
              Log in to post <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        {/* Group filter */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {["All", ...groups.map((g) => g.name)].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setGroup(name)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition",
                group === name
                  ? "border-[#161B22] bg-[#161B22] text-white"
                  : "border-[#D8DEE6] bg-white text-[#57606A] hover:border-[#B8C0CC] hover:text-[#0D1117]",
              )}
            >
              {name}
            </button>
          ))}
        </div>

        {/* Posts */}
        <div className="mt-3 space-y-4">
          {posts.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="size-5" />}
              title="No discussions here yet"
              text="Be the first to start a conversation in this group."
              className="rounded-[18px] border-[#D8DEE6] bg-white"
            />
          ) : (
            posts.map((post) => {
              const author = getUser(state, post.authorId);
              const course = post.courseId ? getCourse(state, post.courseId) : null;
              const liked = currentUser ? post.likes.includes(currentUser.id) : false;
              const repliesOpen = Boolean(openReplies[post.id]);
              return (
                <article key={post.id} className={cn(CARD, "p-5 transition hover:border-[#B8C0CC]")}>
                  <div className="flex items-start gap-3">
                    <Avatar user={author} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <p className={cn("text-sm font-extrabold", INK)}>{author?.name ?? "Planode learner"}</p>
                        <span className={cn("text-xs font-medium", MUTED)}>· {timeAgo(post.createdAt)}</span>
                      </div>
                      <p className={cn("mt-0.5 text-xs font-semibold", MUTED)}>
                        {author?.headline ?? "Learner"} {author?.location ? `· ${author.location}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#D8DEE6] bg-[#F6F8FA] px-2.5 py-1 text-[10px] font-bold text-[#57606A]">
                      {post.group}
                    </span>
                  </div>

                  <p className={cn("mt-4 whitespace-pre-line text-[15px] leading-relaxed text-[#24292F]")}>{post.text}</p>

                  {course && (
                    <Link
                      href={`/courses/${course.slug}`}
                      className="mt-4 flex items-center gap-3 rounded-xl border border-[#D8DEE6] bg-[#F6F8FA] p-2.5 transition hover:border-[#B8C0CC] hover:bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={course.cover} alt="" className="size-10 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#8C959F]">In course</p>
                        <p className={cn("truncate text-xs font-extrabold", INK)}>{course.title}</p>
                      </div>
                      <ArrowRight className={cn("size-4 shrink-0", MUTED)} />
                    </Link>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EAEEF2] pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          toast("Log in to like posts.", "info");
                          return;
                        }
                        togglePostLike(post.id);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition",
                        liked
                          ? "border-[#FBCFE8] bg-[#FDF2F8] text-[#BE185D]"
                          : "border-[#D8DEE6] bg-white text-[#57606A] hover:border-[#B8C0CC] hover:bg-[#F6F8FA] hover:text-[#0D1117]",
                      )}
                    >
                      <Heart className={cn("size-3.5", liked && "fill-current")} /> {post.likes.length}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenReplies((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DEE6] bg-white px-3 py-1.5 text-xs font-bold text-[#57606A] transition hover:border-[#B8C0CC] hover:bg-[#F6F8FA] hover:text-[#0D1117]"
                    >
                      <MessageCircle className="size-3.5" /> {post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}
                    </button>
                    {course && (
                      <Link
                        href={`/courses/${course.slug}`}
                        className="ml-auto hidden items-center gap-1 text-xs font-bold text-primary transition hover:text-primary-deep sm:inline-flex"
                      >
                        View course <ArrowUpRight className="size-3.5" />
                      </Link>
                    )}
                  </div>

                  {repliesOpen && (
                    <div className="mt-4 space-y-3 rounded-xl border border-[#EAEEF2] bg-[#F6F8FA] p-3.5">
                      {post.replies.map((reply) => {
                        const replyAuthor = getUser(state, reply.authorId);
                        return (
                          <div key={reply.id} className="flex items-start gap-2.5">
                            <Avatar user={replyAuthor} size={30} />
                            <div className="min-w-0 flex-1 rounded-xl border border-[#E4E8EE] bg-white px-3.5 py-2.5">
                              <div className="flex flex-wrap items-center gap-x-2">
                                <p className={cn("text-xs font-extrabold", INK)}>{replyAuthor?.name ?? "Planode learner"}</p>
                                <span className="text-[10px] font-semibold text-[#8C959F]">{timeAgo(reply.createdAt)}</span>
                                {replyAuthor?.role === "tutor" && (
                                  <span className="rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#4338CA]">
                                    Mentor
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#57606A]">{reply.text}</p>
                            </div>
                          </div>
                        );
                      })}
                      {post.replies.length === 0 && (
                        <p className="text-xs font-semibold text-[#8C959F]">No replies yet — add the first thought.</p>
                      )}
                      {currentUser ? (
                        <div className="flex items-center gap-2">
                          <Avatar user={currentUser} size={30} />
                          <input
                            value={replyDrafts[post.id] ?? ""}
                            onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                submitReply(post.id);
                              }
                            }}
                            placeholder="Add a thoughtful reply…"
                            aria-label="Write a reply"
                            className="h-10 min-w-0 flex-1 rounded-lg border border-[#D8DEE6] bg-white px-4 text-xs font-semibold text-[#24292F] placeholder:text-[#8C959F] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                          />
                          <button
                            type="button"
                            onClick={() => submitReply(post.id)}
                            aria-label="Send reply"
                            className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#161B22] text-white transition hover:bg-black"
                          >
                            <Send className="size-3.5" />
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-[#8C959F]">Log in to reply.</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {showSidebar && (
        <aside className="space-y-5">
          <div id="groups" className={cn(CARD, "scroll-mt-28 p-5")}>
            <div className="flex items-center justify-between">
              <h3 className={cn("font-display text-lg font-extrabold", INK)}>Groups to join</h3>
              <span className="text-[11px] font-bold text-[#8C959F]">{groups.length} groups</span>
            </div>
            <div className="mt-3.5 space-y-1">
              {groups.map((g) => {
                const isJoined = joined.has(g.name);
                return (
                  <div key={g.name} className="flex items-center gap-3 rounded-xl px-1 py-2 transition hover:bg-[#F6F8FA]">
                    <span
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold"
                      style={{ background: g.soft, color: g.color }}
                    >
                      {g.name
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("truncate text-xs font-extrabold", INK)}>{g.name}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-[#8C959F]">
                        {g.members.toLocaleString("en-US")} members
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setJoined((prev) => {
                          const next = new Set(prev);
                          if (next.has(g.name)) next.delete(g.name);
                          else next.add(g.name);
                          return next;
                        });
                        if (!currentUser) toast("Join after logging in — this is a preview.", "info");
                      }}
                      className={cn(
                        "shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-extrabold transition",
                        isJoined
                          ? "border-[#D8DEE6] bg-white text-[#57606A]"
                          : "border-[#161B22] bg-[#161B22] text-white hover:bg-black",
                      )}
                    >
                      {isJoined ? "Joined" : "Join"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div id="live-events" className={cn(CARD, "scroll-mt-28 p-5")}>
            <div className="flex items-center justify-between">
              <h3 className={cn("font-display text-lg font-extrabold", INK)}>Live this week</h3>
              <CalendarDays className="size-4 text-[#8C959F]" />
            </div>
            <div className="mt-3.5 space-y-2.5">
              {upcoming.map((s) => {
                const course = getCourse(state, s.courseId);
                return (
                  <Link
                    key={s.id}
                    href={course ? `/courses/${course.slug}` : "/courses"}
                    className="block rounded-xl border border-[#E4E8EE] bg-[#F6F8FA] p-3.5 transition hover:border-[#B8C0CC] hover:bg-white"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#B0447A]">
                      {new Date(s.startsAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })} ·{" "}
                      {new Date(s.startsAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC
                    </p>
                    <p className={cn("mt-1.5 text-xs font-extrabold leading-snug", INK)}>{s.title}</p>
                    <p className={cn("mt-1 truncate text-[11px] font-semibold", MUTED)}>
                      {course?.title ?? "Live class"} · {s.provider === "google-meet" ? "Google Meet" : s.provider === "zoom" ? "Zoom" : "External"}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div id="guidelines" className="scroll-mt-28 rounded-[18px] border border-[#D8DEE6] bg-[#F6F8FA] p-5">
            <h3 className={cn("font-display text-lg font-extrabold", INK)}>Be a great study partner</h3>
            <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#57606A]">
              <li className="flex gap-2.5"><span className="font-extrabold text-[#8C959F]">01</span> Share work in progress, not just polished wins.</li>
              <li className="flex gap-2.5"><span className="font-extrabold text-[#8C959F]">02</span> Give specific, kind feedback.</li>
              <li className="flex gap-2.5"><span className="font-extrabold text-[#8C959F]">03</span> Ask a clear question and show what you tried.</li>
              <li className="flex gap-2.5"><span className="font-extrabold text-[#8C959F]">04</span> Credit ideas and sources.</li>
            </ul>
          </div>
        </aside>
      )}
    </div>
  );
}
