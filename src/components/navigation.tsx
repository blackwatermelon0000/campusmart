"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/products", label: "Explore" },
  { href: "/vendors", label: "Vendors" },
  { href: "/help", label: "Help" },
];

export function MainNavigation() {
  const pathname = usePathname();

  return (
    <nav className="main-nav" aria-label="Main navigation">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SearchBox() {
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();

  return (
    <SearchInput
      key={paramsString}
      initialParams={paramsString}
      initialQuery={searchParams.get("q") ?? ""}
    />
  );
}

function SearchInput({
  initialParams,
  initialQuery,
}: {
  initialParams: string;
  initialQuery: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextQuery = query.trim();
      const currentParams = new URLSearchParams(initialParams);
      const currentQuery = currentParams.get("q") ?? "";

      if (nextQuery === currentQuery) return;

      if (nextQuery) {
        currentParams.set("q", nextQuery);
      } else {
        currentParams.delete("q");
      }

      const queryString = currentParams.toString();
      router.replace(queryString ? `/products?${queryString}` : "/products", {
        scroll: false,
      });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [initialParams, query, router]);

  return (
    <form
      className="search-form"
      action="/products"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        router.push(params.size ? `/products?${params}` : "/products");
      }}
    >
      <span aria-hidden="true">⌕</span>
      <input
        aria-label="Search products"
        name="q"
        placeholder="Search books, services and more"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    </form>
  );
}

export function WorkspaceNavigation({
  items,
}: {
  items: Array<{ href: string; label: string }>;
}) {
  const pathname = usePathname();

  return (
    <nav className="workspace-nav" aria-label="Workspace navigation">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
