import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { getToolRoute, ROUTES } from '@/constants/routes';
import { GROUP_ICON_TEXT_STYLES, ToolIcon, useToolGroups } from '@/features/tool-catalog';

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const groups = useToolGroups();

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
            />
          }
        >
          <Menu className="size-5" aria-hidden="true" />
        </SheetTrigger>
        <SheetContent side="right" className="w-full max-w-xs overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Tools</SheetTitle>
            <SheetDescription>Choose a tool to convert or organize a document</SheetDescription>
          </SheetHeader>
          <nav aria-label="Mobile tools" className="space-y-6 px-4 pb-6">
            {groups.map((section) => (
              <div key={section.group} className="space-y-1">
                <h2 className="text-muted-foreground px-2 text-sm font-medium">{section.label}</h2>
                <ul className="space-y-0.5">
                  {section.tools.map((tool) => (
                    <li key={tool.slug}>
                      <Link
                        to={getToolRoute(tool.slug)}
                        viewTransition
                        onClick={() => setOpen(false)}
                        className="micro-press hover:bg-muted focus-visible:ring-ring flex min-h-10 items-center gap-2.5 rounded-full px-3 py-2 text-sm outline-none focus-visible:ring-2 pointer-coarse:min-h-11"
                      >
                        <ToolIcon
                          slug={tool.slug}
                          className={`size-4 shrink-0 ${GROUP_ICON_TEXT_STYLES[tool.group]}`}
                        />
                        <span>{tool.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Separator />
            <Link
              to={ROUTES.privacy}
              viewTransition
              onClick={() => setOpen(false)}
              className="hover:bg-muted focus-visible:ring-ring flex min-h-10 items-center rounded-full px-3 py-2 text-sm outline-none focus-visible:ring-2 pointer-coarse:min-h-11"
            >
              Privacy
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
