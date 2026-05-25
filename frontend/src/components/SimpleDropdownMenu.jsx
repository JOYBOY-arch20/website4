import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Check, Circle } from 'lucide-react';
import '../styles/SimpleDropdownMenu.css'; // Import the new CSS file

// --- 0. HELPER: DYNAMIC RADIUS EXTRACTOR (Simplified for CSS classes) ---
// This function is no longer needed for dynamic CSS variables, but kept for reference
// if dynamic class generation is desired. For now, CSS handles it via direct classes.
function getBorderRadiusClass(className) {
  if (!className) return "rounded-xl"; // Default
  if (className.includes("rounded-none")) return "rounded-none";
  if (className.includes("rounded-full")) return "rounded-full";
  if (className.includes("rounded-3xl")) return "rounded-3xl";
  if (className.includes("rounded-2xl")) return "rounded-2xl";
  if (className.includes("rounded-xl")) return "rounded-xl";
  if (className.includes("rounded-lg")) return "rounded-lg";
  if (className.includes("rounded-md")) return "rounded-md";
  if (className.includes("rounded-sm")) return "rounded-sm";
  if (className.includes("rounded")) return "rounded";
  return "rounded-xl"; // Default
}

// --- 1. DRILL-DOWN CONTEXT ENGINE ---
const DrilldownContext = React.createContext(null);

function useDrilldown() {
  const ctx = React.useContext(DrilldownContext);
  if (!ctx) throw new Error("Component must be used within a SimpleDropdownMenu");
  return ctx;
}

// --- 2. DUAL-PHYSICS RIPPLE ENGINE (Simplified to CSS active state) ---
const useInternalRipple = ({ disabled = false } = {}) => {
  const surfaceRef = useRef(null);
  // No complex state for pressed or animations, CSS handles :active
  return {
    surfaceRef,
    events: {
      // Basic event handlers to allow default browser active state
      onPointerDown: (e) => { if (disabled || e.button !== 0) return; },
      onPointerUp: () => {},
      onPointerLeave: () => {},
      onPointerCancel: () => {},
      onKeyDown: (e) => { if (disabled || (e.key !== "Enter" && e.key !== " ")) return; },
      onKeyUp: () => {},
    },
  };
};

// RippleLayer is now just a visual indicator, no complex JS animation
const RippleLayer = () => (
  <div className="simple-dropdown-ripple-layer">
    {/* This div is mostly for visual consistency with the original,
        actual ripple effect is handled by CSS :active on parent */}
  </div>
);

// --- 3. EXPORTED COMPONENTS ---

const SimpleDropdownMenu = ({ children, onOpenChange, ...props }) => {
  const [history, setHistory] = useState(["main"]);
  const activePage = history[history.length - 1] || "main";
  const [menuHeight, setMenuHeight] = useState(null);
  const [open, setOpen] = useState(false);

  const navigate = useCallback((page) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === page) return prev;
      return [...prev, page].slice(-10); // Keep history limited
    });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
  }, []);

  const handleOpenChange = useCallback((newOpen) => {
    setOpen(newOpen);
    if (newOpen) {
      setHistory(["main"]);
      setMenuHeight(null);
    }
    onOpenChange?.(newOpen);
  }, [onOpenChange]);

  return (
    <DrilldownContext.Provider value={{ activePage, history, navigate, goBack, menuHeight, setMenuHeight, open, onOpenChange: handleOpenChange }}>
      <div className="simple-dropdown" {...props}>
        {children}
      </div>
    </DrilldownContext.Provider>
  );
};

const SimpleDropdownMenuTrigger = React.forwardRef(({ children, className, ...props }, ref) => {
  const { open, onOpenChange } = useDrilldown();
  const { events } = useInternalRipple({ variant: "trigger" });

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onOpenChange(!open);
  };

  const handleMouseDown = (e) => {
    // Stop propagation to prevent handleOutsideClick from closing it before the toggle fires
    e.stopPropagation();
  };

  return (
    <button
      ref={ref}
      className={`simple-dropdown-trigger-button ${className || ''}`}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      {...events}
      {...props}
    >
      <RippleLayer />
      {children}
    </button>
  );
});

