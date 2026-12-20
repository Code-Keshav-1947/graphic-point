import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import connectDB from "./dbConnect";
import User from "@/models/user";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await connectDB();
        const normalizedEmail = user.email.toLowerCase().trim();
        const fallbackName = user.name || normalizedEmail.split("@")[0];
        await User.findOneAndUpdate(
          { email: normalizedEmail },
          {
            $set: {
              name: fallbackName,
              ...(user.image ? { image: user.image } : {}),
            },
            $setOnInsert: {
              email: normalizedEmail,
              isAdmin: false,
            },
          },
          { upsert: true, new: true, runValidators: true },
        );
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        await connectDB();
        const dbUser = await User.findOne({
          email: user.email.toLowerCase().trim(),
        });
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.isAdmin = dbUser.isAdmin;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.isAdmin = token.isAdmin || false;
      }
      return session;
    },
  },
});
