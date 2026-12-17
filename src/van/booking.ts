export const fields = {
  fullName: "Full name",
  mobile: "Mobile number",
  city: "City",
  location: "Site location",
  date: "Preferred date",
  time: "Preferred time",
  requirements: "Project requirements",
} as const;
export type Field = keyof typeof fields;
export type Visit = Record<Field, string>;
export type Errors = Partial<Visit>;
export const keys = Object.keys(fields) as Field[];
export const limits: Record<Field, number> = {
  fullName: 100,
  mobile: 22,
  city: 100,
  location: 400,
  date: 10,
  time: 5,
  requirements: 1800,
};
export function indiaNow() {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 16);
}
export function validate(input: unknown) {
  const errors: Errors = {};
  const data = {} as Visit;
  for (const key of keys) {
    const value =
      input && typeof input === "object"
        ? (input as Record<string, unknown>)[key]
        : null;
    data[key] = typeof value === "string" ? value.trim() : "";
    if (!data[key]) errors[key] = `Enter ${fields[key].toLowerCase()}.`;
    else if (data[key].length > limits[key])
      errors[key] = `Use ${limits[key]} characters or fewer.`;
  }
  const mobile = data.mobile.replace(/[\s()-]/g, "");
  if (!errors.mobile && !/^(?:\+?91|0)?[6-9]\d{9}$/.test(mobile))
    errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  data.mobile = "+91" + mobile.slice(-10);
  const now = indiaNow();
  const day = new Date(data.date + "T00:00:00Z");
  if (
    !errors.date &&
    (!Number.isFinite(+day) ||
      day.toISOString().slice(0, 10) !== data.date ||
      data.date < now.slice(0, 10))
  )
    errors.date = "Choose today or a future date.";
  if (!errors.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time))
    errors.time = "Choose a time.";
  if (!errors.date && !errors.time && `${data.date}T${data.time}` <= now)
    errors.time = "Choose a later time (IST).";
  return { data, errors };
}