const SimpleDropdownMenuContent = React.forwardRef(({ className, side = "bottom", align = "start", sideOffset = 8, children, ...props }, ref) => {
  const contentRef = useRef(null);
  const { open, onOpenChange, menuHeight } = useDrilldown();

  // Simulate Radix UI's side and align props for basic positioning
  const contentStyle = {
    height: menuHeight ? `${menuHeight}px` : 'auto',
    transition: menuHeight ? "height 350ms cubic-bezier(0.2, 0, 0, 1), opacity 200ms linear" : "opacity 200ms linear",
  };

  if (side === "top") {
    contentStyle.bottom = `calc(100% + ${sideOffset}px)`;
    contentStyle.left = align === "end" ? "auto" : "0";
    if (align === "end") contentStyle.right = "0";
    contentStyle['--radix-dropdown-menu-content-transform-origin'] = align === "end" ? 'bottom right' : 'bottom left';
  } else if (side === "right") {
    contentStyle.left = `calc(100% + ${sideOffset}px)`;
    if (align === "end") {
      contentStyle.bottom = "0";
      contentStyle['--radix-dropdown-menu-content-transform-origin'] = 'bottom left';
    } else {
      contentStyle.top = "0";
      contentStyle['--radix-dropdown-menu-content-transform-origin'] = 'top left';
    }
  } else {
    // Default bottom
    contentStyle.top = `calc(100% + ${sideOffset}px)`;
    contentStyle.left = "0";
    contentStyle['--radix-dropdown-menu-content-transform-origin'] = 'top left';
  }

  // Handle closing when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (contentRef.current && !contentRef.current.contains(event.target) && open) {
        onOpenChange(false); // Close the menu when clicking outside
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open, onOpenChange]);

  const radiusClass = getBorderRadiusClass(className);

  return (
    <div
      ref={contentRef}
      className={`simple-dropdown-content ${radiusClass} ${className || ''}`}
      data-state={open ? "open" : "closed"}
      data-side={side}
      data-align={align}
      style={contentStyle}
      {...props}
    >
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            style: { ...child.props.style, "--m3-stagger": index }
          });
        }
        return child;
      })}
    </div>
  );
});

const SimpleDropdownMenuItem = React.forwardRef(({ className, inset, children, onSelect, ...props }, ref) => {
  const { events } = useInternalRipple({ disabled: props.disabled, variant: "item" });
  const { onOpenChange } = useDrilldown();

  const handleClick = (e) => {
    if (props.disabled) return;
    onSelect?.(e);
    onOpenChange(false); // Close the menu when an item is selected
  };

  return (
    <div
      ref={ref}
      className={`simple-dropdown-item ${inset ? 'simple-dropdown-item-inset' : ''} simple-dropdown-item-enter ${className || ''}`}
      onClick={handleClick}
      {...events}
      {...props}
    >
      <RippleLayer />
      <span className="simple-dropdown-item-inner">
        {children}
      </span>
    </div>
  );
});

const SimpleDropdownMenuSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={`simple-dropdown-separator simple-dropdown-item-enter ${className || ''}`} {...props} />
));

const SimpleDropdownMenuLabel = React.forwardRef(({ className, inset, ...props }, ref) => (
  <div ref={ref} className={`simple-dropdown-label ${inset ? 'simple-dropdown-label-inset' : ''} simple-dropdown-item-enter ${className || ''}`} {...props} />
));

const SimpleDropdownMenuInternalBack = () => {
  const ctx = useDrilldown();
  return (
    <SimpleDropdownMenuItem onSelect={(e) => { e.preventDefault(); ctx.goBack(); }} style={{ "--m3-stagger": 0 }}>
      <ChevronLeft className="simple-dropdown-back-icon" />
      <span>Back</span>
    </SimpleDropdownMenuItem>
  );
};

const SimpleDropdownMenuPage = React.forwardRef(({ id, children, className, ...props }, ref) => {
  const ctx = useDrilldown();
  const { activePage, history, setMenuHeight, open } = ctx;
  const isActive = activePage === id;
  const isLeft = history.includes(id) && !isActive;

  const pageRef = useRef(null);

  useEffect(() => {
    if (open && isActive && pageRef.current) {
      const observer = new ResizeObserver((entries) => {
        // Calculate height and add a small buffer to prevent sub-pixel scrollbars
        const height = entries[0].borderBoxSize?.[0]?.blockSize ?? entries[0].contentRect.height;
        setMenuHeight(Math.ceil(height) + 1);
      });
      observer.observe(pageRef.current);
      return () => observer.disconnect();
    }
  }, [isActive, setMenuHeight, open]);

  const staggeredChildren = React.Children.map(children, (child, index) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, { style: { ...child.props.style, "--m3-stagger": id === "main" ? index : index + 1 } });
    }
    return child;
  });

  return (
    <div
      ref={pageRef}
      className={`simple-dropdown-page ${isActive ? 'active' : (isLeft ? 'left' : 'right')} ${className || ''}`}
      {...props}
    >
      {id !== "main" && <SimpleDropdownMenuInternalBack />}
      {staggeredChildren}
    </div>
  );
});

const SimpleDropdownMenuPageTrigger = React.forwardRef(({ targetId, children, ...props }, ref) => {
  const ctx = useDrilldown();
  return (
    <SimpleDropdownMenuItem
      ref={ref}
      onSelect={(e) => { e.preventDefault(); ctx.navigate(targetId); }}
      {...props}
    >
      {children}
      <ChevronRight className="simple-dropdown-next-icon" />
    </SimpleDropdownMenuItem>
  );
});

export {
  SimpleDropdownMenu,
  SimpleDropdownMenuTrigger,
  SimpleDropdownMenuContent,
  SimpleDropdownMenuItem,
  SimpleDropdownMenuSeparator,
  SimpleDropdownMenuLabel,
  SimpleDropdownMenuPage,
  SimpleDropdownMenuPageTrigger,
};