import { modelsByProvider } from "@/lib/catalog/pricing";
import { PROVIDERS, QUALITY_LEVELS, TASK_TYPES, type ProviderId } from "@/lib/catalog/types";
import { INTAKE_FIELDS, type IntakeField } from "@/lib/intake/types";
import { LIMITS } from "@/lib/limits";
import { fieldError, type FormLine, type NumberField } from "./form-model";

interface Props {
  line: FormLine;
  index: number;
  canRemove: boolean;
  showErrors: boolean;
  onChange: (next: FormLine) => void;
  onRemove: () => void;
}

const isIntakeField = (key: string): key is IntakeField => (INTAKE_FIELDS as readonly string[]).includes(key);

export function LineEditor({ line, index, canRemove, showErrors, onChange, onRemove }: Props) {
  const uid = (field: string) => `${line.id}-${field}`;
  /** Editing a guessed value confirms it. */
  const set = <K extends keyof FormLine>(key: K, value: FormLine[K]) =>
    onChange({
      ...line,
      [key]: value,
      inferred: isIntakeField(key) ? line.inferred.filter((f) => f !== key) : line.inferred,
    });

  const guessed = (field: IntakeField) => line.inferred.includes(field);
  const fieldClass = (field: IntakeField, extra = "") => `field ${extra} ${guessed(field) ? "guessed" : ""}`;
  const guessTag = (field: IntakeField) => guessed(field) && <span className="guess">Our guess, please check</span>;

  const numberField = (field: NumberField, label: string, hint: string) => {
    const error = showErrors ? fieldError(field, line[field]) : null;
    return (
      <div className={fieldClass(field)}>
        <label htmlFor={uid(field)}>
          {label} {guessTag(field)}
        </label>
        <input
          id={uid(field)}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={line[field]}
          aria-invalid={error ? true : undefined}
          aria-describedby={uid(`${field}-help`)}
          onChange={(e) => set(field, e.target.value)}
        />
        <p id={uid(`${field}-help`)} className={error ? "error" : "hint"}>
          {error ?? hint}
        </p>
      </div>
    );
  };

  const selectField = <T extends string>(
    field: "taskType" | "quality",
    label: string,
    options: Record<T, string>,
  ) => (
    <div className={fieldClass(field)}>
      <label htmlFor={uid(field)}>
        {label} {guessTag(field)}
      </label>
      <select id={uid(field)} value={line[field]} onChange={(e) => set(field, e.target.value as never)}>
        {(Object.entries(options) as [T, string][]).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );

  const shareField = (field: "repeatedPrefixPct" | "deferrablePct", label: string, hint: string) => (
    <div className={fieldClass(field)}>
      <label htmlFor={uid(field)}>
        {label}: <span className="num">{line[field]}%</span> {guessTag(field)}
      </label>
      <input
        id={uid(field)}
        type="range"
        min={0}
        max={100}
        step={5}
        value={line[field]}
        aria-describedby={uid(`${field}-help`)}
        onChange={(e) => set(field, Number(e.target.value))}
      />
      <p id={uid(`${field}-help`)} className="hint">
        {hint}
      </p>
    </div>
  );

  return (
    <fieldset className="line-card">
      <legend className="visually-hidden">Workload {index + 1}</legend>
      <div className="line-head">
        <h3>Workload {index + 1}</h3>
        {canRemove && (
          <button type="button" className="btn-text" onClick={onRemove}>
            Remove<span className="visually-hidden"> workload {index + 1}</span>
          </button>
        )}
      </div>
      <div className="fields">
        <div className="field">
          <label htmlFor={uid("label")}>Name (optional)</label>
          <input
            id={uid("label")}
            type="text"
            maxLength={LIMITS.labelChars}
            value={line.label}
            aria-describedby={uid("label-help")}
            onChange={(e) => set("label", e.target.value)}
          />
          <p id={uid("label-help")} className="hint">
            Only for you. Left out of the shared report.
          </p>
        </div>
        <div className={fieldClass("modelId")}>
          <label htmlFor={uid("modelId")}>Model you use now {guessTag("modelId")}</label>
          <select id={uid("modelId")} value={line.modelId} onChange={(e) => set("modelId", e.target.value)}>
            {(Object.keys(PROVIDERS) as ProviderId[]).map((provider) => (
              <optgroup key={provider} label={PROVIDERS[provider]}>
                {modelsByProvider(provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="hint">On an older model? Pick the closest one in price.</p>
        </div>
        {selectField("taskType", "What it does", TASK_TYPES)}
        {numberField("requestsPerMonth", "Requests a month", "API calls, not users. 40k works too.")}
        {numberField("inputTokens", "Input tokens per request", "System prompt, history and documents. 1,000 tokens is about 750 words.")}
        {numberField("outputTokens", "Output tokens per request", "Include reasoning tokens if you pay for them.")}
        {selectField("quality", "Quality you need", QUALITY_LEVELS)}
        {shareField("repeatedPrefixPct", "Prompt that repeats", "The part that is identical every time, such as a system prompt.")}
        {shareField("deferrablePct", "Requests that can wait", "Share that could finish within 24 hours instead of now.")}
        <div className="field wide">
          <p className="label">Discounts you already get</p>
          <div className="checks">
            <label className="check">
              <input type="checkbox" checked={line.alreadyCaching} onChange={(e) => set("alreadyCaching", e.target.checked)} />
              Prompt caching
            </label>
            <label className="check">
              <input type="checkbox" checked={line.alreadyBatching} onChange={(e) => set("alreadyBatching", e.target.checked)} />
              Batch pricing
            </label>
          </div>
        </div>
      </div>
    </fieldset>
  );
}
