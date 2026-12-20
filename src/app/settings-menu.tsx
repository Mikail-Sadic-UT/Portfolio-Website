import { Circuit } from "./art";
import { adjust, options, resetOption, restoreDefaults, usePreferences } from "./settings";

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
            {position > 0 && (
              <button className="step previous" aria-label={`Previous ${item.name} value`}
                onClick={() => adjust(item, -1)}>‹</button>
            )}
            {position < item.values.length - 1 && (
              <button className="step next" aria-label={`Next ${item.name} value`}
                onClick={() => adjust(item, 1)}>›</button>
            )}
          </div>
        );
      })}
      <button className="reset" {...row(options.length)} onClick={restoreDefaults}>
        <Circuit compact />{resetOption.name}<Circuit compact />
      </button>
    </>
  );
}
