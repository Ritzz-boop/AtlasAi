import { SignIn } from '@clerk/clerk-react'
import PageTransition from '../components/PageTransition'

export default function SignInPage() {
  return (
    <PageTransition>
      <div className="flex items-center justify-center min-h-[70vh]">
        <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />
      </div>
    </PageTransition>
  )
}
