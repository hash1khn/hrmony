# HRMONY Application Styling Guide

The HRMONY HR management application features a sophisticated **glassmorphism-themed design system** that balances visual appeal with performance optimization. At its core, the application utilizes a comprehensive HSL-based color system with extensive CSS custom properties defined in `globals.css`, creating a cohesive design language across all components.

## Theme System and Color Architecture

The theme system is built around a **sophisticated gray glassmorphism approach** with role-based color variations. The application defines separate color schemes for different user roles: **Super Admin** features red-toned themes (`--superadmin-primary: 0 25% 45%`), **Admin** uses blue-gray tones (`--admin-primary: 200 25% 45%`), **HR Managers** receive purple-themed interfaces (`--hr-manager-primary: 280 25% 45%`), and **Employees** interact with green-tinted designs (`--employee-primary: 142 25% 45%`). Each role maintains its own primary, secondary, and accent color variables with corresponding foreground colors, ensuring consistent visual hierarchy and brand identity.

## Glassmorphism Card Styling

The card components utilize three distinct glassmorphism effects with varying levels of translucency and blur. **Standard frosted glass** (`frosted-glass`) applies `background: rgba(255, 255, 255, 0.2)` with `backdrop-filter: blur(14px) saturate(200%)`, creating a translucent effect. **Soft glass** (`glass-soft`) uses higher opacity at `hsla(0,0%,100%,0.5)` with `blur(14px)`, while **ultra glass** (`glass-ultra`) reaches maximum visibility at `hsla(0,0%,100%,0.7)` with `blur(18px) saturate(260%)`. All cards feature rounded corners with a `--radius: 1rem` variable and multi-layered shadows for depth, including outer shadows (`0 8px 32px rgba(0, 0, 0, 0.08)`) and inner highlights (`0 1px 0 rgba(255, 255, 255, 0.3) inset`) to create the illusion of depth and dimension.

## Interactive Animations and Hover Effects

Cards incorporate sophisticated **interactive animations** powered by Framer Motion, featuring scale transformations (`scale: [1, 1.1, 0.95]`), rotation effects (`rotate: [0, 180, 360]`), and smooth spring-based transitions with optimized stiffness (`stiffness: 300`) and damping (`damping: 20`). Hover effects include vertical translation (`translateY(-2px)`), opacity changes, and color transitions (`background-color: hsl(var(--button-hover-primary) / 0.25)`), while maintaining performance through GPU acceleration with `transform: translate3d(0, 0, 0)` and `will-change` properties.

## Performance Optimizations

The styling system has been extensively **optimized for performance**, reducing blur effects from `24px` to `12-14px` to minimize GPU load, simplifying shadow complexity from five layers to two, and removing complex pseudo-elements. Custom animations like `fadeInUp`, `slideInLeft`, and `shimmer` use `transform3d` for GPU acceleration, and background gradients have been simplified to solid whites (`background: white`) instead of computationally expensive `background-attachment: fixed` gradients.

## Shared patterns

- Dropdowns use the shared `Select` from `components/ui/select`, never a native `<select>`. Radix reserves `""` for "no selection", so give an "all", "none" or "default" choice its own value and map it back at the edge.
- Confirmations use `ConfirmDialog` from `components/ui/confirm-dialog`, never `window.confirm`.
- Data views show `LoadingState`, then `ErrorState` (with Retry), then `EmptyState`, then the data, all from `components/ui/data-states`.
- "No data yet" and "no match for the filters" are different empty states with different copy.




