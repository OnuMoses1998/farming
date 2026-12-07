// The owner only chooses a role when generating a sign-up code. Each role maps to the permissions the backend stores on the farm membership.
const ALL = ['Previous Farm Activities', 'Vaccination Records', 'Medication Records']
export const ATT_ROLES = [
  { title: 'Farm Attendant', desc: 'Handles daily farm activities', permissions: ['Previous Farm Activities'], can: 'Daily records · previous activities' },
  { title: 'Vaccination Attendant', desc: 'Records and manages vaccinations', permissions: ['Previous Farm Activities', 'Vaccination Records'], can: 'Daily records · vaccinations' },
  { title: 'Medication Attendant', desc: 'Tracks farm medication activities', permissions: ['Previous Farm Activities', 'Medication Records'], can: 'Daily records · medication notes' },
  { title: 'Shift Lead', desc: 'Supervises daily records, vaccinations and medication', permissions: ALL, can: 'Everything an attendant can do' },
]
