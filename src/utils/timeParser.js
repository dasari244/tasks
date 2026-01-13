// Natural Language Time Parser
// Extracts time mentions from text and returns parsed values

/**
 * Parse time from natural language text
 * Supports formats like:
 * - "at 5:06 PM", "at 5:06PM", "at 5pm"
 * - "5:30 AM", "5:30AM" 
 * - "17:30", "17:00"
 * - "at 5 o'clock", "at 5 oclock"
 */
export function parseTimeFromText(text) {
    if (!text) return null;

    // Convert to lowercase for easier matching
    const lowerText = text.toLowerCase();

    // Pattern 1: HH:MM AM/PM or H:MM AM/PM (with or without space before AM/PM)
    // Matches: "5:54 PM", "5:54PM", "05:30 am", "12:00PM"
    const pattern1 = /(\d{1,2}):(\d{2})\s*(am|pm)/i;
    const match1 = lowerText.match(pattern1);

    if (match1) {
        let hours = parseInt(match1[1], 10);
        const minutes = parseInt(match1[2], 10);
        const isPM = match1[3].toLowerCase() === 'pm';

        // Convert to 24-hour format
        if (isPM && hours !== 12) {
            hours += 12;  // 5 PM -> 17
        } else if (!isPM && hours === 12) {
            hours = 0;    // 12 AM -> 0
        }

        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
            return formatTimeValue(hours, minutes);
        }
    }

    // Pattern 2: H AM/PM (without minutes)
    // Matches: "5 PM", "5PM", "12 am"
    const pattern2 = /(\d{1,2})\s*(am|pm)/i;
    const match2 = lowerText.match(pattern2);

    if (match2) {
        let hours = parseInt(match2[1], 10);
        const isPM = match2[2].toLowerCase() === 'pm';

        // Convert to 24-hour format
        if (isPM && hours !== 12) {
            hours += 12;
        } else if (!isPM && hours === 12) {
            hours = 0;
        }

        if (hours >= 0 && hours <= 23) {
            return formatTimeValue(hours, 0);
        }
    }

    // Pattern 3: 24-hour format HH:MM (only if NOT followed by am/pm)
    // Matches: "17:30", "09:00"
    const pattern3 = /(\d{1,2}):(\d{2})(?!\s*(am|pm))/i;
    const match3 = lowerText.match(pattern3);

    if (match3) {
        const hours = parseInt(match3[1], 10);
        const minutes = parseInt(match3[2], 10);

        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
            return formatTimeValue(hours, minutes);
        }
    }

    return null;
}

/**
 * Format hours and minutes to HH:MM string for input[type="time"]
 */
function formatTimeValue(hours, minutes) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Parse date from natural language text
 * Supports: "today", "tomorrow", "monday", etc.
 */
export function parseDateFromText(text) {
    if (!text) return null;

    const lowerText = text.toLowerCase();
    const today = new Date();

    if (lowerText.includes('today')) {
        return formatDateValue(today);
    }

    if (lowerText.includes('tomorrow')) {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return formatDateValue(tomorrow);
    }

    // Day names
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < days.length; i++) {
        if (lowerText.includes(days[i])) {
            const targetDay = i;
            const currentDay = today.getDay();
            let daysUntil = targetDay - currentDay;
            if (daysUntil <= 0) daysUntil += 7;

            const targetDate = new Date(today);
            targetDate.setDate(today.getDate() + daysUntil);
            return formatDateValue(targetDate);
        }
    }

    return null;
}

/**
 * Format date to YYYY-MM-DD string for input[type="date"]
 */
function formatDateValue(date) {
    return date.toISOString().split('T')[0];
}

/**
 * Extract both date and time from text
 */
export function parseDateTimeFromText(text) {
    return {
        time: parseTimeFromText(text),
        date: parseDateFromText(text)
    };
}
