export function externalVideoSource(
  id: string,
  technique: string | null,
  level: string,
) {
  return {
    originalUrl: 'https://www.youtube.com/watch?v=' + id,
    verifiedOn: '2026-11-26',
    use: 'link externo',
    license: 'não identificada',
    technique,
    level,
  } as const;
}
