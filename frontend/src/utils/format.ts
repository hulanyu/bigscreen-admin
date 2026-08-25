import dayjs from 'dayjs'

/**
 * 格式化日期时间为 年-月-日 时:分:秒 (YYYY-MM-DD HH:mm:ss)
 * @param date 日期字符串、时间戳或 Date 对象
 * @param format 目标格式，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的字符串，若为空或无效则返回 '-'
 */
export function formatDateTime(
  date?: string | number | Date | null,
  format = 'YYYY-MM-DD HH:mm:ss'
): string {
  if (!date) return '-'
  const d = dayjs(date)
  return d.isValid() ? d.format(format) : '-'
}
