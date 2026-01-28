import * as React from "react"
import clsx from "clsx"
// import * as LabelPrimitive from "@radix-ui/react-label"

// Using simple label if radix not installed, but trying simple first
// Actually typically Label uses radix-ui but I can make a simple wrapper
const Label = React.forwardRef<
    HTMLLabelElement,
    React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
    <label
        ref={ref}
        className={clsx(
            "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
            className
        )}
        {...props}
    />
))
Label.displayName = "Label"

export { Label }
