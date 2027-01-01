import { httpClient } from '@/shared/api'

/** The server renders the report. `format` is "pdf" or "excel". Returns { blob, fileName }. */
export const getReportFile = (path, params, format, { signal } = {}) =>
  httpClient.download(`/reports/${path}`, { params: { ...params, format }, signal })
