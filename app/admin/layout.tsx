import Link from "next/link";
import {
  LayoutDashboard,
  Upload,
  Image,
  Users,
  Film,
  Tag,
  Smile,
  ArrowLeft,
  Radar,
  ClipboardCheck,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/collector", label: "Collector", icon: Radar },
  { href: "/admin/review", label: "Review Queue", icon: ClipboardCheck },
  { href: "/admin/upload", label: "Upload Meme", icon: Upload },
  { href: "/admin/templates", label: "Templates", icon: Image },
  { href: "/admin/actors", label: "Actors", icon: Users },
  { href: "/admin/movies", label: "Movies", icon: Film },
  { href: "/admin/tags", label: "Tags", icon: Tag },
  { href: "/admin/emotions", label: "Emotions", icon: Smile },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-white/5 bg-background/95 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-2 border-b border-white/5 px-6">
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" />
            Back
          </Link>
        </div>
        <div className="px-6 py-4">
          <h2 className="text-lg font-bold">{APP_NAME}</h2>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>
        <nav className="space-y-1 px-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="ml-64 flex-1 p-8">{children}</main>
    </div>
  );
}
