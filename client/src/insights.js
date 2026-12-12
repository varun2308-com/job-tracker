const DAY = 24 * 60 * 60 * 1000;

// Whole days from today to a YYYY-MM-DD deadline (negative means it has passed)
export function daysLeft(deadline, now = new Date()) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.parse(deadline.slice(0, 10)) - today) / DAY);
}

// Suggests what the user should do next for one application, or null
export function nextAction(item, now = new Date()) {
  if (item.status === 'Offer' || item.status === 'Rejected') return null;

  if (item.deadline && item.status !== 'Applied') {
    const left = daysLeft(item.deadline, now);
    if (left < 0) return { text: 'Deadline passed', urgent: true, rank: 0 };
    if (left <= 3) return { text: left === 0 ? 'Due today' : `Due in ${left} day${left > 1 ? 's' : ''}`, urgent: true, rank: 1 + left };
  }

  const quiet = Math.floor((now - new Date(item.updatedAt)) / DAY);
  if (item.status === 'Applied' && quiet >= 7) {
    return { text: `No update for ${quiet} days, follow up`, urgent: false, followUp: true, rank: 10 };
  }
  return null;
}

// Share of applications that moved past the "Applied" stage or were rejected
export function responseRate(items) {
  if (!items.length) return 0;
  return Math.round((items.filter((i) => i.status !== 'Applied').length / items.length) * 100);
}
