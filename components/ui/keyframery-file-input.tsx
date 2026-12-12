"use client"

import * as React from "react"
import { FileInput as FileInputRoot, FileInputDropzone as FileInputDropzonePartFileInput, FileInputItem as FileInputItemPartFileInput, FileInputItemRemove as FileInputItemRemovePartFileInput, FileInputList as FileInputListPart, FileInputTrigger as FileInputTriggerPartFileInput, createFileInputController, formatFileSize, relativePath } from "@ui-sdk/react/file-input"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/file-input.tsx ----
/* Animated drop-in for `@ui-sdk/react/file-input`: same parts, same props. Swap the import and keep
   your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassFileInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

// Nota: o original tinha `export * from "@ui-sdk/react/file-input"`. O Next.js não aceita
// `export *` em arquivo "use client", então as partes usadas são exportadas pelo nome lá embaixo.

/* While files are over it, the zone lifts toward them on a spring. The lift scales with --kf-flourish;
   the colour change stays. */
function FileInputDropzoneFileInput({
  className,
  ...props
}: React.ComponentProps<typeof FileInputDropzonePartFileInput>) {
  return (
    <FileInputDropzonePartFileInput
      className={withClassFileInput(
        cn(
          "[transition:translate_calc(460ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(460ms*var(--kf-speed,1))_var(--ease-spring),border-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-dragging:-translate-y-[calc(0.375rem*var(--kf-flourish,1))] data-dragging:scale-[calc(1+0.02*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputTriggerFileInput({ className, ...props }: React.ComponentProps<typeof FileInputTriggerPartFileInput>) {
  return (
    <FileInputTriggerPartFileInput
      className={withClassFileInput(
        cn(
          "[transition:scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop),translate_calc(260ms*var(--kf-speed,1))_var(--ease-pop),box-shadow_calc(120ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(120ms*var(--kf-speed,1))_var(--ease-house)] active:scale-[calc(1-0.04*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Cascade: rows rise in out of a blur, each one 32ms after the row above it. Only opacity,
   translate and filter transition here, so the delay never slows anything else. The rise, blur and
   stagger scale with --kf-flourish; the fade stays. */
function FileInputItemFileInput({ className, ...props }: React.ComponentProps<typeof FileInputItemPartFileInput>) {
  return (
    <FileInputItemPartFileInput
      className={withClassFileInput(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "starting:translate-y-[calc(0.5rem*var(--kf-flourish,1))] starting:opacity-0 starting:blur-[calc(4px*var(--kf-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputItemRemoveFileInput({
  className,
  ...props
}: React.ComponentProps<typeof FileInputItemRemovePartFileInput>) {
  return (
    <FileInputItemRemovePartFileInput
      className={withClassFileInput(
        cn(
          "[transition:scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1))] active:scale-[calc(1-0.18*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { FileInputDropzoneFileInput, FileInputItemFileInput, FileInputItemRemoveFileInput, FileInputTriggerFileInput };

// ---- inlined from src/lib/keyframery.tsx ----
/* Speed for Keyframery components, as a prop.

   Every duration in the components is written as calc(Nms * var(--kf-speed, 1)). These helpers set
   that variable for you, so nobody has to know it exists:

     <Tabs speed="fast">                      one component
     <KeyframeryProvider speed="slow">        the whole app

   Parts that render in a portal (popups, menus, dialogs) are not inside the component in the page,
   so they pick the speed up through React context instead of the CSS cascade. */

/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* Theming: set on a part or its ancestor; unset variables preserve the original theme.
   --file-input-gap: Dropzone and file list spacing (default: 0.75rem).
   --file-input-radius: Dropzone corners (default: 14px).
   --file-input-face: Dropzone, key and row surfaces (default: transparent / --background / dark --accent (rows 40%)).
   --file-input-ink: Key and file-row text (default: --foreground).
   --file-input-accent: Accepted-drag border, tint and icon (default: --ring, tint 7%, outer ring 15%).
   --file-input-padding: Dropzone vertical padding (default: 1.75rem).
   --file-input-icon-size: Upload icon tile size (default: 2.25rem).
 */

/* Styled file input: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function FileInput({ speed, className, ...props }: React.ComponentProps<typeof FileInputRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <FileInputRoot className={withClass("flex min-w-0 flex-col gap-[var(--file-input-gap,0.75rem)]", className)} {...props} />
    </Speed>
  )
}

/* A dashed hairline at rest. While files are over it the line turns solid and the zone
   tints: ring colour when they would be taken, destructive when they would not. */
function FileInputDropzone({
  className,
  ...props
}: React.ComponentProps<typeof FileInputDropzonePart>) {
  return (
    <FileInputDropzonePart
      className={withClass(
        cn(
          "group/drop relative flex flex-col items-center justify-center gap-1 rounded-[var(--file-input-radius,14px)] bg-[var(--file-input-face,transparent)] border border-dashed border-foreground/15 px-6 py-[var(--file-input-padding,1.75rem)] text-center text-[13px] outline-none",
          "hover:border-foreground/25",
          "data-dragging:shadow-[0_10px_28px_-12px_rgb(0_0_0/0.25)] dark:data-dragging:shadow-[0_12px_32px_-12px_rgb(0_0_0/0.8)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-dragging:border-solid",
          "data-drag-accept:border-[color:var(--file-input-accent,var(--ring))] data-drag-accept:bg-[color-mix(in_oklab,var(--file-input-accent,var(--ring))_7%,transparent)] data-drag-accept:ring-[3px] data-drag-accept:ring-[color:color-mix(in_oklab,var(--file-input-accent,var(--ring))_15%,transparent)]",
          "data-drag-reject:border-destructive data-drag-reject:bg-destructive/[0.05] data-drag-reject:ring-[3px] data-drag-reject:ring-destructive/15",
          "data-disabled:cursor-not-allowed data-disabled:border-foreground/10 data-disabled:opacity-60",
          "[&>svg]:size-4",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The mark at the top of a drop zone: a small key holding the upload arrow. While files are
   over the zone it rises 8px with a pop, on top of the zone's own lift. Purely visual. */
function FileInputDropzoneIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="file-input-dropzone-icon"
      className={cn(
        "mb-2 grid size-[var(--file-input-icon-size,2.25rem)] place-items-center rounded-[10px] bg-[var(--file-input-face,var(--background))] text-[color:var(--file-input-ink,var(--foreground))]",
        "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
        "dark:bg-[var(--file-input-face,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
        "[transition:translate_calc(480ms*var(--kf-speed,1))_var(--ease-pop),scale_calc(480ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:[transition:none]!",
        "group-data-dragging/drop:-translate-y-[calc(0.5rem*var(--kf-flourish,1))] group-data-dragging/drop:scale-[calc(1+0.1*var(--kf-flourish,1))] group-data-drag-accept/drop:text-[color:var(--file-input-accent,var(--ring))] group-data-drag-reject/drop:text-destructive",
        "[&_svg]:size-4",
        className,
      )}
      {...props}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 10.5V2.75M4.75 6 8 2.75 11.25 6" />
        <path d="M2.75 10.5v1.25c0 .83.67 1.5 1.5 1.5h7.5c.83 0 1.5-.67 1.5-1.5V10.5" />
      </svg>
    </span>
  )
}

/* A key that opens the system picker. */
function FileInputTrigger({
  className,
  ...props
}: React.ComponentProps<typeof FileInputTriggerPart>) {
  return (
    <FileInputTriggerPart
      className={withClass(
        cn(
          "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] bg-[var(--file-input-face,var(--background))] px-3 text-[13px] leading-none font-medium whitespace-nowrap text-[color:var(--file-input-ink,var(--foreground))] outline-none select-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:bg-[var(--file-input-face,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
          "hover:bg-[color-mix(in_oklab,var(--file-input-face,var(--muted))_50%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--file-input-face,var(--accent))_80%,transparent)]",
          "active:translate-y-[calc(1px*var(--kf-flourish,1))] active:shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_0_1px_rgb(0_0_0/0.08)] dark:active:shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_0_1px_rgb(0_0_0/0.6)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-invalid:ring-[3px] data-invalid:ring-destructive/25 data-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg]:size-4 [&_svg]:shrink-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* One Tab stop; arrow keys move between rows. */
function FileInputList({
  className,
  ...props
}: React.ComponentProps<typeof FileInputListPart>) {
  return (
    <FileInputListPart
      className={withClass(
        cn(
          "flex flex-col gap-1.5 rounded-[12px] outline-none empty:hidden",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A row; the primitive cascades the rows in. */
function FileInputItem({
  className,
  ...props
}: React.ComponentProps<typeof FileInputItemPart>) {
  return (
    <FileInputItemPart
      className={withClass(
        cn(
          "flex min-w-0 items-center gap-3 rounded-[10px] bg-[var(--file-input-face,var(--background))] py-1.5 ps-1.5 pe-2 text-[13px] text-[color:var(--file-input-ink,var(--foreground))] outline-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.04)] dark:bg-[var(--file-input-face,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:opacity-60",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputItemRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof FileInputItemRemovePart>) {
  return (
    <FileInputItemRemovePart
      className={withClass(
        cn(
          "ms-auto grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none",
          "hover:bg-foreground/[0.06] hover:text-[color:var(--file-input-ink,var(--foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:pointer-events-none data-disabled:opacity-40",
          "[&_svg]:size-3.5",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m4.5 4.5 7 7m0-7-7 7" />
        </svg>
      )}
    </FileInputItemRemovePart>
  )
}

export { FileInput, FileInputDropzone, FileInputDropzoneIcon, FileInputItem, FileInputItemRemove, FileInputList, FileInputTrigger, createFileInputController, formatFileSize, relativePath };

const FileInputDropzonePart = FileInputDropzoneFileInput
const FileInputItemPart = FileInputItemFileInput
const FileInputItemRemovePart = FileInputItemRemoveFileInput
const FileInputTriggerPart = FileInputTriggerFileInput

export default FileInput
