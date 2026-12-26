"use client"

import {
  BookOpen,
  Club,
  ListOrdered,
  SpadeIcon,
  TrophyIcon,
  Users,
} from "lucide-react"
import Link from "next/link"
import type * as React from "react"
import { ModeToggle } from "@/components/mode-toggle"
import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

// This is sample data.
const data = {
  navMain: [
    {
      title: "Spillere",
      url: "/players",
      icon: Users,
    },
    {
      title: "Resultatliste",
      url: "/leaderboard",
      icon: ListOrdered,
    },
    {
      title: "Spill",
      url: "/matches",
      icon: Club,
    },
    {
      title: "Turneringer",
      url: "/tournaments",
      icon: TrophyIcon,
    },
    {
      title: "Regler",
      url: "/regler",
      icon: BookOpen,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/" onClick={() => setOpenMobile(false)}>
                <SpadeIcon className="!size-5 group-data-[collapsible=icon]:!size-4" />
                <span className="text-base font-semibold">VM i Tress</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* The three-way switch is wider than the collapsed sidebar, so it
                turns into a single button there. */}
            <div className="flex items-center justify-start p-2 group-data-[collapsible=icon]:hidden">
              <ModeToggle mode="light-dark-system" />
            </div>
            <div className="hidden items-center justify-center group-data-[collapsible=icon]:flex">
              <ModeToggle mode="icon" />
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
