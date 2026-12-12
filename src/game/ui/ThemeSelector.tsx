import { THEMES, type ThemeId } from '../themes/themes.js';

interface ThemeSelectorProps {
  themeId: ThemeId;
  onChange: (themeId: ThemeId) => void;
}

/**
 * Compact in-game theme switcher: one gradient swatch per theme.
 * Switching is cosmetic only — it never touches maze or camera state.
 */
export function ThemeSelector({ themeId, onChange }: ThemeSelectorProps) {
  return (
    <div className="theme-selector" role="group" aria-label="Visual theme">
      <span className="theme-selector-label" aria-hidden="true">
        Theme
      </span>
      {THEMES.map((theme) => {
        const selected = theme.id === themeId;
        return (
          <button
            key={theme.id}
            type="button"
            className={`theme-swatch-btn${selected ? ' theme-swatch-btn-active' : ''}`}
            aria-pressed={selected}
            aria-label={theme.name}
            title={theme.name}
            onClick={() => onChange(theme.id)}
          >
            <span
              className="theme-swatch"
              aria-hidden="true"
              style={{
                backgroundImage: `linear-gradient(135deg, ${theme.preview.stops[0]} 0%, ${theme.preview.stops[1]} 55%, ${theme.preview.stops[2]} 100%)`,
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
