type IcsEventParams = {
  completedAt: string
  participantOneName: string
  participantTwoName: string
}

export function generateIcsFile({
  completedAt,
  participantOneName,
  participantTwoName,
}: IcsEventParams): string {
  const date = new Date(completedAt)
  const dtStart = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `DTSTART:${dtStart}`,
    `SUMMARY:Обмен навыками: ${participantOneName} и ${participantTwoName}`,
    `DESCRIPTION:Завершённый обмен навыками между ${participantOneName} и ${participantTwoName}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
