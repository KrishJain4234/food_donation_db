import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

const nextAuth = NextAuth({
  trustHost: true,
  useSecureCookies: false,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log('Authorize called with email:', credentials?.email && String(credentials.email).slice(0,50));
        if (!credentials?.email || !credentials?.password) {
          console.log('Authorize missing email or password');
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email as string },
          });

          console.log('Authorize found user:', user ? user.email : null);

          if (!user || !user.password) {
            console.log('No user or missing password on user');
            return null;
          }

          const passwordsMatch = await bcrypt.compare(
            credentials.password as string,
            user.password
          );

          console.log('Passwords match:', passwordsMatch);

          if (passwordsMatch) {
            console.log('Authorize success for', user.email);
            return { id: user.id, email: user.email, name: user.name, role: user.role };
          }

          console.log('Authorize failed: wrong password');
          return null;
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  events: {
    async signIn({ user }) {
      console.log("User signed in:", user.email);
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
});

export const handlers = nextAuth.handlers;
export const signIn = nextAuth.signIn;
export const signOut = nextAuth.signOut;
export const auth = nextAuth.auth;
