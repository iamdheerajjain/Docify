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
import { GROUP_ICON_TEXT_STYLES, ToolIcon, useToolGroups } from '@/features/tool-catalog';

export function DesktopNav() {
  const groups = useToolGroups();
  const { pathname } = useLocation();
  const [openValue, setOpenValue] = useState<string | null>(null);

  return (
    <nav aria-label="Tools" className="hidden lg:block">
      <NavigationMenu
        key={pathname}
        align="end"
        value={openValue}
        onValueChange={(next) => setOpenValue(typeof next === 'string' ? next : null)}
      >
        <NavigationMenuList>
          {groups.map((section) => {
            const gridClass =
              section.tools.length > 12
                ? 'grid-cols-3 w-[min(44rem,calc(100vw-2rem))]'
                : section.tools.length > 6
                  ? 'grid-cols-2 w-[min(31rem,calc(100vw-2rem))]'
                  : 'grid-cols-1 w-[min(17rem,calc(100vw-2rem))]';

            return (
              <NavigationMenuItem key={section.group} value={section.group}>
                <NavigationMenuTrigger>{section.shortLabel}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul
                    className={`grid max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-2rem)] gap-1 overflow-y-auto p-1 ${gridClass}`}
                  >
                    {section.tools.map((tool) => (
                      <li key={tool.slug}>
                        <NavigationMenuLink
                          closeOnClick
                          className="micro-press group/navitem"
                          render={
                            <Link
                              to={getToolRoute(tool.slug)}
                              viewTransition
                              onClick={() => setOpenValue(null)}
                            />
                          }
                        >
                          <ToolIcon
                            slug={tool.slug}
                            className={`size-4 shrink-0 ${GROUP_ICON_TEXT_STYLES[tool.group]}`}
                          />
                          <span>{tool.title}</span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>
    </nav>
  );
}
