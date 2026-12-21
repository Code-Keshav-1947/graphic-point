// src/components/Navbar.tsx
import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/UserNav";

export async function Navbar() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="border-b bg-background">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4"
      >
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Graphic Point
          </Link>
          <Link
            href="/products"
            className="text-sm font-medium text-foreground/70 hover:text-foreground"
            variant="ghost"
          >
            Products
          </Link>

          {user && (
            <div className="hidden items-center gap-1 sm:flex">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/orders">Orders</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/profile">Profile</Link>
              </Button>
              {user.isAdmin && (
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/admin">Admin</Link>
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <UserNav
              user={{
                name: user.name,
                email: user.email,
                image: user.image,
                isAdmin: Boolean(user.isAdmin),
              }}
            />
          ) : (
            <Button size="sm" asChild>
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}
