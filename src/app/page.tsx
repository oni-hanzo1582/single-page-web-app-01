import AuthApp from "@/components/AuthApp";

// Opt this page out of Cache Components' instant-navigation validation.
// The auth UI is fully client-side (session is restored via /api/me after mount).
export const instant = false;

export default function Home() {
  return <AuthApp />;
}
