import { useState } from 'react';
import { Link, useLocation } from 'react-router';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { getToolRoute } from '@/constants/routes';
import { ToolIcon, useToolGroups } from '@/features/tool-catalog';

export function DesktopNav() {
  const groups = useToolGroups();
  const { pathname } = useLocation();
  const [openValue, setOpenValue] = useState<string | null>(null);

  return (
    <nav aria-label="Tools" className="hidden md:block">
      <NavigationMenu
        key={pathname}
        value={openValue}
        onValueChange={(next) => setOpenValue(typeof next === 'string' ? next : null)}
      >
        <NavigationMenuList>
          {groups.map((section) => (
            <NavigationMenuItem key={section.group} value={section.group}>
              <NavigationMenuTrigger>{section.label}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-64 gap-1 p-1">
                  {section.tools.map((tool) => (
                    <li key={tool.slug}>
                      <NavigationMenuLink
                        closeOnClick
                        render={
                          <Link to={getToolRoute(tool.slug)} onClick={() => setOpenValue(null)} />
                        }
                      >
                        <ToolIcon
                          slug={tool.slug}
                          className="text-muted-foreground size-4 shrink-0"
                        />
                        <span>{tool.title}</span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
    </nav>
  );
}
