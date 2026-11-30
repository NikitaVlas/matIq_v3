"use client";

import { useRouter } from "next/navigation";

/** Navigates to another assessment step and scrolls to the top (new screen, new question). */
export function useGoToStep() {
  const router = useRouter();
  return (step: number) => {
    router.push(`/fragebogen/${step}`);
    window.scrollTo({ top: 0 });
  };
}
