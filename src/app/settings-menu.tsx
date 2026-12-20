import { Circuit } from "./art";
import { adjust, options, resetOption, restoreDefaults, setParticleLevel, usePreferences } from "./settings";

type SettingsProps = {
  active: number;
  onSelect: (index: number) => void;
};

export function SettingsMenu({ active, onSelect }: SettingsProps) {
  const prefs = usePreferences();

  function row(index: number) {
    return {
      "data-selected": active === index,
      onFocus: () => onSelect(index),
      onPointerEnter: () => onSelect(index),
    };
  }

  return (
    <>
      {options.map((item, index) => {
        const value = prefs[item.key];
        if ("slider" in item) {
          const disabled = prefs.particles === "Off";
          return (
            <label key={item.key} className="setting particle-slider" {...(disabled ? {} : row(index))}>
              {item.name}
              <input type="range" min={0} max={200} step={5} value={value} disabled={disabled}
                style={{ backgroundSize: `${Number(value) / 2}% 2px, 100% 1px` }}
                aria-label={item.name} aria-valuetext={`${value}%`}
                onChange={event => setParticleLevel(item.key, event.target.valueAsNumber)} />
              <span>{value}%</span>
            </label>
          );
        }
        if ("checkbox" in item) {
          return (
            <label key={item.key} className="setting toggle" {...row(index)}>
              {item.name}
              <input type="checkbox" checked={value === "On"} onChange={() => adjust(item)} />
            </label>
          );
        }

        const position = item.values.findIndex(entry => entry === value);
        return (
          <div key={item.key} className="setting" {...row(index)}>
            <button className="setting-value" onClick={() => adjust(item)}>
              {item.name}<span>{value}</span>
            </button>
            <button className="step previous" aria-label={`Previous ${item.name} value`}
              disabled={!("loop" in item) && position === 0}
              onClick={() => adjust(item, -1)}>‹</button>
            <button className="step next" aria-label={`Next ${item.name} value`}
              disabled={!("loop" in item) && position === item.values.length - 1}
              onClick={() => adjust(item, 1)}>›</button>
          </div>
        );
      })}
      <button className="reset" {...row(options.length)} onClick={restoreDefaults}>
        <Circuit compact />{resetOption.name}<Circuit compact />
      </button>
    </>
  );
}
