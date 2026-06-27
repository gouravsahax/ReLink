import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import clientPromise from "./mongodb";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || ""
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const client = await clientPromise;
        const db = client.db();
        let dbUser = await db.collection("users").findOne({ email: user.email });
        if (!dbUser) {
          const result = await db.collection("users").insertOne({
            email: user.email,
            name: user.name || user.email.split("@")[0],
            createdAt: new Date()
          });
          user.id = result.insertedId.toString();
        } else {
          user.id = dbUser._id.toString();
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user && user.email) {
        const client = await clientPromise;
        const db = client.db();
        const dbUser = await db.collection("users").findOne({ email: user.email });
        if (dbUser) {
          token.id = dbUser._id.toString();
        } else {
          token.id = user.id;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    }
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/"
  }
};
