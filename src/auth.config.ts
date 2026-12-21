import type { NextAuthConfig } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authConfig: NextAuthConfig = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const { pathname } = nextUrl;
      const user = auth?.user;

      const isAdminPath = pathname.startsWith("/admin");
      const isUserPath =
        pathname.startsWith("/profile") || pathname.startsWith("/orders");

      if (pathname === "/login") {
        if (user) {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }
      if (pathname === "/logout") {
        if (!user) {
          return Response.redirect(new URL("/login", nextUrl));
        }
        return true;
      }

      if (isAdminPath) {
        if (!user) return false;
        if (!user.isAdmin) {
          return Response.redirect(new URL("/unauthorized", nextUrl));
        }
        return true;
      }

      if (isUserPath) {
        if (!user) return false;
        return true;
      }

      return true;
    },
  },
};
