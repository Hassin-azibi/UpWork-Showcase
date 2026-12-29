export function intent(text) {
  if (/human|person|cancel|agent/i.test(text))
    return 'Handoff requested. A staff member should review this conversation.'
  if (/hours|open|close/i.test(text))
    return 'Our studio opens Monday to Friday from 9 am to 5 pm.'
  if (/book|appointment|schedule/i.test(text))
    return 'Choose a free time below for your consultation.'
  return 'I can help with opening hours, appointments or a human handoff.'
}
