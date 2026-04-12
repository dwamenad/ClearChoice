"use client"

import type { ComponentProps } from "react"
import { useFormStatus } from "react-dom"

import { Button } from "@/components/ui/button"

type PendingFormButtonProps = ComponentProps<typeof Button> & {
  pendingLabel: string
}

/**
 * Submit button that reflects the enclosing form's transition (use inside a `<form action={...}>`).
 */
export function PendingFormButton({
  children,
  pendingLabel,
  disabled,
  type = "submit",
  ...props
}: PendingFormButtonProps) {
  const { pending } = useFormStatus()

  return (
    <Button type={type} disabled={disabled || pending} {...props}>
      {pending ? pendingLabel : children}
    </Button>
  )
}
