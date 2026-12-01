export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role;
        token.loginType = user.loginType;
        token.nik = user.nik || null;
        token.noKk = user.noKk || null;
        token.aksesModul = user.aksesModul || null;
        token.dusunAksesId = user.dusunAksesId ?? null;
        token.rtAksesId = user.rtAksesId ?? null;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.role = token.role;
        session.user.loginType = token.loginType;
        session.user.nik = token.nik;
        session.user.noKk = token.noKk;
        session.user.aksesModul = token.aksesModul;
        session.user.dusunAksesId = token.dusunAksesId ?? null;
        session.user.rtAksesId = token.rtAksesId ?? null;
      }
      return session;
    },
  },
  providers: [],
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "sid-kediren-auth-fallback-secret-2026",
};
