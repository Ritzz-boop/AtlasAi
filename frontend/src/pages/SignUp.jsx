import { SignUp } from '@clerk/clerk-react'
import PageTransition from '../components/PageTransition'

export default function SignUpPage() {
  return (
    <PageTransition>
      <div className="flex items-center justify-center min-h-[70vh]">
        <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
      </div>
    </PageTransition>
  )
}
