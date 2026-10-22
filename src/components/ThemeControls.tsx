import { Menu } from '@base-ui/react/menu'
import { Select } from '@base-ui/react/select'
import { Check, ChevronDown, Palette } from 'lucide-react'
import {
  COLOR_SCHEMES,
  COLOR_SCHEME_LABELS,
  THEMES,
  THEME_LABELS,
  type ColorScheme,
  type Theme,
} from '../lib/theme'
import { buttonClass } from './button-styles'

const popup =
  'z-10 min-w-48 rounded-xs bg-surface-container py-2 text-on-surface shadow-elevation-2 ' +
  'outline-none'
const item =
  'flex min-h-12 cursor-default items-center gap-3 px-3 type-label-large ' +
  'data-highlighted:bg-on-surface/8 data-highlighted:outline-none'

const schemeItems = COLOR_SCHEMES.map((value) => ({ value, label: COLOR_SCHEME_LABELS[value] }))

export interface ThemeControlsProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  colorScheme: ColorScheme
  onColorSchemeChange: (scheme: ColorScheme) => void
}

export function ThemeControls({
  theme,
  onThemeChange,
  colorScheme,
  onColorSchemeChange,
}: ThemeControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Theme: Base UI Menu with a radio group */}
      <Menu.Root>
        <Menu.Trigger className={buttonClass('outlined')}>
          <Palette aria-hidden="true" className="size-4" />
          Theme: {THEME_LABELS[theme]}
          <ChevronDown aria-hidden="true" className="size-4" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner sideOffset={8}>
            <Menu.Popup className={popup} aria-label="Choose theme">
              <Menu.RadioGroup
                value={theme}
                onValueChange={(value) => onThemeChange(value as Theme)}
              >
                {THEMES.map((value) => (
                  <Menu.RadioItem key={value} value={value} closeOnClick className={item}>
                    <Menu.RadioItemIndicator className="size-4" keepMounted>
                      <Check aria-hidden="true" className="size-4" />
                    </Menu.RadioItemIndicator>
                    {THEME_LABELS[value]}
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      {/* Color scheme: Base UI Select with a visible label */}
      <div className="flex items-center gap-2">
        <span id="scheme-label" className="type-label-large text-on-surface-variant">
          Scheme
        </span>
        <Select.Root
          items={schemeItems}
          value={colorScheme}
          onValueChange={(value) => onColorSchemeChange(value as ColorScheme)}
        >
          <Select.Trigger
            aria-labelledby="scheme-label"
            className={buttonClass('outlined', 'min-w-32')}
          >
            <Select.Value />
            <Select.Icon>
              <ChevronDown aria-hidden="true" className="size-4" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner sideOffset={8}>
              <Select.Popup className={popup}>
                {schemeItems.map(({ value, label }) => (
                  <Select.Item key={value} value={value} className={item}>
                    <Select.ItemIndicator className="size-4">
                      <Check aria-hidden="true" className="size-4" />
                    </Select.ItemIndicator>
                    <Select.ItemText>{label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      </div>
    </div>
  )
}
