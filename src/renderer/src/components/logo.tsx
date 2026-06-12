import { useTheme } from '@renderer/components/theme-provider'
import { AppConfig } from '@renderer/config'

export function AppLogo({ className }: { className?: string }) {
  const { resolvedTheme } = useTheme()

  return (
    <img
      src={resolvedTheme === 'dark' ? AppConfig.app.darkLogo : AppConfig.app.lightLogo}
      alt={AppConfig.app.name}
      className={className}
    />
  )
}
