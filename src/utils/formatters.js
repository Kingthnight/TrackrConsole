const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const fullDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatShortDate(value) {
  if (!value) {
    return "No due date";
  }

  return shortDateFormatter.format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) {
    return "Not available";
  }

  return fullDateFormatter.format(new Date(value));
}

export function formatMetric(value, suffix = "") {
  if (value === null || value === undefined) {
    return `0${suffix}`;
  }

  return `${value}${suffix}`;
}
