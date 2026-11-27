
export const interventionCatalog = [
  {
    id: 'INT-001',
    name: 'Follow-up Call',
    description:
      'Coordinate post-discharge communication and identify support needs.',
    category: 'Communication',
    icon: 'phone'
  },
  {
    id: 'INT-002',
    name: 'Medication Review',
    description:
      'Request medication evaluation by a qualified clinician.',
    category: 'Medication',
    icon: 'pill'
  },
  {
    id: 'INT-003',
    name: 'Home Visit Assessment',
    description:
      'Evaluate suitability for home-based care and support.',
    category: 'Home Care',
    icon: 'home'
  },
  {
    id: 'INT-004',
    name: 'Appointment Scheduling',
    description:
      'Coordinate an appropriate follow-up appointment.',
    category: 'Scheduling',
    icon: 'calendar'
  },
  {
    id: 'INT-005',
    name: 'Patient Education',
    description:
      'Reinforce clinician-approved discharge instructions.',
    category: 'Education',
    icon: 'book'
  },
  {
    id: 'INT-006',
    name: 'Care Coordination Review',
    description:
      'Evaluate additional post-discharge support requirements.',
    category: 'Coordination',
    icon: 'clipboard'
  }
]

export function getIntervention(id) {
  return interventionCatalog.find(
    intervention => intervention.id === id
  )
}
