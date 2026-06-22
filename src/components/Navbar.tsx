"use client";

import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useSidebar } from "@/components/SidebarContext";

interface NavbarProps {
  showCreateNew?: boolean;
  searchPlaceholder?: string;
}

export function Navbar({ showCreateNew, searchPlaceholder }: NavbarProps) {
  const { isCollapsed, isHoverExpanded } = useSidebar();
  const expanded = !isCollapsed || isHoverExpanded;
  return (
    <header
      className={`bg-surface-container-lowest h-row-height-standard fixed top-0 right-0 z-30 border-b border-border-subtle flex justify-between items-center px-gutter transition-all duration-300 ${
        expanded ? "w-[calc(100%-260px)]" : "w-full"
      }`}
    >
      <div className="flex-1 flex items-center max-w-md">
        <Input
          icon="search"
          placeholder={searchPlaceholder ?? "Search transactions, inventory..."}
        />
      </div>

      <div className="flex items-center space-x-2">
        {showCreateNew && (
          <Button variant="secondary" size="sm" className="mr-2">
            Create New
          </Button>
        )}
        <button className="text-on-surface-variant hover:bg-surface-container-high rounded-full p-2 transition-all duration-200 flex items-center justify-center">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <button className="text-on-surface-variant hover:bg-surface-container-high rounded-full p-2 transition-all duration-200 flex items-center justify-center mr-4">
          <span className="material-symbols-outlined">apps</span>
        </button>
      </div>
    </header>
  );
}
