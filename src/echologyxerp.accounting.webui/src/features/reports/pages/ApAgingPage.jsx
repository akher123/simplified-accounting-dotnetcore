import { Controller } from 'react-hook-form'
import { useSuppliers } from '@/features/suppliers'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import { today } from '@/shared/lib/date'
import ReportScreen from '../components/ReportScreen'
import { agingSchema } from '../model/reportSchemas'

const defaults = () => ({ asOfDate: today(), supplierId: '' })

// Inactive suppliers are listed too: they can still be owed money.
function SupplierFilter(props) {
  const { data = [], isPending, error } = useSuppliers({ includeInactive: true })

  return (
    <div className="col-12 col-md-5 col-xl-4">
      <FormField label="Supplier" as="select" {...props} disabled={isPending}>
        <option value="">{isPending ? 'Loading suppliers…' : 'All suppliers'}</option>
        {data.map((supplier) => (
          <option key={supplier.supplierID} value={supplier.supplierID}>
            {supplier.supplierName}
          </option>
        ))}
      </FormField>
      <ErrorAlert messages={error?.messages} className="mt-2 mb-0" />
    </div>
  )
}

export default function ApAgingPage() {
  return (
    <ReportScreen
      title="AP aging"
      lead="What is owed to suppliers on a date, by age of the bill."
      path="account-payable-aging-report"
      schema={agingSchema}
      defaults={defaults}
    >
      {({ register, control, errors }) => (
        <>
          <FormField
            label="As of date"
            type="date"
            required
            groupClassName="col-12 col-md-3 col-xl-2"
            error={errors.asOfDate}
            {...register('asOfDate')}
          />
          {/* Controlled, because the options arrive after the first render. */}
          <Controller name="supplierId" control={control} render={({ field }) => <SupplierFilter {...field} />} />
        </>
      )}
    </ReportScreen>
  )
}
