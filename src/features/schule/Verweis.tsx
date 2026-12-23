"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

export function Verweis({ href, ...p }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return href?.startsWith("/") ? <Link href={href} {...p} /> : <a href={href} {...p} />;
}
