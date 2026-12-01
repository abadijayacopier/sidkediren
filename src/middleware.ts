import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role;
  const loginType = (req.auth?.user as any)?.loginType;
  const pathname = req.nextUrl.pathname;

  const isAdminLoginPage = pathname === "/login";
  const isWargaLoginPage = pathname === "/portal/login";
  const isAdminPage = pathname.startsWith("/admin");
  const isRtPage = pathname.startsWith("/rt");
  const isPortalPage = pathname.startsWith("/portal") && !isWargaLoginPage;

  const normalizedRole = String(role || "").trim().toLowerCase();
  const isRtOrKasun =
    normalizedRole === "ketua rt" ||
    normalizedRole === "rt" ||
    normalizedRole === "kepala dusun" ||
    normalizedRole === "kasun";

  // Admin routes: require staff login (RT/Kasun routed to /rt)
  if (isAdminPage && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }
  if (isAdminPage && isLoggedIn && role === "Warga") {
    return Response.redirect(new URL("/portal", req.nextUrl));
  }
  if (isAdminPage && isLoggedIn && isRtOrKasun) {
    return Response.redirect(new URL("/rt", req.nextUrl));
  }

  // RT / Kasun workspace routes
  if (isRtPage && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }
  if (isRtPage && isLoggedIn && role === "Warga") {
    return Response.redirect(new URL("/portal", req.nextUrl));
  }

  // Portal routes: require warga login
  if (isPortalPage && !isLoggedIn) {
    return Response.redirect(new URL("/portal/login", req.nextUrl));
  }

  if (isPortalPage && isLoggedIn && role !== "Warga") {
    return Response.redirect(new URL(isRtOrKasun ? "/rt" : "/admin", req.nextUrl));
  }

  // Redirect logged-in users away from /login to their proper role workspace
  if (isAdminLoginPage && isLoggedIn) {
    if (role === "Warga") {
      return Response.redirect(new URL("/portal", req.nextUrl));
    } else if (isRtOrKasun) {
      return Response.redirect(new URL("/rt", req.nextUrl));
    } else {
      return Response.redirect(new URL("/admin", req.nextUrl));
    }
  }

  if (isWargaLoginPage && isLoggedIn && role === "Warga") {
    return Response.redirect(new URL("/portal", req.nextUrl));
  }

  // Settings: Admin, Kepala Desa, or explicit module permissions
  if (pathname.startsWith("/admin/settings")) {
    const userEmail = String(req.auth?.user?.email || "").trim().toLowerCase();
    const rawAkses = String((req.auth?.user as any)?.aksesModul || "");
    const isAdminOrKades =
      normalizedRole === "admin" ||
      normalizedRole === "kepala desa" ||
      normalizedRole === "sekretaris desa" ||
      userEmail === "admin" ||
      !normalizedRole;

    const isAllowedSubModule =
      (pathname.startsWith("/admin/settings/transparansi") && rawAkses.includes("transparansi")) ||
      (pathname.startsWith("/admin/settings/potensi") && rawAkses.includes("potensi")) ||
      rawAkses.includes("pengaturan");

    if (!isAdminOrKades && !isAllowedSubModule) {
      return Response.redirect(new URL("/admin", req.nextUrl));
    }
  }
});

export const config = {
  matcher: ["/admin/:path*", "/rt/:path*", "/portal/:path*", "/login"],
};
