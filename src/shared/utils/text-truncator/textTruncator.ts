/**
 * Обрезает текст до указанной длины и добавляет многоточие
 * @param text - Текст для обрезки
 * @param maxLength - Максимальная длина текста (по умолчанию 100)
 * @returns Обрезанный текст с многоточием, если текст был обрезан
 */
export function truncateText(text: string | undefined | null, maxLength = 100): string {
  if (!text) {
    return ''
  }

  if (text.length <= maxLength) {
    return text
  }

  return `${text.slice(0, maxLength)}...`
}
