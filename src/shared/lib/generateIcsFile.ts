type IcsEventParams = {
  requestId: string
  completedAt: string
  participantOneName: string
  participantTwoName: string
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

export function generateIcsFile({
  requestId,
  completedAt,
  participantOneName,
  participantTwoName,
}: IcsEventParams): string {
  const dtStart = new Date(completedAt)
  // в данных нет реальной длительности сессии - час это условный дефолт,
  // просто чтобы DTEND не совпадал с DTSTART (нулевая длительность в
  // некоторых календарях отображается странно)
  const dtEnd = new Date(dtStart.getTime() + 60 * 60 * 1000)

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SkillSwap//Exchange Calendar//RU',
    'BEGIN:VEVENT',
    // UID берём от id заявки, а не рандомим - повторная генерация .ics
    // для одного и того же обмена должна давать тот же UID
    `UID:${requestId}@skillswap.app`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(dtStart)}`,
    `DTEND:${formatIcsDate(dtEnd)}`,
    `SUMMARY:Обмен навыками: ${participantOneName} и ${participantTwoName}`,
    `DESCRIPTION:Завершённый обмен навыками между ${participantOneName} и ${participantTwoName}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
