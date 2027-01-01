import { useQuery } from '@tanstack/react-query'
import { getReportFile } from '../api/reports.api'

/** The PDF of a report. Nothing is read while `params` is null. */
export const useReportPreview = (path, params) =>
  useQuery({
    queryKey: ['report', path, params],
    queryFn: ({ signal }) => getReportFile(path, params, 'pdf', { signal }),
    enabled: Boolean(params),
    // The preview only changes when the user asks for it, and a left report is read again.
    staleTime: Infinity,
    gcTime: 0,
  })
