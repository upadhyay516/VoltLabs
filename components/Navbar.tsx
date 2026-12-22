"use client";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { useState } from "react";
import { ShoppingBag, UserRound, Menu, X, Palette } from "lucide-react";
export default function Navbar() {
  const { user, profile, signOut } = useAuth(),
    { count } = useCart();
  const [open, set] = useState(false);
  return (
    <header
      className="mast"
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <nav className="wrap">
        <Link href="/" className="brand" onClick={() => set(false)}>
          <svg
            width="36"
            height="36"
            viewBox="0 0 40 40"
            fill="var(--accent)"
            aria-hidden
          >
            <path d="M0 5h9l7 16L26 2h12L18 38h-5z" />
            <path d="M21 35L32 15h8L28 35z" />
          </svg>
          VoltLab
        </Link>
        <div
          className={"links " + (open ? "opened" : "")}
          onClick={() => set(false)}
        >
          <Link href="/products">Shop builds</Link>
          <Link href="/playground">Playground</Link>
          <Link href="/builder">Custom build</Link>
          <Link href="/#process">How it works</Link>
          {user && <Link href="/orders">Orders</Link>}
          {profile?.role === "staff" && <Link href="/staff">Staff</Link>}
          {user && <button onClick={() => signOut()}>Sign out</button>}
        </div>
        <div className="tools" onClick={() => set(false)}>
          <Link href="/themes" aria-label="Choose theme">
            <Palette size={20} />
          </Link>
          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? "My account" : "Sign in"}
          >
            <UserRound size={20} />
          </Link>
          <Link className="bag" href="/cart">
            <ShoppingBag size={17} /> Cart <b>{count}</b>
          </Link>
        </div>
        <button
          className="hamb"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  );
}
