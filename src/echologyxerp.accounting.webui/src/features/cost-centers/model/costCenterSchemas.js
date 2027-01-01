import { z } from 'zod'
import { optionalText, requiredId, requiredText } from '@/shared/lib/schema'

// The database columns, which are tighter than the API request models.
export const COST_CENTER_LIMITS = { name: 150, remarks: 250 }

export const costCenterSchema = z.object({
  costCenterGroupId: requiredId('Cost center group is required.'),
  costCenterName: requiredText('Cost center name', COST_CENTER_LIMITS.name),
  remarks: optionalText(COST_CENTER_LIMITS.remarks),
})

export const groupSchema = z.object({
  groupName: requiredText('Group name', COST_CENTER_LIMITS.name),
  remarks: optionalText(COST_CENTER_LIMITS.remarks),
})

export const toCostCenterValues = (costCenter) => ({
  costCenterGroupId: String(costCenter?.costCenterGroupId ?? ''),
  costCenterName: costCenter?.costCenterName ?? '',
  remarks: costCenter?.remarks ?? '',
})

export const toGroupValues = (group) => ({
  groupName: group?.groupName ?? '',
  remarks: group?.remarks ?? '',
})
