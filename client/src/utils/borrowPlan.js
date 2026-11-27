export const getBorrowPlan = (days, start = new Date()) => {
    const duration = Number(days);
    if (!Number.isInteger(duration) || duration < 1 || duration > 14) return { date: null, isWeekend: false, valid: false };
    const date = new Date(start);
    date.setDate(date.getDate() + duration);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    return { date, isWeekend, valid: !isWeekend };
};
