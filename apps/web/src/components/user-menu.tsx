import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { GitHubIcon } from "@/components/brand";
import { type Me, meQuery, reposQuery, signOut } from "@/lib/api";
import { forgetRecent } from "@/lib/recent";

export function UserMenu({ user }: { user: NonNullable<Me["user"]> }) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const out = useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      forgetRecent(user.login);
      client.removeQueries({ queryKey: reposQuery.queryKey });
      for (const kept of ["files", "file", "versions", "shares"]) client.removeQueries({ queryKey: [kept] });
      await client.fetchQuery({ ...meQuery, staleTime: 0 });
      await navigate({ to: "/" });
    },
  });
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" aria-label={`Account of ${user.login}`} className="px-1.5">
          <img src={user.avatar} alt="" width={24} height={24} className="size-6 rounded-full bg-muted" />
          <span className="max-xl:hidden">{user.login}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href={`https://github.com/${user.login}`} target="_blank" rel="noreferrer"><GitHubIcon /> GitHub profile</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/docs"><BookOpen /> Documentation</Link></DropdownMenuItem>
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); out.mutate(); }} disabled={out.isPending}>
          <LogOut /> {out.isError ? "Couldn't sign out. Try again" : "Sign out of all apps"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
