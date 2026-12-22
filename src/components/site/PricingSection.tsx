"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useDemo } from "@/lib/store";
import { activeSubscription, cn, money } from "@/lib/utils";

export function PricingSection({ className }: { className?: string }) {
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const { state, currentUser } = useDemo();
  const active = activeSubscription(state, currentUser?.id);
  const plans = state.plans.filter((p) => p.active);

  return (
    <section id="pricing" className={cn("relative", className)}>
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[36px] border border-line bg-white px-5 py-12 shadow-card sm:px-10 lg:px-14 lg:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="blob-drift absolute -right-20 -top-24 size-80 rounded-full bg-primary-soft" />
            <div className="spin-slow absolute -bottom-28 -left-20 size-72 rounded-full border-dashed border-[32px] border-[#FFE4D4]" />
            <div className="absolute right-[22%] top-10 size-14 rounded-full bg-[#DDF6EA]" />
          </div>

          <div className="relative mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
              <Sparkles className="size-3.5 text-primary" />
              Simple pricing
            </span>
            <h2 className="font-display mt-5 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[44px]">
              One membership. A whole campus of{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">possibilities.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
              Learn at your pace or join live cohorts with mentors. Every plan is in USD, includes
              verified certificates and can be cancelled anytime.
            </p>

            <div className="mt-7 inline-flex items-center rounded-full border border-line bg-canvas p-1">
              {(["monthly", "annual"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setBilling(option)}
                  className={cn(
                    "relative rounded-full px-5 py-2 text-sm font-bold capitalize transition",
                    billing === option ? "bg-ink text-white shadow-sm" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option}
                  {option === "annual" && (
                    <span
                      className={cn(
                        "ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide",
                        billing === option ? "bg-white/15 text-white" : "bg-mint-soft text-[#087A5B]",
                      )}
                    >
                      Save 36%
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mx-auto mt-10 grid grid-cols-1 max-w-4xl gap-5 md:grid-cols-2">
            {plans.map((plan) => {
              const popular = plan.popular;
              const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
              const isCurrent = active?.planId === plan.id && !active.cancelAtPeriodEnd;
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "relative flex flex-col overflow-hidden rounded-[30px] border p-6 transition duration-300 hover:-translate-y-1 sm:p-7",
                    popular
                      ? "border-transparent bg-ink text-white shadow-[0_12px_30px_-24px_rgba(20,20,43,0.35)]"
                      : "border-line bg-white text-ink hover:border-line-strong hover:shadow-card",
                  )}
                >
                  {popular && (
                    <>
                      <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-30" />
                      <div className="spin-slow pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border-dashed border-[38px] border-white/10" />
                      <div className="pointer-events-none absolute -bottom-20 -left-16 size-52 rounded-full bg-primary/25" />
                    </>
                  )}
                  <div className="relative flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p
                          className={cn(
                            "text-[11px] font-extrabold uppercase tracking-[0.16em]",
                            popular ? "text-white/55" : "text-primary",
                          )}
                        >
                          {plan.tagline}
                        </p>
                        <h3 className="font-display mt-1.5 text-2xl font-extrabold">{plan.name}</h3>
                      </div>
                      {popular && (
                        <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white">
                          Most popular
                        </span>
                      )}
                    </div>

                    <div className="mt-6 flex items-end gap-1.5">
                      <span className="font-display text-5xl font-extrabold leading-none tracking-tight">
                        {money(price)}
                      </span>
                      <span
                        className={cn(
                          "pb-1 text-sm font-bold",
                          popular ? "text-white/55" : "text-muted",
                        )}
                      >
                        /{billing === "annual" ? "year" : "month"}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-2 text-xs font-semibold",
                        popular ? "text-white/55" : "text-muted",
                      )}
                    >
                      {billing === "annual"
                        ? `${money(Math.round(plan.annualPrice / 12))}/mo effective · billed yearly`
                        : "Billed monthly · cancel anytime"}
                    </p>

                    <p
                      className={cn(
                        "mt-5 text-sm leading-relaxed",
                        popular ? "text-white/75" : "text-ink-soft",
                      )}
                    >
                      {plan.description}
                    </p>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-sm font-semibold">
                          <span
                            className={cn(
                              "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
                              popular ? "bg-white/15 text-white" : "bg-mint-soft text-[#087A5B]",
                            )}
                          >
                            <Check className="size-3 stroke-[3]" />
                          </span>
                          <span className={popular ? "text-white/85" : "text-ink-soft"}>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={isCurrent ? "/learn/billing" : `/checkout?type=subscription&plan=${plan.id}&billing=${billing}`}
                    className={cn(
                      "group relative mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition",
                      popular
                        ? "bg-white text-ink hover:bg-primary hover:text-white"
                        : "bg-ink text-white hover:bg-primary",
                    )}
                  >
                    {isCurrent ? "Manage current plan" : `Choose ${plan.name}`}
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          <p className="relative mx-auto mt-7 max-w-2xl text-center text-xs font-medium leading-relaxed text-muted">
            Prices in USD. Pay with Paystack, Stripe or Flutterwave. You keep certificates you have
            already earned, even if you cancel.
          </p>
        </div>
      </div>
    </section>
  );
}
