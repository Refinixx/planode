"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GraduationCap, MapPin, Quote, Star } from "lucide-react";
import { Avatar } from "@/components/ui";
import { cn } from "@/lib/utils";

interface Review {
  name: string;
  location: string;
  course: string;
  institution: string;
  quote: string;
  avatar?: string;
  accent: string;
  soft: string;
}

const REVIEWS: Review[] = [
  {
    name: "Amara Okafor",
    location: "Lagos, Nigeria",
    course: "Product Design Sprint",
    institution: "Yoka-Learn",
    quote:
      "I came for a certificate and left with a portfolio piece I'm proud to show. The live critique changed how I talk about my work.",
    avatar: "/images/amara.jpg",
    accent: "#D9532F",
    soft: "#FFE1D2",
  },
  {
    name: "Liam Chen",
    location: "Singapore",
    course: "Frontend Engineering",
    institution: "Helix Institute",
    quote:
      "The code review clinic felt like pair-programming with a senior engineer. I shipped a real app before the course even ended.",
    avatar: "/images/liam.jpg",
    accent: "#1D4ED8",
    soft: "#DBEAFE",
  },
  {
    name: "Sofia Ramirez",
    location: "Madrid, Spain",
    course: "Digital Marketing & Growth",
    institution: "Meridian Business School",
    quote:
      "Every assignment fed straight into a project I was already working on. Specific, kind feedback every single week.",
    avatar: "/images/sofia.jpg",
    accent: "#B23A17",
    soft: "#FFEBC8",
  },
  {
    name: "Aisha Bello",
    location: "Abuja, Nigeria",
    course: "Public Health Leadership",
    institution: "Northbridge University",
    quote:
      "The policy lab gave me language and frameworks I now use in community health meetings. I finished with a brief my team actually adopted.",
    avatar: "/images/aisha.jpg",
    accent: "#0F766E",
    soft: "#CCFBF1",
  },
  {
    name: "Mateo Alvarez",
    location: "Bogotá, Colombia",
    course: "Data Analytics with Python & SQL",
    institution: "Helix Institute",
    quote:
      "I went from messy spreadsheets to a dashboard my manager actually uses in Monday stand-ups. The live labs made SQL click.",
    avatar: "/images/people/portrait-4.jpg",
    accent: "#087A5B",
    soft: "#D7F5E8",
  },
  {
    name: "Mei Tanaka",
    location: "Tokyo, Japan",
    course: "AI for Productivity",
    institution: "Yoka-Learn",
    quote:
      "The workflow clinic helped me cut a three-hour weekly report down to 40 minutes — with better checks and far less guesswork.",
    avatar: "/images/people/portrait-3.jpg",
    accent: "#4338CA",
    soft: "#E0E7FF",
  },
  {
    name: "Noah Williams",
    location: "Toronto, Canada",
    course: "Financial Modeling & Valuation",
    institution: "Meridian Business School",
    quote:
      "The DCF project is now the first thing I show in interviews. Clear, practical and genuinely challenging.",
    avatar: "/images/people/portrait-6.jpg",
    accent: "#B45309",
    soft: "#FEF3C7",
  },
  {
    name: "Zara Khan",
    location: "Dubai, UAE",
    course: "SQL for Business Analysts",
    institution: "Helix Institute",
    quote:
      "I finally understand joins and window functions — and why my old queries were double counting revenue. Tiny course, huge payoff.",
    avatar: "/images/people/portrait-1.jpg",
    accent: "#1D4ED8",
    soft: "#DBEAFE",
  },
  {
    name: "Kwame Mensah",
    location: "Accra, Ghana",
    course: "Product Design Sprint",
    institution: "Yoka-Learn",
    quote:
      "Five interviews, one prototype, a lot of clarity. The mentors treat your rough ideas with real respect.",
    avatar: "/images/people/portrait-8.jpg",
    accent: "#D9532F",
    soft: "#FFE1D2",
  },
  {
    name: "Elena Rossi",
    location: "Milan, Italy",
    course: "UX Research & Usability Testing",
    institution: "Yoka-Learn",
    quote:
      "The five-participant test plan template alone was worth it. I ran my first proper usability study the week after finishing.",
    avatar: "/images/people/portrait-5.jpg",
    accent: "#7E22CE",
    soft: "#F3E8FF",
  },
];

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex w-[300px] shrink-0 flex-col rounded-[24px] border border-line bg-white p-5 shadow-[0_8px_22px_-20px_rgba(35,26,90,0.22)] transition duration-300 hover:-translate-y-1 hover:border-line-strong sm:w-[352px]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="rounded-full p-[2px]" style={{ background: review.soft }}>
            <Avatar
              src={review.avatar}
              name={review.name}
              size={40}
              className="border-2 border-white"
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold text-ink">{review.name}</span>
            <span className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-muted">
              <MapPin className="size-3" style={{ color: review.accent }} /> {review.location}
            </span>
          </span>
        </div>
        <Quote className="size-6 shrink-0 text-line-strong" />
      </div>

      <p className="mt-4 flex-1 font-serif text-[19px] italic leading-[1.35] text-ink-soft">
        “{review.quote}”
      </p>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-[11px] font-extrabold text-ink">
            <GraduationCap className="size-3.5 shrink-0" style={{ color: review.accent }} />
            <span className="truncate">{review.course}</span>
          </p>
          <p className="mt-0.5 truncate pl-5 text-[10px] font-semibold text-muted">{review.institution}</p>
        </div>
        <span className="flex shrink-0 items-center gap-0.5" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="size-3 fill-amber text-amber" strokeWidth={0} />
          ))}
        </span>
      </div>
    </article>
  );
}

