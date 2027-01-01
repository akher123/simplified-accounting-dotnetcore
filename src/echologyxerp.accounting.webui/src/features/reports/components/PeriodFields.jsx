import FormField from '@/shared/components/FormField'

export default function PeriodFields({ register, errors }) {
  return (
    <>
      <FormField
        label="From date"
        type="date"
        required
        groupClassName="col-6 col-md-3 col-xl-2"
        error={errors.fromDate}
        {...register('fromDate')}
      />
      <FormField
        label="To date"
        type="date"
        required
        groupClassName="col-6 col-md-3 col-xl-2"
        error={errors.toDate}
        {...register('toDate')}
      />
    </>
  )
}
