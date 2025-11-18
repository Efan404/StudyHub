/**
 * Email Verified Page
 *
 * Success page after email verification
 */

import Link from 'next/link';

export default function VerifiedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="rounded-lg bg-green-50 p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-green-900">Email Verified!</h2>
          <p className="mt-4 text-sm text-green-700">
            Your email has been successfully verified. You can now sign in to your account.
          </p>
          <Link
            href="/auth/signin"
            className="mt-6 inline-flex items-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Sign in to StudyHub
          </Link>
        </div>
      </div>
    </div>
  );
}