function MarqueeRow({
  items,
  reverse = false,
  duration,
}: {
  items: Review[];
  reverse?: boolean;
  duration: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  // Keep each half of the track at least as wide as the viewport so the
  // -50% loop never reveals empty space, even on very wide screens.
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const measure = () => {
      const firstSet = group.querySelector<HTMLElement>("[data-marquee-set]");
      if (!firstSet) return;
      const setWidth = firstSet.getBoundingClientRect().width;
      if (!setWidth) return;
      const needed = Math.max(1, Math.ceil((group.clientWidth + 1) / setWidth));
      setCopies((prev) => (prev === needed ? prev : needed));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(group);
    const firstSet = group.querySelector<HTMLElement>("[data-marquee-set]");
    if (firstSet) ro.observe(firstSet);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      ref={groupRef}
      className="marquee-group marquee-mask relative overflow-hidden py-2.5"
    >
      <div
        className={cn("marquee-track", reverse && "is-reverse")}
        style={{ "--marquee-duration": `${parseFloat(duration) * copies}s` } as CSSProperties}
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0" aria-hidden={half === 1 ? true : undefined}>
            {Array.from({ length: copies }).map((_, copy) => (
              <div
                key={copy}
                data-marquee-set
                className="flex shrink-0 gap-5 pr-5"
                aria-hidden={half === 1 || copy > 0 ? true : undefined}
              >
                {items.map((review) => (
                  <ReviewCard key={`${copy}-${review.name}`} review={review} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewsMarquee() {
  return (
    <section
      id="stories"
      className="relative w-full scroll-mt-24 overflow-hidden border-y border-line/70 bg-white py-16 lg:py-20"
    >
      {/* Premium circular accents — no background gradient */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob-drift absolute -left-24 top-10 size-[340px] rounded-full bg-[#FFE8DB]/75" />
        <div className="spin-slow absolute -right-28 top-1/2 size-[400px] -translate-y-1/2 rounded-full border-dashed border-[38px] border-primary/10" />
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.06]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1320px] px-5 text-center sm:px-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary shadow-sm">
          Student stories · 4.9 average from 12,400+ reviews
        </p>
        <h2 className="font-display mx-auto mt-4 max-w-3xl text-balance text-3xl font-extrabold leading-[1.02] text-ink sm:text-4xl lg:text-[50px]">
          Loved by learners{" "}
          <span className="display-italic text-[1.12em] font-normal text-primary">around the world.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Real feedback from students in 90+ countries who came for a skill and left with projects,
          confidence and something to show for it.
        </p>
      </div>

      <div className="relative mt-10 w-full space-y-2.5 lg:mt-12">
        <MarqueeRow items={REVIEWS.slice(0, 5)} duration="46s" />
        <MarqueeRow items={REVIEWS.slice(5)} duration="54s" reverse />
      </div>

      <div className="relative mx-auto mt-10 grid w-full max-w-[1000px] grid-cols-2 gap-4 px-5 text-center sm:grid-cols-4 sm:px-8 lg:mt-12">
        {[
          { value: "4.9/5", label: "Average course rating" },
          { value: "12,400+", label: "Verified reviews" },
          { value: "90+", label: "Countries learning" },
          { value: "96%", label: "Would recommend Planode" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-white px-3 py-4 shadow-card">
            <p className="font-display text-2xl font-extrabold leading-none text-ink sm:text-[28px]">{stat.value}</p>
            <p className="mt-1.5 text-[11px] font-semibold text-muted">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
