import { describe, expect, it } from 'vitest'
import { generateIcsFile } from './generateIcsFile'

describe('generateIcsFile', () => {
  const params = {
    requestId: 'req-1',
    completedAt: '2026-01-15T10:00:00.000Z',
    participantOneName: 'Аня',
    participantTwoName: 'Боря',
  }

  it('содержит все обязательные по RFC 5545 поля', () => {
    const ics = generateIcsFile(params)

    expect(ics).toContain('PRODID:')
    expect(ics).toContain('UID:')
    expect(ics).toContain('DTSTAMP:')
    expect(ics).toContain('DTSTART:')
    expect(ics).toContain('DTEND:')
  })

  it('UID стабилен для одного и того же requestId - повторная генерация не даёт новый', () => {
    const first = generateIcsFile(params)
    const second = generateIcsFile(params)

    const uidOf = (ics: string) => ics.match(/UID:(.+)/)?.[1]
    expect(uidOf(first)).toBe(uidOf(second))
  })

  it('DTEND позже DTSTART', () => {
    const ics = generateIcsFile(params)
    const dtStart = ics.match(/DTSTART:(\S+)/)?.[1]
    const dtEnd = ics.match(/DTEND:(\S+)/)?.[1]

    expect(dtStart).toBeDefined()
    expect(dtEnd).toBeDefined()
    expect(dtEnd! > dtStart!).toBe(true)
  })
})
