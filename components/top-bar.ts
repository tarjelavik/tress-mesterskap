/**
 * The bar at the top of every page with the menu button and the breadcrumb. On a
 * phone it sticks to the top of the screen, so the menu is always one tap away;
 * from the md breakpoint the sidebar is on screen and the bar scrolls away.
 */
export const TOP_BAR =
  "sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:static md:h-16 md:border-b-0 md:bg-transparent md:backdrop-blur-none"
