import { isFeatureEnabled } from '@/lib/flags'
import { TRIAL_FLAG } from '@/lib/trial/copy'
import { RegisterForm } from '@/components/auth/register-form'

export const revalidate = 60

export default async function RegisterPage() {
  const trial = await isFeatureEnabled(TRIAL_FLAG)
  return <RegisterForm trial={trial} />
}
