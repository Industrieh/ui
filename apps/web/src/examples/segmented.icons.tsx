import { Box, Segmented } from '@industrieh/ui-react'

export default function SegmentedIconsExample() {
  return (
    <Box
      title="Visits of the last days"
      aside={
        <Segmented
          label="View"
          variant="plain"
          iconOnPhone
          options={[
            { value: 'chart', label: 'Chart', icon: 'chart' },
            { value: 'table', label: 'Table', icon: 'menu' },
          ]}
        />
      }
    >
      12,480 visits, 14% more than the week before.
    </Box>
  )
}
